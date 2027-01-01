'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLoading } from '@/context/LoadingContext';
import { useRouter } from 'next/navigation';
import { FaImage, FaLightbulb, FaPen } from 'react-icons/fa';
import AdminNavTabs from '@/components/AdminNavTabs';
import { buildEditedOptionIdMapping, canPreserveEditedOptionId, createOptionEditBasis, reconcileHintV3ForQuestionEdit, resetEditedOptionPreservations } from '@/lib/questionOptionEditMapping';

// Form giữ revision đã quan sát; không tự nâng revision của bản nháp khi gặp xung đột.
const questionToForm = (q) => ({
  subject_id: q.subject_id,
  question: q.question,
  // Input chữ và chỉ số chọn chỉ tồn tại trong form biên tập, không lưu/chấm bằng text.
  options: q.options.map((option) => option.text),
  correctIndex: typeof q.correct_option_id === 'string'
    ? q.options.findIndex((option) => option.id === q.correct_option_id) : -1,
  hint_text: q.hint_text || '',
  images: Array.isArray(q.images) ? q.images.map(img => ({ ...img })) : [],
  content_revision: q.content_revision ?? null,
  content_hash: q.content_hash,
});

/** Chuyển form tạm thành hợp đồng API ID-only, ID null dành cho phương án mới. */
const formChoicePayload = (form, basis, flags) => {
  const mapping = buildEditedOptionIdMapping(basis, form.options, flags) ?? form.options.map(() => null);
  return {
    options: form.options.map((text, index) => ({ id: mapping[index], text })),
    correct_option_id: mapping[form.correctIndex] ?? null,
    correct_option_index: form.correctIndex,
  };
};

const formQuestionPayload = (form, basis, flags) => {
  const { correctIndex, ...data } = form;
  const hint_text = reconcileHintV3ForQuestionEdit({
    hintText: data.hint_text,
    newQuestion: data.question,
    basis,
    newOptions: form.options,
    preserveEditedOptionIds: flags,
  });
  return { ...data, hint_text, ...formChoicePayload({ ...form, correctIndex }, basis, flags) };
};

