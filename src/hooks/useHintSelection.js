import { useEffect, useCallback } from "react";

/** Theo dõi vùng chọn và định dạng nội dung khi sửa lời giải. */
export function useHintSelection({
    setToolbarState, setShowHint, setShowHintForm, setHintInput, setIsEditingHint, setSelectedOptionForEdit,
    currentQuestionIndex, isConfigured, showResults, isEditingHint, questions
}) {
  const applyHighlight = useCallback((styleType) => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);

    let wrapper = document.createElement("span");
    if (styleType === "strong") {
      wrapper = document.createElement("strong");
    } else if (styleType === "red") {
      wrapper.className = "text-red-500 font-bold";
      wrapper.style.color = "#ef4444";
      wrapper.style.fontWeight = "bold";
    } else if (styleType === "u") {
      wrapper = document.createElement("u");
    } else if (styleType === "s") {
      wrapper = document.createElement("s");
    } else if (styleType === "clear") {
      // Xóa định dạng bằng cách tách lấy text node thuần túy
      const div = document.createElement("div");
      div.appendChild(range.extractContents());
      const textContent = div.innerText || div.textContent;
      const textNode = document.createTextNode(textContent);
      range.insertNode(textNode);
      selection.removeAllRanges();
      setToolbarState(prev => ({ ...prev, show: false }));
      return;
    }

    try {
      range.surroundContents(wrapper);
    } catch (e) {
      // Trường hợp bôi đen mixed nodes phức tạp (ví dụ bôi đen trúng thẻ có sẵn)
      const div = document.createElement("div");
      div.appendChild(range.extractContents());
      if (styleType === "strong") {
        wrapper.innerHTML = `<strong>${div.innerHTML}</strong>`;
      } else if (styleType === "red") {
        wrapper.innerHTML = `<span class="text-red-500 font-bold" style="color:#ef4444; font-weight:bold">${div.innerHTML}</span>`;
      } else if (styleType === "u") {
        wrapper.innerHTML = `<u>${div.innerHTML}</u>`;
      } else if (styleType === "s") {
        wrapper.innerHTML = `<s>${div.innerHTML}</s>`;
      }
      range.insertNode(wrapper);
    }

    selection.removeAllRanges();
    setToolbarState(prev => ({ ...prev, show: false }));
  }, [setToolbarState]);

  const clearHighlight = () => {
    applyHighlight("clear");
  };

  useEffect(() => {
    setShowHint(false);
    setShowHintForm(false);
    setHintInput("");
    setIsEditingHint(false); // Reset chế độ sửa gợi ý khi đổi câu hỏi
    setSelectedOptionForEdit(null);
    setToolbarState({ show: false, top: 0, left: 0, targetType: "", optionIndex: -1 });
  }, [currentQuestionIndex, setHintInput, setIsEditingHint, setSelectedOptionForEdit, setShowHint, setShowHintForm, setToolbarState]);

  // Lắng nghe sự kiện kết thúc bôi đen (mouseup/keyup) trong chế độ Chỉnh sửa Gợi ý & Highlight V3
  // Giúp tối ưu hóa hiệu năng, triệt tiêu hoàn toàn re-render liên tục gây mất selection và nhảy con trỏ chuột
  useEffect(() => {
    if (!isConfigured || showResults || !isEditingHint) {
      setToolbarState(prev => prev.show ? { ...prev, show: false } : prev);
      return;
    }

    const handleSelectionCheck = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setToolbarState(prev => prev.show ? { ...prev, show: false } : prev);
        return;
      }

      const range = selection.getRangeAt(0);
      const questionEl = document.getElementById("question-text-content-edit");
      let validContainer = null;
      let targetType = "";
      let optionIndex = -1;

      if (questionEl && questionEl.contains(range.commonAncestorContainer)) {
        validContainer = questionEl;
        targetType = "question";
      } else {
        const optionsCount = questions[currentQuestionIndex]?.options?.length || 0;
        for (let i = 0; i < optionsCount; i++) {
          const optEl = document.getElementById(`option-text-edit-${i}`);
          if (optEl && optEl.contains(range.commonAncestorContainer)) {
            validContainer = optEl;
            targetType = "option";
            optionIndex = i;
            break;
          }
        }
      }

      if (!validContainer) {
        setToolbarState(prev => prev.show ? { ...prev, show: false } : prev);
        return;
      }

      const rect = range.getBoundingClientRect();
      // Sử dụng Fixed Position (tọa độ Viewport) để tối ưu Mobile
      setToolbarState({
        show: true,
        top: Math.max(10, rect.top - 50), // Tránh bị tràn lên trên cùng
        left: rect.left + (rect.width / 2),
        targetType: targetType,
        optionIndex: optionIndex
      });
    };

    // Lắng nghe khi người dùng nhả chuột hoặc thả phím để kết thúc quá trình bôi đen
    document.addEventListener("mouseup", handleSelectionCheck);
    document.addEventListener("keyup", handleSelectionCheck);
    return () => {
      document.removeEventListener("mouseup", handleSelectionCheck);
      document.removeEventListener("keyup", handleSelectionCheck);
    };
  }, [isConfigured, showResults, isEditingHint, currentQuestionIndex, questions, setToolbarState]);
  return { applyHighlight, clearHighlight };
}
