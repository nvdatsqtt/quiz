import { useCallback } from "react";

/** Tạo và lưu lời giải theo nội dung câu đang chỉnh. */
export function useHintEditor({
    questions, currentQuestionIndex, aiGeneratingHint, setAiGeneratingHint, setAiHintError,
    withLoading, subject, user, setHintInputs, setIsSubmittingHint, hintInputs,
    setRawQuestions, setIsEditingHint
}) {
  const handleGenerateAiHintV3 = useCallback(async () => {
    const currentQ = questions[currentQuestionIndex];
    if (!currentQ || aiGeneratingHint) return;
    setAiGeneratingHint(true);
    setAiHintError("");
    try {
      await withLoading(
        async () => {
          const res = await fetch("/api/ai/hint-v3", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              subject: decodeURIComponent(subject || ""),
              question: currentQ.question_text || currentQ.question || "",
              options: currentQ.options,
              correct_option_id: currentQ.correct_option_id,
              username: user?.username || "",
            }),
          });
          if (!res.ok || !res.body) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson.error || "Không thể gọi AI tạo gợi ý Hint v3.");
          }
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let generatedHints = null;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() || "";
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const raw = trimmed.slice(5).trim();
              if (!raw) continue;
              try {
                const evt = JSON.parse(raw);
                if (evt.type === "hints" && Array.isArray(evt.data?.optionHints)) {
                  generatedHints = evt.data.optionHints;
                } else if (evt.type === "error") {
                  throw new Error(evt.message || "AI không thể tạo gợi ý Hint v3.");
                }
              } catch (innerErr) {
                if (innerErr?.message && innerErr.message.includes("AI")) throw innerErr;
              }
            }
          }
          if (!generatedHints) {
            throw new Error("Không nhận được dữ liệu gợi ý từ AI.");
          }
          setHintInputs(generatedHints);
        },
        {
          message: "AI đang biên soạn gợi ý...",
          description: "Đang tạo giải thích chi tiết cho 4 phương án",
        }
      );
    } catch (err) {
      setAiHintError(err?.message || "Lỗi khi gọi AI tạo Hint v3.");
    } finally {
      setAiGeneratingHint(false);
    }
  }, [questions, currentQuestionIndex, aiGeneratingHint, subject, user?.username, withLoading, setAiGeneratingHint, setAiHintError, setHintInputs]);

  // 3. Xử lý nộp gợi ý giải thích và highlight v3 tổng hợp
  const handleSubmitHint = useCallback(async () => {
    const currentQ = questions[currentQuestionIndex];
    if (!currentQ) return;

    setIsSubmittingHint(true);
    let errorMessage = "";

    try {
      await withLoading(
        async () => {
          // 1. Thu thập Highlight từ DOM các thẻ contentEditable
          const questionEl = document.getElementById("question-text-content-edit");
          const questionHighlight = questionEl ? questionEl.innerHTML.trim() : (currentQ.question || "");

          const updatedOptions = currentQ.options.map((opt, index) => {
            const optEl = document.getElementById(`option-text-edit-${index}`);
            const optHighlight = optEl ? optEl.innerHTML.trim() : opt.text;
            return {
              option_id: opt.id,
              text: optHighlight,
              hint: (hintInputs[index] || "").trim()
            };
          });

          // 2. Đóng gói JSON v3 chuẩn
          let previousSummary = "";
          try {
            const previous = JSON.parse(currentQ.hint_text || "{}");
            if (typeof previous?.theory_summary === "string") previousSummary = previous.theory_summary;
          } catch {}
          const updatedHintObj = {
            question_highlight: questionHighlight,
            options: updatedOptions,
            ...(previousSummary ? { theory_summary: previousSummary } : {}),
          };
          const updatedHintString = JSON.stringify(updatedHintObj);

          // 3. Gọi API lưu trữ vào DB
          const res = await fetch(`/api/questions/${currentQ.id}/hint`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              role: user?.isAdmin ? "Admin" : "User",
              new_hint: updatedHintString,
              username: user?.username || "Guest",
              expectedRevision: currentQ.content_revision ?? null,
              expectedContentHash: currentQ.content_hash,
            })
          });

          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Gặp lỗi khi gửi gợi ý giải thích.");
          }

          // Chỉ thay cache ngân hàng bằng nội dung canonical trả về. Không thay lời giải của phiên đã bắt đầu.
          if (data.question?.id !== currentQ.id) {
            throw new Error("Chưa xác minh được phiên bản gợi ý đã lưu; hãy tải lại ngân hàng.");
          }
          setRawQuestions(prev => prev.map(q => q.id === currentQ.id ? { ...q, ...data.question } : q));
          alert((data.message || "Đã gửi gợi ý.") + " Phiên hiện tại vẫn giữ phiên bản ban đầu.");

          setIsEditingHint(false);
        },
        {
          message: "Đang lưu gợi ý & Highlight...",
          description: "Đang cập nhật dữ liệu lên cơ sở dữ liệu",
        }
      );
    } catch (err) {
      console.error("Lỗi khi submit hint v3:", err);
      errorMessage = err.message || "Gặp lỗi mạng khi lưu gợi ý.";
    } finally {
      setIsSubmittingHint(false);
    }
    if (errorMessage) {
      alert(errorMessage);
    }
  }, [questions, currentQuestionIndex, hintInputs, user, withLoading, setIsSubmittingHint, setIsEditingHint, setRawQuestions]);
  return { handleGenerateAiHintV3, handleSubmitHint };
}