export default function AdminQuestionsManagement() {
  const { user, loading: authLoading } = useAuth();
  const { withLoading } = useLoading();
  const router = useRouter();

  // State quản trị câu hỏi
  const [questions, setQuestions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // Bộ lọc & phân trang
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [search, setSearch] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');

  // Bulk select
  const [selectedIds, setSelectedIds] = useState([]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' hoặc 'edit'
  const [activeId, setActiveId] = useState(null);
  const [optionEditBasis, setOptionEditBasis] = useState(null);
  const [preserveEditedOptionIds, setPreserveEditedOptionIds] = useState([]);
  const [aiGeneratingHint, setAiGeneratingHint] = useState(false);
  const [aiHintStatus, setAiHintStatus] = useState('');
  const [formData, setFormData] = useState({
    subject_id: '',
    question: '',
    options: ['', '', '', ''],
    correctIndex: -1,
    hint_text: '',
    images: []
  });

  // Kiểm tra quyền Admin
  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const fetchQuestions = useCallback(async (signal) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        role: 'Admin',
        page: page.toString(),
        limit: limit.toString(),
        search: submittedSearch,
        subject_id: selectedSubject
      });
      const res = await fetch(`/api/admin/questions?${queryParams.toString()}`, {signal});
      if (res.ok) {
        const data = await res.json();
        setQuestions(data.questions || []);
        setSubjects(data.subjects || []);
        setTotal(data.total || 0);
      }
    } catch (e) {
      if (!signal?.aborted) console.error("Lỗi khi tải câu hỏi:", e);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [page, limit, submittedSearch, selectedSubject]);

  // Hủy kết quả cũ khi đổi trang hoặc bộ lọc trước khi máy chủ phản hồi.
  useEffect(() => {
    if (!user?.isAdmin) return;
    const controller = new AbortController();
    fetchQuestions(controller.signal);
    setSelectedIds([]);
    return () => controller.abort();
  }, [user?.isAdmin, fetchQuestions]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (page === 1 && submittedSearch === search) {
      fetchQuestions();
      return;
    }
    setSubmittedSearch(search);
    setPage(1);
  };

  // Checkbox handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(questions.map(q => q.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Thao tác xóa câu hỏi
  const handleDeleteSingle = async (id) => {
    if (!confirm("Bạn có chắc chắn muốn xóa câu hỏi này? Hành động này sẽ thực hiện xóa vĩnh viễn (Hard Delete).")) return;
    let feedbackMessage = "";
    try {
      await withLoading(
        async () => {
          const current = questions.find(q => q.id === id);
          const params = new URLSearchParams({ role: 'Admin' });
          if (current) {
            params.set('expectedRevision', String(current.content_revision ?? null));
            if (current.content_hash !== undefined) params.set('expectedContentHash', String(current.content_hash));
          }
          const res = await fetch(`/api/questions/${id}?${params.toString()}`, { method: 'DELETE' });
          if (res.ok) {
            feedbackMessage = "Đã xóa câu hỏi thành công!";
            await fetchQuestions();
          } else {
            const data = await res.json().catch(() => ({}));
            feedbackMessage = data.error || "Lỗi khi xóa câu hỏi.";
            if (res.status === 409) await fetchQuestions();
          }
        },
        {
          message: "Đang xóa câu hỏi...",
          description: "Đang xóa dữ liệu khỏi cơ sở dữ liệu",
        }
      );
    } catch (e) {
      console.error(e);
      feedbackMessage = "Lỗi máy chủ.";
    }
    if (feedbackMessage) alert(feedbackMessage);
  };

  const handleDeleteBulk = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Bạn có chắc chắn muốn xóa ${selectedIds.length} câu hỏi đã chọn? Hành động này sẽ thực hiện xóa vĩnh viễn (Hard Delete).`)) return;
    let feedbackMessage = "";
    try {
      await withLoading(
        async () => {
          const res = await fetch('/api/admin/questions', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              role: 'Admin',
              ids: selectedIds,
              expectedRevisions: Object.fromEntries(questions
                .filter(q => selectedIds.includes(q.id))
                .map(q => [q.id, q.content_revision ?? null])),
              expectedContentHashes: Object.fromEntries(questions
                .filter(q => selectedIds.includes(q.id) && q.content_hash !== undefined)
                .map(q => [q.id, q.content_hash]))
            })
          });
          if (res.ok) {
            feedbackMessage = "Đã xóa hàng loạt câu hỏi thành công!";
            setSelectedIds([]);
            await fetchQuestions();
          } else {
            const data = await res.json().catch(() => ({}));
            feedbackMessage = data.error || "Lỗi khi xóa hàng loạt.";
            if (res.status === 409) {
              setSelectedIds([]);
              await fetchQuestions();
            }
          }
        },
        {
          message: `Đang xóa ${selectedIds.length} câu hỏi...`,
          description: "Đang cập nhật ngân hàng câu hỏi trên máy chủ",
        }
      );
    } catch (e) {
      console.error(e);
      feedbackMessage = "Lỗi máy chủ.";
    }
    if (feedbackMessage) alert(feedbackMessage);
  };

  // Mở modal Thêm / Sửa
  const closeQuestionModal = () => {
    setIsModalOpen(false);
    setOptionEditBasis(null);
    setPreserveEditedOptionIds([]);
  };

  const openAddModal = () => {
    setModalMode('add');
    setActiveId(null);
    setOptionEditBasis(null);
    setPreserveEditedOptionIds([]);
    setFormData({
      subject_id: subjects[0]?.id || '',
      question: '',
      options: ['', '', '', ''],
      correctIndex: -1,
      hint_text: '',
      images: []
    });
    setIsModalOpen(true);
  };

  const openEditModal = (q) => {
    setModalMode('edit');
    setActiveId(q.id);
    setOptionEditBasis(createOptionEditBasis(q));
    setPreserveEditedOptionIds([]);
    setFormData(questionToForm(q));
    setIsModalOpen(true);
  };

  const handleGenerateAiHintV3 = async () => {
    if (aiGeneratingHint) return;
    if (!formData.question.trim() || formData.options.some((opt) => !opt.trim()) || formData.correctIndex < 0) {
      setAiHintStatus('Cần điền đủ câu hỏi, các phương án và chọn đáp án đúng trước khi tạo Hint v3.');
      return;
    }
    const choices = formChoicePayload(formData, optionEditBasis, preserveEditedOptionIds);
    setAiGeneratingHint(true);
    setAiHintStatus('Đang nhờ AI biên soạn Hint v3 cho 4 phương án...');
    try {
      await withLoading(
        async () => {
          const subjectName = subjects.find((s) => s.id === formData.subject_id)?.name || '';
          const res = await fetch('/api/ai/hint-v3', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subject: subjectName,
              question: formData.question,
              ...choices,
            }),
          });
          if (!res.ok || !res.body) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson.error || 'Không thể gọi AI tạo Hint v3.');
          }
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let optionHints = null;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() || '';
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith('data:')) continue;
              const raw = trimmed.slice(5).trim();
              if (!raw) continue;
              try {
                const evt = JSON.parse(raw);
                if (evt.type === 'hints' && Array.isArray(evt.data?.optionHints)) {
                  optionHints = evt.data.optionHints;
                } else if (evt.type === 'error') {
                  throw new Error(evt.message || 'AI không tạo được Hint v3.');
                }
              } catch (innerErr) {
                if (innerErr?.message && innerErr.message.includes('AI')) throw innerErr;
              }
            }
          }
          if (!optionHints) throw new Error('Không nhận được dữ liệu gợi ý từ AI.');
          const v3Json = JSON.stringify({
            question_highlight: formData.question,
            options: choices.options.map((option, idx) => ({
              option_id: option.id,
              text: option.text,
              hint: optionHints[idx] || '',
            })),
          });
          setFormData((prev) => ({ ...prev, hint_text: v3Json }));
          setAiHintStatus('Đã tạo xong JSON Hint v3 cho 4 phương án! Bấm Lưu để ghi vào Turso DB.');
        },
        {
          message: 'AI đang biên soạn Hint v3...',
          description: 'Đang tạo giải thích chi tiết cho 4 phương án',
        }
      );
    } catch (err) {
      setAiHintStatus(err?.message || 'Lỗi khi gọi AI tạo Hint v3.');
    } finally {
      setAiGeneratingHint(false);
    }
  };

  const handleOptionChange = (idx, value) => {
    const newOptions = [...formData.options];
    newOptions[idx] = value;
    setPreserveEditedOptionIds(flags => resetEditedOptionPreservations(optionEditBasis, newOptions, flags, idx));
    setFormData({ ...formData, options: newOptions });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject_id || !formData.question || !Number.isInteger(formData.correctIndex) || formData.correctIndex < 0 || formData.correctIndex >= formData.options.length) {
      alert("Vui lòng điền đầy đủ thông tin bắt buộc.");
      return;
    }
    if (formData.options.some(opt => !opt.trim())) {
      alert("Vui lòng điền đầy đủ cả 4 phương án lựa chọn.");
      return;
    }

    let feedbackMessage = "";
    try {
      await withLoading(
        async () => {
          if (modalMode === 'add') {
            const res = await fetch('/api/admin/questions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ role: 'Admin', data: formQuestionPayload(formData, null, []) })
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
              if (data.question) setFormData(questionToForm(data.question));
              feedbackMessage = "Thêm câu hỏi mới thành công!";
              closeQuestionModal();
              await fetchQuestions();
            } else {
              feedbackMessage = data.error || "Lỗi khi thêm câu hỏi.";
            }
          } else {
            const res = await fetch(`/api/questions/${activeId}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                role: 'Admin',
                data: formQuestionPayload(formData, optionEditBasis, preserveEditedOptionIds),
                expectedRevision: formData.content_revision,
                expectedContentHash: formData.content_hash,
              })
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
              // Luôn dùng dữ liệu canon đã được cấp ID/phiên bản trên server.
              if (data.question) {
                setFormData(questionToForm(data.question));
                setQuestions(current => current.map(q => q.id === data.question.id ? { ...q, ...data.question } : q));
              }
              feedbackMessage = "Cập nhật câu hỏi thành công!";
              closeQuestionModal();
              await fetchQuestions();
            } else {
              feedbackMessage = data.error || "Lỗi khi cập nhật câu hỏi.";
              if (res.status === 409) {
                // Làm mới danh sách nhưng giữ bản nháp cũ và CAS cũ; không ghi lại âm thầm.
                await fetchQuestions();
                feedbackMessage += "\nDanh sách đã tải lại. Bản nháp đang mở chưa được lưu; hãy đối chiếu bản mới rồi mở lại câu hỏi nếu cần.";
              }
            }
          }
        },
        {
          message: modalMode === 'add' ? 'Đang thêm câu hỏi mới...' : 'Đang lưu cập nhật câu hỏi...',
          description: 'Đang đồng bộ dữ liệu lên cơ sở dữ liệu',
        }
      );
    } catch (e) {
      console.error(e);
      feedbackMessage = "Lỗi máy chủ.";
    }
    if (feedbackMessage) alert(feedbackMessage);
  };

  if (authLoading || (loading && questions.length === 0)) {
    return <div className="p-8 text-center font-bold text-gray-500 min-h-screen flex items-center justify-center">Đang tải dữ liệu ngân hàng câu hỏi...</div>;
  }
  if (!user?.isAdmin) return null;

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-6 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <AdminNavTabs theme="dark" />
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 uppercase tracking-tight">Ngân Hàng Câu Hỏi</h1>
            <p className="text-slate-400 text-sm md:text-base mt-1">Hệ thống quản lý, biên tập và thiết lập câu hỏi thi dành cho Quản trị viên.</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => router.push('/')}
              className="px-5 py-2.5 bg-slate-800 text-slate-300 rounded-xl font-bold hover:bg-slate-700 transition flex items-center gap-2 border border-slate-700 shadow-sm"
            >
              <span>Về trang chủ</span>
            </button>
            <button 
              onClick={openAddModal}
              className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition flex items-center gap-2 shadow-lg shadow-indigo-900/40 active:scale-95"
            >
              <span>+ Thêm câu hỏi</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700/60 shadow-xl mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="w-full md:w-1/2 flex gap-2">
            <input 
              type="text" 
              placeholder="Tìm kiếm bằng nội dung câu hỏi hoặc UUID..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition placeholder:text-slate-500"
            />
            <button type="submit" className="px-5 bg-slate-700 text-slate-200 rounded-xl font-bold hover:bg-slate-600 transition text-sm">
              Tìm kiếm
            </button>
          </form>

          <div className="w-full md:w-auto flex flex-wrap gap-3 items-center justify-end">
            {/* Filter Subject */}
            <select 
              value={selectedSubject}
              onChange={(e) => { setSelectedSubject(e.target.value); setPage(1); }}
              className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
            >
              <option value="">Tất cả chủ đề</option>
              {subjects.map(sub => (
                <option key={sub.id} value={sub.id}>{sub.name}</option>
              ))}
            </select>

            {/* Pagination Limit */}
            <select 
              value={limit}
              onChange={(e) => { setLimit(parseInt(e.target.value, 10)); setPage(1); }}
              className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
            >
              <option value={25}>25 hàng</option>
              <option value={50}>50 hàng</option>
              <option value={100}>100 hàng</option>
            </select>

            {/* Bulk Delete Button */}
            {selectedIds.length > 0 && (
              <button 
                onClick={handleDeleteBulk}
                className="px-4 py-2.5 bg-rose-600/90 text-white rounded-xl font-bold hover:bg-rose-500 transition text-sm flex items-center gap-2 shadow-lg shadow-rose-950/40"
              >
                <span>Xóa hàng loạt ({selectedIds.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Bảng dữ liệu câu hỏi được thiết kế lại theo phong cách Compact, tối ưu chiều ngang và chiều dọc */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700/60 shadow-xl overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/60 bg-slate-900/40 text-slate-400 text-xs font-black uppercase tracking-wider">
                  <th className="py-4 px-5 w-12 text-center">
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll}
                      checked={questions.length > 0 && selectedIds.length === questions.length}
                      className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                    />
                  </th>
                  {/* Gộp toàn bộ thông tin mã đề, UUID, câu hỏi và đáp án lựa chọn vào 1 cột chính duy nhất */}
                  <th className="py-4 px-5">Thông tin câu hỏi & Các phương án</th>
                  <th className="py-4 px-5 w-36 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-750 text-sm text-slate-300">
                {questions.length === 0 ? (
                  <tr>
                    {/* colSpan đổi thành 3 do số cột đã được rút gọn còn 3 cột */}
                    <td colSpan={3} className="py-12 text-center text-slate-500 font-medium">Không tìm thấy câu hỏi nào thỏa mãn bộ lọc.</td>
                  </tr>
                ) : (
                  questions.map(q => (
                    <tr key={q.id} className="hover:bg-slate-750/30 transition">
                      <td className="py-4 px-5 text-center align-top pt-5">
                        <input 
                          type="checkbox" 
                          checked={selectedIds.includes(q.id)}
                          onChange={() => handleSelectRow(q.id)}
                          className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                        />
                      </td>
                      {/* Cột thông tin câu hỏi tích hợp Compact Mode */}
                      <td className="py-4 px-5 pr-8">
                        {/* Hàng 1: Chủ đề môn học + UUID đầy đủ có thể sao chép + Trạng thái gợi ý */}
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-black text-[10px] uppercase border border-indigo-500/20 tracking-wider">
                            {q.subject_name || 'Chủ đề'}
                          </span>
                          <span 
                            className="flex items-center gap-1 bg-slate-900/60 border border-slate-700/60 rounded px-2 py-0.5 text-[10px] text-slate-400 font-mono select-all tracking-tight cursor-pointer" 
                            title="Nhấp đúp để bôi đen và sao chép mã UUID đầy đủ"
                          >
                            <span className="text-slate-500 font-sans select-none">UUID:</span> {q.id}
                          </span>
                          {q.hint_text && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                              <FaLightbulb className="text-[9px]" aria-hidden="true" /> Có gợi ý
                            </span>
                          )}
                          {Array.isArray(q.images) && q.images.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-sky-400 font-bold bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
                              <FaImage className="text-[9px]" aria-hidden="true" /> {q.images.length} ảnh
                            </span>
                          )}
                        </div>

                        {/* Hàng 2: Nội dung câu hỏi chính (hỗ trợ bôi đậm HTML highlight) */}
                        <div 
                          className="font-semibold text-slate-200 text-sm mb-3 leading-relaxed" 
                          dangerouslySetInnerHTML={{ __html: q.question }} 
                        />

                        {/* Hàng 3: Danh sách 4 phương án lựa chọn được sắp xếp dưới dạng lưới 2 cột trên Desktop để siêu gọn */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 border-t border-slate-750/55 pt-2">
                          {q.options && q.options.map((opt, idx) => {
                            // Đáp án đúng được nhận diện bằng ID, không so khớp nội dung chữ.
                            const isCorrect = typeof opt.id === 'string' && opt.id === q.correct_option_id;
                            return (
                              <div 
                                key={opt.id ?? idx}
                                className={`flex items-start gap-2 p-1.5 rounded transition-colors text-xs ${
                                  isCorrect 
                                    ? 'bg-emerald-500/10 text-emerald-300 font-medium border border-emerald-500/20 shadow-sm shadow-emerald-950/20' 
                                    : 'hover:bg-slate-750/40 text-slate-400'
                                }`}
                              >
                                {/* Tiền tố phương án A, B, C, D */}
                                <span className={`font-mono font-black select-none shrink-0 ${isCorrect ? 'text-emerald-400' : 'text-slate-500'}`}>
                                  {String.fromCharCode(65 + idx)}.
                                </span>
                                {/* Nội dung phương án */}
                                <span className="break-words line-clamp-2" title={opt.text}>{opt.text}</span>
                                {/* Đánh dấu kiểm trực quan cho đáp án đúng */}
                                {isCorrect && (
                                  <span className="ml-auto text-emerald-400 font-black text-xs shrink-0 select-none px-1" title="Đáp án đúng">
                                    ✔
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </td>
                      {/* Cột thao tác chỉnh sửa hoặc xóa câu hỏi */}
                      <td className="py-4 px-5 text-center align-top pt-4">
                        <div className="flex gap-2 justify-center">
                          <button 
                            onClick={() => openEditModal(q)}
                            className="px-3 py-1.5 bg-indigo-600/80 text-indigo-200 rounded-lg hover:bg-indigo-600 hover:text-white transition font-bold text-xs active:scale-95"
                          >
                            Sửa
                          </button>
                          <button 
                            onClick={() => handleDeleteSingle(q.id)}
                            className="px-3 py-1.5 bg-rose-600/80 text-rose-200 rounded-lg hover:bg-rose-600 hover:text-white transition font-bold text-xs active:scale-95"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination Section */}
        {questions.length > 0 && (
          <div className="flex justify-between items-center text-sm text-slate-400">
            <span>Hiển thị <strong>{questions.length}</strong> trên <strong>{total}</strong> câu hỏi</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg font-bold hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Trước
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button 
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`h-8 w-8 rounded-lg font-bold text-xs transition ${page === i + 1 ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border border-slate-700/60'}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button 
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg font-bold hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CRUD Modal dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden transition-all duration-300">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center border-b border-slate-700">
              <h2 className="text-xl font-black text-indigo-300 uppercase tracking-tight flex items-center gap-2">
                <FaPen className="text-base" aria-hidden="true" />
                {modalMode === 'add' ? 'Thêm câu hỏi mới' : 'Chỉnh sửa câu hỏi'}
              </h2>
              <button 
                onClick={closeQuestionModal}
                className="text-slate-400 hover:text-slate-200 text-lg focus:outline-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Chọn Môn học */}
                <div>
                  <label className="block text-xs font-black uppercase text-slate-400 mb-1">Môn học / Chủ đề <span className="text-rose-500">*</span></label>
                  <select 
                    value={formData.subject_id}
                    onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                    required
                  >
                    {subjects.map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                </div>

                {/* Chọn Đáp án Đúng */}
                <div>
                  <label className="block text-xs font-black uppercase text-slate-400 mb-1">Phương án đúng <span className="text-rose-500">*</span></label>
                  <select 
                    value={formData.correctIndex < 0 ? '' : String(formData.correctIndex)}
                    onChange={(e) => setFormData({ ...formData, correctIndex: e.target.value === '' ? -1 : Number(e.target.value) })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                    required
                  >
                    <option value="">-- Chọn đáp án --</option>
                    {formData.options.map((opt, i) => (
                      <option key={i} value={String(i)} disabled={!opt.trim()}>
                        {opt.trim() ? `Lựa chọn ${String.fromCharCode(65 + i)}: ${opt.substring(0, 30)}...` : `Điền lựa chọn ${String.fromCharCode(65 + i)} trước...`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Nội dung câu hỏi */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-400 mb-1">Nội dung câu hỏi (Hỗ trợ thẻ HTML) <span className="text-rose-500">*</span></label>
                <textarea 
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="Ví dụ: Định luật nào phát biểu rằng..."
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              {/* 4 Phương án lựa chọn */}
              <div className="space-y-3">
                <label className="block text-xs font-black uppercase text-slate-400 mb-0.5">Các phương án lựa chọn <span className="text-rose-500">*</span></label>
                {modalMode === 'edit' && optionEditBasis && (
                  <p className="mb-2 text-xs text-slate-400 leading-relaxed">
                    Phương án giữ nguyên nội dung sẽ tự giữ ID, kể cả khi đổi vị trí.
                    Khi sửa nội dung, ID mới được cấp mặc định; chỉ xác nhận giữ ID nếu mệnh đề không thay đổi.
                  </p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {formData.options.map((opt, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-500 font-black">{String.fromCharCode(65 + idx)}.</span>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => handleOptionChange(idx, e.target.value)}
                          placeholder={`Nội dung phương án ${String.fromCharCode(65 + idx)}`}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                          required
                        />
                      </div>
                      {modalMode === 'edit' && canPreserveEditedOptionId(optionEditBasis, formData.options, idx) && (
                        <label className="flex items-center gap-2 ml-5 text-xs text-indigo-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={preserveEditedOptionIds[idx] === true}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setPreserveEditedOptionIds(flags => formData.options.map((_, i) => i === idx ? checked : flags[i] === true));
                            }}
                            className="h-4 w-4 accent-indigo-500"
                          />
                          Giữ ID (chỉ sửa cách diễn đạt)
                        </label>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Hint giải thích */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-black uppercase text-slate-400">Gợi ý &amp; Giải thích (Hint - Tùy chọn)</label>
                  <button
                    type="button"
                    disabled={aiGeneratingHint}
                    onClick={handleGenerateAiHintV3}
                    className="px-3 py-1 bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 rounded-lg text-xs font-bold hover:bg-indigo-600/35 transition disabled:opacity-50"
                  >
                    {aiGeneratingHint ? 'Đang tạo Hint v3...' : 'AI tạo Hint v3 (4 phương án)'}
                  </button>
                </div>
                <textarea 
                  value={formData.hint_text}
                  onChange={(e) => setFormData({ ...formData, hint_text: e.target.value })}
                  placeholder="Ví dụ: Sử dụng quy tắc bàn tay trái..."
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
                {aiHintStatus && (
                  <p className="mt-1 text-xs font-semibold text-indigo-300">{aiHintStatus}</p>
                )}
              </div>

              {/* Hình ảnh đính kèm câu hỏi */}
              <div className="space-y-2 pt-2 border-t border-slate-700/70">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-black uppercase text-slate-400">Hình ảnh đính kèm ({(formData.images || []).length})</label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        images: [
                          ...(formData.images || []),
                          { url: '', caption: '', alt: 'Hình minh họa câu hỏi', placement: 'question' }
                        ]
                      })
                    }
                    className="px-3 py-1 bg-sky-600/20 text-sky-300 border border-sky-500/30 rounded-lg text-xs font-bold hover:bg-sky-600/30 transition"
                  >
                    + Thêm ảnh
                  </button>
                </div>
                {(formData.images || []).map((img, idx) => (
                  <div key={idx} className="p-3 bg-slate-900/80 border border-slate-700 rounded-xl space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={img.url || ''}
                        onChange={(e) => {
                          const next = [...(formData.images || [])];
                          next[idx] = { ...next[idx], url: e.target.value };
                          setFormData({ ...formData, images: next });
                        }}
                        placeholder="/images/questions/mmt/..."
                        className="md:col-span-5 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                      />
                      <input
                        type="text"
                        value={img.caption || ''}
                        onChange={(e) => {
                          const next = [...(formData.images || [])];
                          next[idx] = { ...next[idx], caption: e.target.value, alt: e.target.value || 'Hình minh họa' };
                          setFormData({ ...formData, images: next });
                        }}
                        placeholder="Chú thích ảnh"
                        className="md:col-span-4 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                      />
                      <select
                        value={img.placement || 'question'}
                        onChange={(e) => {
                          const next = [...(formData.images || [])];
                          next[idx] = { ...next[idx], placement: e.target.value };
                          setFormData({ ...formData, images: next });
                        }}
                        className="md:col-span-2 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-200"
                      >
                        <option value="question">Đề bài</option>
                        <option value="hint">Gợi ý</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const next = (formData.images || []).filter((_, i) => i !== idx);
                          setFormData({ ...formData, images: next });
                        }}
                        className="md:col-span-1 px-2 py-1.5 bg-rose-600/30 text-rose-300 rounded-lg text-xs font-bold hover:bg-rose-600/50"
                      >
                        Xóa
                      </button>
                    </div>
                    {img.url && (
                      <Image unoptimized width={96} height={96} src={img.url} alt={img.alt || 'Xem trước hình minh họa'} className="h-auto w-auto max-h-24 rounded border border-slate-700 bg-white p-1" />
                    )}
                  </div>
                ))}
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-700 mt-6">
                <button 
                  type="button" 
                  onClick={closeQuestionModal}
                  className="px-5 py-2.5 bg-slate-700 text-slate-200 rounded-xl font-bold hover:bg-slate-600 transition"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition shadow-lg active:scale-95"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
