/**
 * Kênh thông báo giữa các tab cùng trình duyệt để dừng ngay tiến trình làm bài cũ
 * khi người dùng mở hoặc tiếp quản tiến trình mới hơn cho cùng môn học.
 * Sử dụng BroadcastChannel làm kênh chính và fallback qua localStorage event.
 */
export function createSingleSessionChannel({ username, subject, onSuperseded }) {
  const normUser = String(username || "").trim().toLowerCase();
  const normSubject = String(subject || "").trim().toLowerCase();
  if (!normUser || !normSubject || typeof window === "undefined") {
    return {
      announce: () => {},
      setCurrentToken: () => {},
      close: () => {},
    };
  }

  const channelName = `quiz-single-session:${normUser}:${normSubject}`;
  const storageClaimKey = `quiz-active-claim:${normUser}:${normSubject}`;
  let currentToken = "";
  let channel = null;

  const handleIncoming = (payload) => {
    if (!payload || typeof payload !== "object") return;
    const incomingToken = String(payload.activeToken || "");
    if (!incomingToken || !currentToken || incomingToken === currentToken) return;
    if (typeof onSuperseded === "function") {
      onSuperseded({
        activeToken: incomingToken,
        sessionId: String(payload.sessionId || ""),
      });
    }
  };

  try {
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(channelName);
      channel.onmessage = (event) => handleIncoming(event?.data);
    }
  } catch {
    channel = null;
  }

  const handleStorage = (event) => {
    if (event.key !== storageClaimKey || !event.newValue) return;
    try {
      handleIncoming(JSON.parse(event.newValue));
    } catch {
      // Bỏ qua thông điệp JSON hỏng từ tab ngoài
    }
  };

  window.addEventListener("storage", handleStorage);

  return {
    /**
     * Cập nhật mã token tiến trình mà tab hiện tại đang nắm quyền.
     * @param {string} token Mã định danh phiên đang hoạt động.
     */
    setCurrentToken(token) {
      currentToken = String(token || "");
    },

    /**
     * Phát tín hiệu chiếm quyền tiến trình mới nhất tới các tab khác cùng môn học.
     * @param {string} activeToken Mã token mới của tab hiện tại.
     * @param {string} sessionId ID phiên làm bài đang hoạt động.
     */
    announce(activeToken, sessionId = "") {
      const nextToken = String(activeToken || "");
      if (!nextToken) return;
      currentToken = nextToken;
      const message = {
        activeToken: nextToken,
        sessionId: String(sessionId || ""),
        ts: Date.now(),
      };
      try {
        channel?.postMessage(message);
      } catch {
        // Kênh đã đóng hoặc trình duyệt không hỗ trợ BroadcastChannel
      }
      try {
        window.localStorage?.setItem(storageClaimKey, JSON.stringify(message));
      } catch {
        // Bỏ qua khi trình duyệt chặn ghi localStorage
      }
    },

    /**
     * Dọn sạch listener và đóng BroadcastChannel khi rời trang.
     */
    close() {
      window.removeEventListener("storage", handleStorage);
      try {
        channel?.close();
      } catch {
        // Bỏ qua lỗi khi đóng kênh
      }
      channel = null;
    },
  };
}
