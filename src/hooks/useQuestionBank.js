import { useEffect, useCallback, useState } from "react";
import { canEditQuizQuestion } from "@/lib/quizChoiceIdentity";
import { buildEditedOptionIdMapping, reconcileHintV3ForQuestionEdit } from "@/lib/questionOptionEditMapping";

/** Tải câu hỏi, nhật ký và đánh dấu theo môn. Trả về thao tác quản lý câu hỏi. */
export function useQuestionBank({
    user, subject, setSelectedQuestionCount, isConfigured, withLoading,
    editingQuestion, setEditingQuestion
}) {
  const [rawQuestions, setRawQuestions] = useState([]);
  const [questionStatsMap, setQuestionStatsMap] = useState({});
  const [bankError, setBankError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const retryBank = () => {
    setBankError("");
    setRetryCount(count => count + 1);
  };
  const [deepDiveMap, setDeepDiveMap] = useState({}); // Danh sách ID câu hỏi được gắn nhãn "Cần tìm hiểu thêm"

  const fetchQuestionStats = useCallback(async () => {
    if (!user || !subject) return;
    try {
      const decodedSubject = decodeURIComponent(subject || "");
      const res = await fetch(
        `/api/question-stats?username=${encodeURIComponent(user.username)}&subject=${encodeURIComponent(decodedSubject)}`
      );
      if (res.ok) {
        const data = await res.json();
        // Chuyển danh sách dữ liệu từ DB thành Map Object để tra cứu cực nhanh O(1)
        const statsMap = {};
        data.forEach((item) => {
          const statPayload = {
            ...item,
            appears_count: item.countMeet ?? item.appears_count ?? 0,
            wrong_count: item.wrong_count ?? 0,
            countMeet: item.countMeet ?? item.appears_count ?? 0,
            countCorrect: item.countCorrect ?? 0,
            correctAttempts: item.correctAttempts,
            wrongAttempts: item.wrongAttempts,
            nextReviewAt: item.nextReviewAt || null,
            intervalDays: Number.isFinite(Number(item.intervalDays)) ? Number(item.intervalDays) : 0,
            easeFactor: Number.isFinite(Number(item.easeFactor)) ? Number(item.easeFactor) : 2.5,
            repetitions: Number.isFinite(Number(item.repetitions)) ? Number(item.repetitions) : 0,
            lastReviewedAt: item.lastReviewedAt || null,
          };
          // Hỗ trợ tra cứu kép theo UUID câu hỏi và nội dung gốc
          if (item.id) {
            statsMap[item.id] = statPayload;
          }
          if (item.question_text) {
            statsMap[item.question_text] = statPayload;
          }
        });
        setQuestionStatsMap(statsMap);
      } else {
        console.error("[Turso Database]: Lỗi khi gọi API tải thống kê câu hỏi.");
      }
    } catch (err) {
      console.error("[Turso Database Error]: Lỗi mạng khi tải thống kê câu hỏi:", err);
    }
  }, [user, subject]);

  // 2. Tải ngân hàng câu hỏi gốc của đúng môn học hiện tại khi mount
  useEffect(() => {
    const controller = new AbortController();
    setBankError("");
    setRawQuestions([]);
    const fetchQuestions = async () => {
      try {
        const name = decodeURIComponent(subject || "").trim();
        const res = await fetch(`/api/questions?subject=${encodeURIComponent(name)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Không tải được câu hỏi");
        const data = await res.json();
        if (controller.signal.aborted) return;
        const bank = data.subjects?.find(item => item.name.toLowerCase() === name.toLowerCase());
        if (!Array.isArray(bank?.questions) || !bank.questions.length) {
          setBankError("Môn này chưa có câu hỏi.");
          return;
        }
        setRawQuestions(bank.questions);
        setSelectedQuestionCount(Math.min(20, bank.questions.length));
      } catch {
        if (!controller.signal.aborted) setBankError("Không tải được câu hỏi. Hãy kiểm tra kết nối rồi thử lại.");
      }
    };
    fetchQuestions();
    return () => controller.abort();
  }, [subject, setSelectedQuestionCount, retryCount]);

  useEffect(() => {
    if (user && !isConfigured) {
      fetchQuestionStats();
    }
  }, [user, isConfigured, fetchQuestionStats]);

  // Tải danh sách câu hỏi gắn nhãn "Cần tìm hiểu thêm" của học viên
  const fetchDeepDiveList = useCallback(async () => {
    if (!user?.username) return;
    try {
      const decodedSubjectName = decodeURIComponent(subject || "").trim();
      const res = await fetch(
        `/api/deep-dive?username=${encodeURIComponent(user.username)}&subject=${encodeURIComponent(decodedSubjectName)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      const map = {};
      (data.ids || []).forEach((id) => {
        map[id] = true;
      });
      setDeepDiveMap(map);
    } catch (err) {
      console.error("Lỗi khi tải danh sách Cần tìm hiểu thêm:", err);
    }
  }, [user, subject]);

  useEffect(() => {
    if (user?.username) {
      fetchDeepDiveList();
    }
  }, [user, fetchDeepDiveList]);

  // Bật/tắt nhãn "Cần tìm hiểu thêm" cho một câu hỏi
  const handleToggleDeepDive = async (e, questionId) => {
    e.stopPropagation();
    if (!user?.username || !questionId) return;
    const prevVal = Boolean(deepDiveMap[questionId]);
    setDeepDiveMap((prev) => ({ ...prev, [questionId]: !prevVal }));
    try {
      const res = await fetch("/api/deep-dive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          questionId,
          action: "toggle",
        }),
      });
      if (!res.ok) {
        throw new Error("Không thể lưu nhãn Cần tìm hiểu thêm");
      }
    } catch (err) {
      console.error(err);
      setDeepDiveMap((prev) => ({ ...prev, [questionId]: prevVal }));
    }
  };



  // --- Admin Handlers ---
  const handleDeleteQuestion = async (currentQuestion) => {
    const canonical = rawQuestions.find(q => q.id === currentQuestion?.id);
    if (!canEditQuizQuestion(currentQuestion, canonical)) {
      alert("Câu hỏi đã thay đổi trong ngân hàng. Hãy mở phiên học mới trước khi xóa.");
      return;
    }
    const id = canonical.id;
    if (!window.confirm("Bạn có chắc chắn muốn xóa câu hỏi khỏi ngân hàng? Phiên đang học sẽ giữ bản đã tải.")) return;
    let errorMessage = "";
    try {
      await withLoading(
        async () => {
          const query = new URLSearchParams({ role: "Admin", expectedRevision: String(canonical.content_revision ?? "null") });
          if (canonical.content_hash) query.set("expectedContentHash", canonical.content_hash);
          const res = await fetch(`/api/questions/${id}?${query}`, { method: "DELETE" });
          if (res.ok) {
            // Không xóa khỏi phiên hiện tại: lịch sử sẽ cần đúng câu hỏi đã được tải.
            setRawQuestions((prev) => prev.filter((q) => q.id !== id));
          } else {
            const data = await res.json().catch(() => ({}));
            errorMessage = data.error || "Xóa thất bại!";
          }
        },
        {
          message: "Đang xóa câu hỏi...",
          description: "Đang cập nhật ngân hàng câu hỏi trên máy chủ",
        }
      );
    } catch (e) {
      console.error(e);
      errorMessage = "Lỗi khi xóa câu hỏi.";
    }
    if (errorMessage) {
      alert(errorMessage);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingQuestion) return;
    let errorMessage = "";
    try {
      await withLoading(
        async () => {
          const nextOptionTexts = editingQuestion.options.map((option) => option.text);
          // Giữ ID nguyên văn; chỉ tái dùng ID phương án đã sửa khi người sửa xác nhận rõ.
          const optionIdMapping = buildEditedOptionIdMapping(
            editingQuestion._optionEditBasis, nextOptionTexts, editingQuestion._preserveEditedOptionIds
          );
          const draft = { ...editingQuestion };
          delete draft._optionEditBasis;
          delete draft._preserveEditedOptionIds;
          const correctIndex = editingQuestion.options.findIndex(option=>option.id===editingQuestion.correct_option_id);
          if (correctIndex < 0) throw new Error("Chưa chọn ID đáp án đúng.");
          draft.hint_text = reconcileHintV3ForQuestionEdit({
            hintText: draft.hint_text,
            newQuestion: draft.question,
            basis: editingQuestion._optionEditBasis,
            newOptions: nextOptionTexts,
            preserveEditedOptionIds: editingQuestion._preserveEditedOptionIds,
          });
          draft.options = editingQuestion.options.map((option,index)=>({id:optionIdMapping?.[index] ?? null,text:option.text}));
          draft.correct_option_id = draft.options[correctIndex].id;
          draft.correct_option_index = correctIndex;
          const res = await fetch(`/api/questions/${editingQuestion.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role: "Admin", data: draft, expectedRevision: editingQuestion.content_revision ?? null, expectedContentHash: editingQuestion.content_hash }),
          });
          const saved = await res.json().catch(() => ({}));
          if (res.ok && saved.question?.id === editingQuestion.id) {
            // Ngân hàng nhận bản canonical đã ghi thật. Phiên luyện vẫn dùng snapshot gốc.
            setRawQuestions((prev) =>
              prev.map((q) => (q.id === editingQuestion.id ? { ...q, ...saved.question } : q))
            );
            setEditingQuestion(null);
            alert("Đã lưu vào ngân hàng. Phiên đang học giữ nguyên nội dung ban đầu; mở phiên mới để xem bản sửa.");
          } else {
            errorMessage = saved.error || "Chưa xác minh được phiên bản đã lưu. Hãy tải lại ngân hàng.";
          }
        },
        {
          message: "Đang lưu chỉnh sửa câu hỏi...",
          description: "Đang đồng bộ nội dung câu hỏi lên cơ sở dữ liệu",
        }
      );
    } catch (e) {
      console.error(e);
      errorMessage = "Lỗi khi cập nhật câu hỏi.";
    }
    if (errorMessage) {
      alert(errorMessage);
    }
  };
  return {
    rawQuestions, setRawQuestions, questionStatsMap, setQuestionStatsMap, bankError, retryBank, deepDiveMap,
    fetchQuestionStats, handleToggleDeepDive, handleDeleteQuestion, handleSaveEdit
  };
}
