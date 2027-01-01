import { useEffect } from "react";
import { resolveQuizKeyAction } from "@/lib/quizKeyboardUtils";

/** Gắn phím tắt theo trạng thái câu hỏi và gỡ khi đóng phiên. */
export function useQuizShortcuts({
    mobileToolsOpen, setMobileToolsOpen, hideChoices, setVariantPanelOpen, isSubmittingQuiz, isSubmittingQuizRef, hasSubmittedSessionRef,
    showResults, isConfigured, showHintForm, selectedOptionForEdit, isEditingHint, theoryModalState,
    variantPanelOpen, cheatSheetOpen, showSm2TimingModal, questions, currentQuestionIndex,
    focusedOptionIndex, studyMode, isAnswered, flashcardRevealed, autoNextCountdown,
    handleManualSm2Override, handleFlashcardRateRef, setPendingClick, setFocusedOptionIndex,
    handleAnswer, cancelAutoNext, getQuestionSignals, recomputeAutoSm2ForIndex, handleNext,
    handlePrevious, selectedOption
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target?.closest?.("[data-ai-tutor-panel]") ||
          (window.innerWidth<1024 && document.querySelector("dialog[data-ai-tutor-panel][open]"))) return;
      if (variantPanelOpen || mobileToolsOpen) {
        if (e.key==="Escape") {
          if (mobileToolsOpen) {
            document.querySelector('[aria-controls="quiz-more-tools"]')?.focus();
            setMobileToolsOpen(false);
          } else setVariantPanelOpen(false);
        }
        return;
      }
      if (hideChoices || e.defaultPrevented || e.isComposing) return;
      // Giữ thao tác bàn phím mặc định trên điều khiển đang có tiêu điểm.
      if (["Enter"," "].includes(e.key) && e.target?.closest?.("button,a,summary,select")) return;
      // Khóa phím tắt hoàn toàn khi đang nộp bài, đã nộp xong, form sửa gợi ý đang hiển thị, chưa cấu hình, đang ở trang kết quả, mở Lightbox ảnh hoặc mở biến thể AI
      if (isSubmittingQuiz || isSubmittingQuizRef.current || hasSubmittedSessionRef.current || showResults || !isConfigured || showHintForm || selectedOptionForEdit !== null || isEditingHint || theoryModalState.open || variantPanelOpen || cheatSheetOpen || showSm2TimingModal || document.querySelector('[data-image-lightbox="true"]')) return;

      // Khóa phím tắt khi đang nhập liệu trong bất kỳ input, textarea, math-field, cửa sổ nổi hoặc phần tử contenteditable nào khác
      const activeEl = document.activeElement;
      if (
        e.target?.closest?.('[data-floating-tool="true"]') ||
        (activeEl && (
          activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'MATH-FIELD' ||
          activeEl.closest?.('[data-floating-tool="true"]') ||
          activeEl.hasAttribute('contenteditable') ||
          activeEl.getAttribute('contenteditable') === 'true' ||
          activeEl.isContentEditable
        ))
      ) {
        return;
      }

      const options = questions[currentQuestionIndex]?.options || [];
      const isInteractiveElementFocused = Boolean(
        activeEl && ["BUTTON", "A", "SELECT"].includes(activeEl.tagName)
      );
      const action = resolveQuizKeyAction({
        key: e.key,
        code: e.code,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        altKey: e.altKey,
        optionsCount: options.length,
        focusedOptionIndex,
        studyMode,
        isAnswered,
        flashcardRevealed,
        autoNextCountdown,
        isInteractiveElementFocused,
      });

      if(action.type==="advance_now"){
        e.preventDefault();
        if(!e.repeat)handleNext({fromAutoNext:true});
        return;
      }
      if (action.type === "rate_sm2") {
        e.preventDefault();
        if (studyMode === "practice") {
          handleManualSm2Override(action.quality);
        } else if (studyMode === "flashcard") {
          handleFlashcardRateRef.current?.(action.quality);
        }
        return;
      }

      if (action.type === "focus_option") {
        e.preventDefault();
        setPendingClick(null);
        // Bỏ focus DOM cũ trên nút nếu đang có để tránh hiển thị song song hai viền tiêu điểm
        if (activeEl?.tagName === "BUTTON") {
          activeEl.blur();
        }
        setFocusedOptionIndex(action.index);
        return;
      }

      if (action.type === "answer_option") {
        e.preventDefault();
        if (options[action.index]) {
          handleAnswer(options[action.index], action.index);
          setFocusedOptionIndex(null);
        }
        return;
      }

      if (action.type === "cancel_auto_next") {
        e.preventDefault();
        if (action.checkSelection) {
          const selection = typeof window !== "undefined" ? window.getSelection() : null;
          if (selection && selection.toString().trim().length > 0) {
            return;
          }
        }
        cancelAutoNext();
        if (studyMode === "practice" && isAnswered) {
          const sig = getQuestionSignals(currentQuestionIndex);
          sig.canceledAutoNext = true;
          recomputeAutoSm2ForIndex(currentQuestionIndex);
        }
        return;
      }

      if (action.type === "next") {
        e.preventDefault();
        if (action.checkSelection) {
          // Nếu người dùng đang kéo chuột bôi đen văn bản để copy thì không tự chuyển câu
          const selection = typeof window !== "undefined" ? window.getSelection() : null;
          if (selection && selection.toString().trim().length > 0) {
            return;
          }
        }
        handleNext();
        return;
      }

      if (action.type === "previous") {
        handlePrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    mobileToolsOpen, setMobileToolsOpen, handleFlashcardRateRef, hasSubmittedSessionRef, isSubmittingQuizRef, setFocusedOptionIndex, setVariantPanelOpen,
    hideChoices, setPendingClick, isSubmittingQuiz, isConfigured, showResults, currentQuestionIndex, questions,
    autoNextCountdown, isAnswered, flashcardRevealed, selectedOption, focusedOptionIndex, studyMode,
    variantPanelOpen, cheatSheetOpen,
    handleAnswer, handleNext, handlePrevious, cancelAutoNext, handleManualSm2Override,
    getQuestionSignals, recomputeAutoSm2ForIndex,
    showHintForm, selectedOptionForEdit, isEditingHint, theoryModalState.open, showSm2TimingModal
  ]);
}
