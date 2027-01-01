import { useEffect, useCallback, useState } from "react";

/** Tải câu hỏi, nhật ký và đánh dấu theo môn. Trả về thao tác quản lý câu hỏi. */
export function useQuestionBank({
    user, subject, setSelectedQuestionCount, isConfigured, withLoading, setQuestions,
    editingQuestion, setEditingQuestion
}) {
  const [rawQuestions, setRawQuestions] = useState([]);
  const [questionStatsMap, setQuestionStatsMap] = useState({});
  const [statsLoading, setStatsLoading] = useState(false); // Trạng thái tải thống kê từ database
  const [deepDiveMap, setDeepDiveMap] = useState({}); // Danh sách ID câu hỏi được gắn nhãn "Cần tìm hiểu thêm"

  const fetchQuestionStats = useCallback(async () => {
    if (!user || !subject) return;
    setStatsLoading(true);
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
    } finally {
      setStatsLoading(false);
    }
  }, [user, subject]);

  // 2. Tải ngân hàng câu hỏi gốc của đúng môn học hiện tại khi mount
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const decodedSubjectName = decodeURIComponent(subject || "").trim();
        const res = await fetch(`/api/questions?subject=${encodeURIComponent(decodedSubjectName)}`);
        if (!res.ok) throw new Error("Lỗi mạng khi lấy câu hỏi");
        const data = await res.json();

        const subjectData = data.subjects?.find(
          (s) => s.name.toLowerCase() === decodedSubjectName.toLowerCase()
        ) || data.subjects?.[0];

        if (subjectData) {
          setRawQuestions(subjectData.questions || []);
          const count = subjectData.questions.length;
          setSelectedQuestionCount(count > 20 ? 20 : count);
        }
      } catch (err) {
        console.error("Lỗi tải trang cấu hình:", err);
      }
    };
    fetchQuestions();
  }, [subject, setSelectedQuestionCount]);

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
  const handleDeleteQuestion = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa câu hỏi này không?")) return;
    let errorMessage = "";
    try {
      await withLoading(
        async () => {
          const res = await fetch(`/api/questions/${id}?role=Admin`, { method: "DELETE" });
          if (res.ok) {
            setQuestions((prev) => prev.filter((q) => q.id !== id));
            setRawQuestions((prev) => prev.filter((q) => q.id !== id));
          } else {
            errorMessage = "Xóa thất bại!";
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
          const res = await fetch(`/api/questions/${editingQuestion.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role: "Admin", data: editingQuestion }),
          });
          if (res.ok) {
            setQuestions((prev) =>
              prev.map((q) => (q.id === editingQuestion.id ? { ...q, ...editingQuestion } : q))
            );
            setRawQuestions((prev) =>
              prev.map((q) => (q.id === editingQuestion.id ? { ...q, ...editingQuestion } : q))
            );
            setEditingQuestion(null);
          } else {
            errorMessage = "Cập nhật thất bại!";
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
    rawQuestions, setRawQuestions, questionStatsMap, setQuestionStatsMap, statsLoading, deepDiveMap,
    fetchQuestionStats, handleToggleDeepDive, handleDeleteQuestion, handleSaveEdit
  };
}
