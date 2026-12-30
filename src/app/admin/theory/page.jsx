'use client';

/**
 * Trang Quản trị Lý thuyết (/admin/theory) theo mô hình SSOT trên Turso DB (Phương án 3).
 * Cho phép Admin thêm/sửa chuyên đề và từng khối kiến thức (Nguyên lý, Công thức, Bẫy thi),
 * sắp xếp lại thứ tự, lưu trữ mềm hoặc chuyển liên kết an toàn mà không làm gãy `theory_refs`.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FaBookOpen,
  FaCheckCircle,
  FaChevronDown,
  FaChevronUp,
  FaExclamationTriangle,
  FaEye,
  FaEyeSlash,
  FaLayerGroup,
  FaLink,
  FaLock,
  FaPen,
  FaPlus,
  FaSearch,
  FaTimes,
  FaTrash,
  FaUndo,
} from 'react-icons/fa';
import AdminNavTabs from '@/components/AdminNavTabs';
import RichContent from '@/components/RichContent';
import { computeReorderedBlocks } from '@/lib/theoryDb';

const SUBJECT_OPTIONS = ['Mạng Máy tính'];

const KIND_SECTIONS = [
  { key: 'principle', listKey: 'principleBlocks', label: 'Nguyên lý cốt lõi', badgeCls: 'bg-blue-100 text-blue-800' },
  { key: 'formula', listKey: 'formulaBlocks', label: 'Bảng & Công thức giải nhanh', badgeCls: 'bg-amber-100 text-amber-900' },
  { key: 'trap', listKey: 'trapBlocks', label: 'Bẫy thi thường gặp', badgeCls: 'bg-rose-100 text-rose-900' },
];

export default function AdminTheoryPage() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [subject, setSubject] = useState('Mạng Máy tính');
  const [curriculum, setCurriculum] = useState([]);
  const [dataSource, setDataSource] = useState('db');
  const [stats, setStats] = useState({ chapters: 0, topics: 0, blocks: 0, links: 0 });
  const [loading, setLoading] = useState(true);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form thông tin chuyên đề đang chọn
  const [topicDraft, setTopicDraft] = useState({
    topic: '',
    inheritsFrom: '',
    contextIntro: '',
    diagramKey: '',
    isArchived: false,
  });
  const [savingTopic, setSavingTopic] = useState(false);

  // Modal tạo chuyên đề mới
  const [showAddTopicModal, setShowAddTopicModal] = useState(false);
  const [newTopicDraft, setNewTopicDraft] = useState({
    chapterId: '',
    topic: '',
    inheritsFrom: '',
    contextIntro: '',
    diagramKey: '',
  });

  // Trạng thái sửa / thêm block
  const [editingBlockId, setEditingBlockId] = useState('');
  const [editingBlockContent, setEditingBlockContent] = useState('');
  const [previewBlockIds, setPreviewBlockIds] = useState({});
  const [addingBlockTarget, setAddingBlockTarget] = useState(null); // { kind, insertAfterBlockId }
  const [newBlockContent, setNewBlockContent] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  // Modal xem câu hỏi liên kết
  const [linksModal, setLinksModal] = useState(null); // { block, questions, loading }
  // Modal xóa an toàn (chuyển liên kết nếu linkedCount > 0)
  const [deleteModal, setDeleteModal] = useState(null); // { block, reassignToBlockId }

  // Kiểm tra quyền Admin từ phiên đăng nhập lưu ở localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('user');
      if (raw) {
        const parsed = JSON.parse(raw);
        setUser(parsed);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  const isAdmin = String(user?.role || '').toLowerCase() === 'admin';

  const flashNotice = useCallback((msg) => {
    setErrorMsg('');
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  }, []);

  const loadCurriculum = useCallback(
    async (keepTopicId = '') => {
      setLoading(true);
      setErrorMsg('');
      try {
        const qs = new URLSearchParams({
          subject,
          includeArchived: includeArchived ? '1' : '0',
          withLinkCounts: '1',
        });
        const res = await fetch(`/api/theory/curriculum?${qs.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Không thể tải giáo trình lý thuyết.');
        }
        const list = Array.isArray(data?.curriculum) ? data.curriculum : [];
        setCurriculum(list);
        setDataSource(data?.source || 'static');
        setStats(data?.stats || { chapters: 0, topics: 0, blocks: 0, links: 0 });

        const targetId = keepTopicId || selectedTopicId;
        const allTopics = list.flatMap((ch) => ch.topics || []);
        const found = targetId && allTopics.some((t) => t.id === targetId);
        if (!found && allTopics.length > 0) {
          setSelectedTopicId(allTopics[0].id || '');
        }
      } catch (err) {
        setErrorMsg(err.message || 'Lỗi tải dữ liệu.');
      } finally {
        setLoading(false);
      }
    },
    [subject, includeArchived, selectedTopicId]
  );

  useEffect(() => {
    if (authChecked && isAdmin) {
      loadCurriculum();
    }
  }, [authChecked, isAdmin, subject, includeArchived]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeEntry = useMemo(() => {
    for (const ch of curriculum) {
      for (const tp of ch.topics || []) {
        if (tp.id === selectedTopicId) return { chapter: ch, topic: tp };
      }
    }
    return null;
  }, [curriculum, selectedTopicId]);

  useEffect(() => {
    if (!activeEntry?.topic) return;
    setTopicDraft({
      topic: activeEntry.topic.topic || '',
      inheritsFrom: activeEntry.topic.inheritsFrom || '',
      contextIntro: activeEntry.topic.contextIntro || '',
      diagramKey: activeEntry.topic.diagramKey || '',
      isArchived: Boolean(activeEntry.topic.isArchived),
    });
    setEditingBlockId('');
    setAddingBlockTarget(null);
  }, [activeEntry?.topic?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredCurriculum = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return curriculum;
    return curriculum
      .map((ch) => ({
        ...ch,
        topics: (ch.topics || []).filter(
          (tp) =>
            tp.topic.toLowerCase().includes(q) ||
            ch.shortTitle.toLowerCase().includes(q) ||
            (tp.blocks || []).some((b) => b.anchorCode.toLowerCase().includes(q))
        ),
      }))
      .filter((ch) => ch.topics.length > 0);
  }, [curriculum, searchQuery]);

  const allReassignCandidates = useMemo(() => {
    if (!deleteModal?.block) return [];
    const currentId = deleteModal.block.id;
    const out = [];
    for (const ch of curriculum) {
      for (const tp of ch.topics || []) {
        for (const blk of tp.blocks || []) {
          if (blk.id !== currentId && !blk.isArchived) {
            out.push({
              id: blk.id,
              label: `[${blk.anchorCode}] ${ch.shortTitle} › ${tp.topic}`,
            });
          }
        }
      }
    }
    return out;
  }, [curriculum, deleteModal]);

  async function handleSaveTopicMeta(e) {
    e.preventDefault();
    if (!activeEntry?.topic?.id || !user) return;
    setSavingTopic(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/theory/topics', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorUsername: user.username,
          actorRole: user.role,
          id: activeEntry.topic.id,
          ...topicDraft,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Không thể lưu chuyên đề.');
      flashNotice('Đã lưu thông tin chuyên đề (liên kết câu hỏi giữ nguyên 100%).');
      await loadCurriculum(activeEntry.topic.id);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSavingTopic(false);
    }
  }

  async function handleCreateTopic(e) {
    e.preventDefault();
    if (!user || !newTopicDraft.chapterId || !newTopicDraft.topic.trim()) return;
    setBusyAction(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/theory/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorUsername: user.username,
          actorRole: user.role,
          ...newTopicDraft,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Không thể tạo chuyên đề.');
      setShowAddTopicModal(false);
      setNewTopicDraft({ chapterId: '', topic: '', inheritsFrom: '', contextIntro: '', diagramKey: '' });
      flashNotice('Đã thêm chuyên đề mới.');
      await loadCurriculum(data.topic?.id || '');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleSaveBlockEdit(block) {
    if (!user || !editingBlockContent.trim()) return;
    setBusyAction(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/theory/blocks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorUsername: user.username,
          actorRole: user.role,
          id: block.id,
          content: editingBlockContent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Không thể lưu block.');
      setEditingBlockId('');
      flashNotice(`Đã cập nhật khối [${block.anchorCode}].`);
      await loadCurriculum(activeEntry?.topic?.id || '');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleAddBlock(e) {
    e.preventDefault();
    if (!user || !activeEntry?.topic?.id || !addingBlockTarget || !newBlockContent.trim()) return;
    setBusyAction(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/theory/blocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorUsername: user.username,
          actorRole: user.role,
          topicId: activeEntry.topic.id,
          kind: addingBlockTarget.kind,
          insertAfterBlockId: addingBlockTarget.insertAfterBlockId,
          content: newBlockContent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Không thể thêm block.');
      setAddingBlockTarget(null);
      setNewBlockContent('');
      flashNotice(`Đã chèn khối mới [${data.block?.anchorCode}] mà không đổi mã neo cũ.`);
      await loadCurriculum(activeEntry.topic.id);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleReorderBlock(blocksInSection, blockId, direction) {
    const nextOrder = computeReorderedBlocks(blocksInSection, blockId, direction);
    if (!nextOrder || !user) return;
    setBusyAction(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/theory/blocks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorUsername: user.username,
          actorRole: user.role,
          action: 'reorder',
          orderedBlockIds: nextOrder.map((x) => x.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Không thể đổi thứ tự.');
      flashNotice('Đã đổi thứ tự hiển thị (giữ nguyên toàn bộ ID & liên kết câu hỏi).');
      await loadCurriculum(activeEntry?.topic?.id || '');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleToggleArchiveBlock(block) {
    if (!user) return;
    setBusyAction(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/theory/blocks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorUsername: user.username,
          actorRole: user.role,
          id: block.id,
          isArchived: !block.isArchived,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Không thể cập nhật trạng thái lưu trữ.');
      flashNotice(!block.isArchived ? `Đã lưu trữ khối [${block.anchorCode}].` : `Đã khôi phục khối [${block.anchorCode}].`);
      await loadCurriculum(activeEntry?.topic?.id || '');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusyAction(false);
    }
  }

  async function handleOpenLinksModal(block) {
    setLinksModal({ block, questions: [], loading: true });
    try {
      const res = await fetch(`/api/theory/blocks?blockId=${encodeURIComponent(block.id)}`);
      const data = await res.json();
      setLinksModal({ block, questions: data?.questions || [], loading: false });
    } catch {
      setLinksModal({ block, questions: [], loading: false });
    }
  }

  async function handleConfirmDeleteBlock() {
    if (!deleteModal?.block || !user) return;
    const { block, reassignToBlockId } = deleteModal;
    if (block.linkedCount > 0 && !reassignToBlockId) {
      setErrorMsg('Vui lòng chọn khối đích để chuyển liên kết trước khi xóa.');
      return;
    }
    setBusyAction(true);
    setErrorMsg('');
    try {
      const qs = new URLSearchParams({
        id: block.id,
        actorUsername: user.username,
        actorRole: user.role,
      });
      if (reassignToBlockId) qs.set('reassignToBlockId', reassignToBlockId);
      const res = await fetch(`/api/theory/blocks?${qs.toString()}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Không thể xóa block.');
      setDeleteModal(null);
      flashNotice(
        block.linkedCount > 0
          ? `Đã chuyển ${block.linkedCount} liên kết sang khối mới và xóa [${block.anchorCode}].`
          : `Đã xóa khối [${block.anchorCode}].`
      );
      await loadCurriculum(activeEntry?.topic?.id || '');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusyAction(false);
    }
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-3 shadow-sm">
          <FaLock className="mx-auto text-3xl text-rose-500" />
          <h1 className="text-lg font-black text-slate-900">Không có quyền truy cập</h1>
          <p className="text-sm text-slate-600">
            Trang Quản lý Lý thuyết chỉ dành cho tài khoản Quản trị viên (Admin).
          </p>
          <Link href="/" className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">
            Quay về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-5 py-4 sm:py-6">
        <AdminNavTabs theme="light" />

        {/* Thanh tiêu đề & thống kê */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <FaLayerGroup className="text-blue-600" /> Quản lý Lý thuyết Chuẩn hóa (SSOT)
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Chèn, sửa, đổi thứ tự hoặc lưu trữ từng khối nội dung mà <strong>không làm xáo trộn liên kết câu hỏi</strong>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className={`rounded-full px-3 py-1 ${dataSource === 'db' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              Nguồn: {dataSource === 'db' ? 'Turso DB' : 'Dữ liệu tĩnh'}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{stats.chapters} chương</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{stats.topics} chuyên đề</span>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-800">{stats.blocks} khối</span>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-800">{stats.links} liên kết câu hỏi</span>
          </div>
        </div>

        {/* Thông báo phản hồi */}
        {notice && (
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800">
            <FaCheckCircle /> <span>{notice}</span>
          </div>
        )}
        {errorMsg && (
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-800">
            <FaExclamationTriangle /> <span>{errorMsg}</span>
          </div>
        )}

        {/* Bố cục 2 cột */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Cột trái: Cây Chương -> Chuyên đề */}
          <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm space-y-3 lg:sticky lg:top-4 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center gap-2">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
              >
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setNewTopicDraft({
                    chapterId: curriculum[0]?.id || '',
                    topic: '',
                    inheritsFrom: '',
                    contextIntro: '',
                    diagramKey: '',
                  });
                  setShowAddTopicModal(true);
                }}
                disabled={dataSource !== 'db'}
                className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                title="Thêm chuyên đề mới"
              >
                <FaPlus /> Thêm
              </button>
            </div>

            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm chuyên đề hoặc mã neo..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer select-none px-1">
              <input
                type="checkbox"
                checked={includeArchived}
                onChange={(e) => setIncludeArchived(e.target.checked)}
                className="rounded border-slate-300"
              />
              Hiện chuyên đề &amp; khối đã lưu trữ
            </label>

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-500">Đang tải danh mục...</div>
            ) : dataSource !== 'db' ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                Môn học này hiện chưa được seed sang bảng chuẩn hóa trên Turso DB.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredCurriculum.map((ch) => (
                  <div key={ch.id} className="space-y-1">
                    <div className="px-2 py-1 text-[11px] font-black uppercase tracking-wide text-slate-500">
                      {ch.shortTitle}
                    </div>
                    {(ch.topics || []).map((tp) => {
                      const active = tp.id === selectedTopicId;
                      return (
                        <button
                          key={tp.id}
                          type="button"
                          onClick={() => setSelectedTopicId(tp.id)}
                          className={`w-full text-left rounded-xl px-2.5 py-2 text-xs transition flex items-start justify-between gap-2 ${
                            active
                              ? 'bg-blue-600 text-white shadow-sm'
                              : tp.isArchived
                              ? 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                              : 'hover:bg-slate-100 text-slate-800'
                          }`}
                        >
                          <span className="font-semibold leading-snug">
                            {ch.stage}.{tp.order} {tp.topic}
                            {tp.isArchived && <span className="ml-1 text-[10px] opacity-75">(Lưu trữ)</span>}
                          </span>
                          <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                            {tp.blocks?.length || 0} / {tp.linkedCountTotal || 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </aside>

          {/* Cột phải: Nội dung & chỉnh sửa chuyên đề */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-4">
            {!activeEntry ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                Chọn một chuyên đề bên trái để bắt đầu chỉnh sửa.
              </div>
            ) : (
              <>
                {/* Form metadata chuyên đề */}
                <form
                  onSubmit={handleSaveTopicMeta}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-blue-700 flex items-center gap-1.5">
                      <FaBookOpen /> {activeEntry.chapter.shortTitle}
                      <span className="text-slate-400">·</span>
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">{activeEntry.topic.id}</code>
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={topicDraft.isArchived}
                        onChange={(e) => setTopicDraft((d) => ({ ...d, isArchived: e.target.checked }))}
                      />
                      Lưu trữ chuyên đề
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Tên chuyên đề</label>
                      <input
                        type="text"
                        value={topicDraft.topic}
                        onChange={(e) => setTopicDraft((d) => ({ ...d, topic: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Diagram Key (SVG)</label>
                      <input
                        type="text"
                        value={topicDraft.diagramKey}
                        onChange={(e) => setTopicDraft((d) => ({ ...d, diagramKey: e.target.value }))}
                        placeholder="vd: osi-tcpip"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Kế thừa / Dẫn nhập</label>
                    <input
                      type="text"
                      value={topicDraft.inheritsFrom}
                      onChange={(e) => setTopicDraft((d) => ({ ...d, inheritsFrom: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Bối cảnh mở đầu (hỗ trợ HTML / KaTeX)</label>
                    <textarea
                      rows={2}
                      value={topicDraft.contextIntro}
                      onChange={(e) => setTopicDraft((d) => ({ ...d, contextIntro: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingTopic || dataSource !== 'db'}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      <FaCheckCircle /> {savingTopic ? 'Đang lưu...' : 'Lưu thông tin chuyên đề'}
                    </button>
                  </div>
                </form>

                {/* 3 phân khu block */}
                {KIND_SECTIONS.map((sec) => {
                  const blocks = activeEntry.topic[sec.listKey] || [];
                  const isAddingHereStart =
                    addingBlockTarget?.kind === sec.key && addingBlockTarget?.insertAfterBlockId === '__START__';

                  return (
                    <section key={sec.key} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${sec.badgeCls}`}>{blocks.length}</span>
                          <span>{sec.label}</span>
                        </h2>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setAddingBlockTarget({ kind: sec.key, insertAfterBlockId: '__START__' });
                              setNewBlockContent('');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                          >
                            <FaPlus /> Chèn đầu
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAddingBlockTarget({ kind: sec.key, insertAfterBlockId: '' });
                              setNewBlockContent('');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
                          >
                            <FaPlus /> Thêm cuối
                          </button>
                        </div>
                      </div>

                      {/* Form chèn block mới ở đầu */}
                      {isAddingHereStart && (
                        <form onSubmit={handleAddBlock} className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 space-y-2">
                          <div className="text-[11px] font-bold text-blue-800">Chèn khối mới vào đầu mục (tự sinh mã neo bất biến)</div>
                          <textarea
                            rows={3}
                            value={newBlockContent}
                            onChange={(e) => setNewBlockContent(e.target.value)}
                            placeholder="Nhập nội dung HTML / KaTeX..."
                            className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-mono"
                          />
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setAddingBlockTarget(null)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600">Hủy</button>
                            <button type="submit" disabled={busyAction} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700">Lưu khối mới</button>
                          </div>
                        </form>
                      )}

                      {blocks.length === 0 ? (
                        <div className="py-4 text-center text-xs text-slate-400">Chưa có khối nội dung nào trong mục này.</div>
                      ) : (
                        <div className="space-y-2.5">
                          {blocks.map((blk, idx) => {
                            const isEditing = editingBlockId === blk.id;
                            const isPreview = Boolean(previewBlockIds[blk.id]);
                            const isAddingAfter =
                              addingBlockTarget?.kind === sec.key && addingBlockTarget?.insertAfterBlockId === blk.id;

                            return (
                              <div key={blk.id} className="space-y-2">
                                <div
                                  className={`rounded-xl border p-3 transition ${
                                    blk.isArchived
                                      ? 'border-slate-200 bg-slate-50 opacity-70'
                                      : 'border-slate-200 bg-white hover:border-blue-300'
                                  }`}
                                >
                                  {/* Header mỗi block */}
                                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-black text-white">
                                        #{idx + 1}
                                      </span>
                                      <code className="rounded-md bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">
                                        {blk.anchorCode}
                                      </code>
                                      <button
                                        type="button"
                                        onClick={() => handleOpenLinksModal(blk)}
                                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold transition ${
                                          blk.linkedCount > 0
                                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100'
                                            : 'bg-slate-100 text-slate-500'
                                        }`}
                                        title="Xem danh sách câu hỏi đang liên kết tới khối này"
                                      >
                                        <FaLink className="text-[9px]" /> {blk.linkedCount} câu hỏi
                                      </button>
                                      {blk.isArchived && (
                                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">Đã lưu trữ</span>
                                      )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={idx === 0 || busyAction}
                                        onClick={() => handleReorderBlock(blocks, blk.id, 'up')}
                                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                                        title="Di chuyển lên"
                                      >
                                        <FaChevronUp className="text-[10px]" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={idx === blocks.length - 1 || busyAction}
                                        onClick={() => handleReorderBlock(blocks, blk.id, 'down')}
                                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                                        title="Di chuyển xuống"
                                      >
                                        <FaChevronDown className="text-[10px]" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setPreviewBlockIds((prev) => ({ ...prev, [blk.id]: !prev[blk.id] }))
                                        }
                                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                                        title={isPreview ? 'Xem mã nguồn' : 'Xem trước KaTeX'}
                                      >
                                        {isPreview ? <FaEyeSlash className="text-[11px]" /> : <FaEye className="text-[11px]" />}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingBlockId(blk.id);
                                          setEditingBlockContent(blk.content);
                                        }}
                                        className="rounded-lg border border-blue-200 bg-blue-50 p-1.5 text-blue-700 hover:bg-blue-100"
                                        title="Sửa nội dung"
                                      >
                                        <FaPen className="text-[10px]" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setAddingBlockTarget({ kind: sec.key, insertAfterBlockId: blk.id });
                                          setNewBlockContent('');
                                        }}
                                        className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                                        title="Chèn khối mới ngay bên dưới"
                                      >
                                        <FaPlus className="text-[10px]" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleToggleArchiveBlock(blk)}
                                        className="rounded-lg border border-amber-200 bg-amber-50 p-1.5 text-amber-800 hover:bg-amber-100"
                                        title={blk.isArchived ? 'Khôi phục hiển thị' : 'Lưu trữ (ẩn khỏi học viên nhưng giữ liên kết)'}
                                      >
                                        <FaUndo className="text-[10px]" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setDeleteModal({ block: blk, reassignToBlockId: '' })}
                                        className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                                        title="Xóa an toàn"
                                      >
                                        <FaTrash className="text-[10px]" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Nội dung / Form sửa */}
                                  {isEditing ? (
                                    <div className="space-y-2">
                                      <textarea
                                        rows={sec.key === 'formula' ? 8 : 4}
                                        value={editingBlockContent}
                                        onChange={(e) => setEditingBlockContent(e.target.value)}
                                        className="w-full rounded-lg border border-blue-300 bg-white px-3 py-2 text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                      <div className="flex justify-end gap-2">
                                        <button
                                          type="button"
                                          onClick={() => setEditingBlockId('')}
                                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
                                        >
                                          Hủy
                                        </button>
                                        <button
                                          type="button"
                                          disabled={busyAction}
                                          onClick={() => handleSaveBlockEdit(blk)}
                                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                                        >
                                          Lưu thay đổi
                                        </button>
                                      </div>
                                    </div>
                                  ) : isPreview ? (
                                    <pre className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-2.5 text-[11px] font-mono text-slate-700 max-h-60 overflow-y-auto">
                                      {blk.content}
                                    </pre>
                                  ) : (
                                    <div className="text-xs sm:text-sm text-slate-800 leading-relaxed overflow-x-auto">
                                      <RichContent as="div" content={blk.content} />
                                    </div>
                                  )}
                                </div>

                                {isAddingAfter && (
                                  <form onSubmit={handleAddBlock} className="ml-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 space-y-2">
                                    <div className="text-[11px] font-bold text-emerald-800">
                                      Chèn khối mới ngay sau [{blk.anchorCode}] (giữ nguyên toàn bộ mã neo cũ)
                                    </div>
                                    <textarea
                                      rows={3}
                                      value={newBlockContent}
                                      onChange={(e) => setNewBlockContent(e.target.value)}
                                      placeholder="Nhập nội dung HTML / KaTeX..."
                                      className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-mono"
                                    />
                                    <div className="flex justify-end gap-2">
                                      <button type="button" onClick={() => setAddingBlockTarget(null)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600">Hủy</button>
                                      <button type="submit" disabled={busyAction} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">Chèn khối</button>
                                    </div>
                                  </form>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Form thêm cuối */}
                      {addingBlockTarget?.kind === sec.key && addingBlockTarget?.insertAfterBlockId === '' && (
                        <form onSubmit={handleAddBlock} className="rounded-xl border border-slate-300 bg-slate-50 p-3 space-y-2">
                          <div className="text-[11px] font-bold text-slate-700">Thêm khối mới vào cuối mục</div>
                          <textarea
                            rows={3}
                            value={newBlockContent}
                            onChange={(e) => setNewBlockContent(e.target.value)}
                            placeholder="Nhập nội dung HTML / KaTeX..."
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
                          />
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setAddingBlockTarget(null)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600">Hủy</button>
                            <button type="submit" disabled={busyAction} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800">Lưu khối mới</button>
                          </div>
                        </form>
                      )}
                    </section>
                  );
                })}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Modal thêm chuyên đề mới */}
      {showAddTopicModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateTopic} className="max-w-lg w-full rounded-2xl bg-white p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900">Thêm chuyên đề mới</h3>
              <button type="button" onClick={() => setShowAddTopicModal(false)} className="text-slate-400 hover:text-slate-700"><FaTimes /></button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Thuộc chương</label>
              <select
                value={newTopicDraft.chapterId}
                onChange={(e) => setNewTopicDraft((d) => ({ ...d, chapterId: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                required
              >
                {curriculum.map((ch) => (
                  <option key={ch.id} value={ch.id}>{ch.shortTitle}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Tên chuyên đề</label>
              <input
                type="text"
                value={newTopicDraft.topic}
                onChange={(e) => setNewTopicDraft((d) => ({ ...d, topic: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Kế thừa / Dẫn nhập</label>
              <input
                type="text"
                value={newTopicDraft.inheritsFrom}
                onChange={(e) => setNewTopicDraft((d) => ({ ...d, inheritsFrom: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Bối cảnh mở đầu</label>
              <textarea
                rows={2}
                value={newTopicDraft.contextIntro}
                onChange={(e) => setNewTopicDraft((d) => ({ ...d, contextIntro: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddTopicModal(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">Hủy</button>
              <button type="submit" disabled={busyAction} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700">Tạo chuyên đề</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal xem câu hỏi liên kết */}
      {linksModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full rounded-2xl bg-white p-5 shadow-xl space-y-3 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-black text-slate-900">
                Câu hỏi liên kết với <code className="rounded bg-blue-50 px-1.5 py-0.5 text-blue-800">{linksModal.block.anchorCode}</code>
              </h3>
              <button type="button" onClick={() => setLinksModal(null)} className="text-slate-400 hover:text-slate-700"><FaTimes /></button>
            </div>
            <div className="overflow-y-auto space-y-2 flex-1 pr-1">
              {linksModal.loading ? (
                <div className="py-8 text-center text-xs text-slate-500">Đang tải danh sách câu hỏi...</div>
              ) : linksModal.questions.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">Chưa có câu hỏi nào liên kết tới khối này.</div>
              ) : (
                linksModal.questions.map((q) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                      <span>{q.chapter} › {q.topic}</span>
                      <code>{q.id.slice(0, 8)}</code>
                    </div>
                    <div className="text-slate-900 font-medium"><RichContent content={q.question} /></div>
                    {q.quote && <div className="text-indigo-700 italic">Trích dẫn: “{q.quote}”</div>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal xóa an toàn */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-white p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-rose-700 flex items-center gap-2">
                <FaExclamationTriangle /> Xóa khối [{deleteModal.block.anchorCode}]
              </h3>
              <button type="button" onClick={() => setDeleteModal(null)} className="text-slate-400 hover:text-slate-700"><FaTimes /></button>
            </div>
            {deleteModal.block.linkedCount > 0 ? (
              <div className="space-y-3 text-xs text-slate-700">
                <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-900 font-semibold">
                  Khối này đang liên kết với <strong>{deleteModal.block.linkedCount} câu hỏi</strong>. Hệ thống chặn xóa trực tiếp để tránh gãy liên kết. Bạn có thể chọn <strong>Lưu trữ</strong> hoặc chuyển toàn bộ liên kết sang khối khác trước khi xóa:
                </p>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Chuyển liên kết sang khối đích:</label>
                  <select
                    value={deleteModal.reassignToBlockId}
                    onChange={(e) => setDeleteModal((m) => ({ ...m, reassignToBlockId: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="">-- Chọn khối đích --</option>
                    {allReassignCandidates.map((cand) => (
                      <option key={cand.id} value={cand.id}>{cand.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-700">
                Khối này không có câu hỏi nào liên kết. Bạn chắc chắn muốn xóa vĩnh viễn?
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDeleteModal(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">Hủy</button>
              <button
                type="button"
                disabled={busyAction || (deleteModal.block.linkedCount > 0 && !deleteModal.reassignToBlockId)}
                onClick={handleConfirmDeleteBlock}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-40"
              >
                {deleteModal.block.linkedCount > 0 ? 'Chuyển liên kết & Xóa' : 'Xóa vĩnh viễn'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
