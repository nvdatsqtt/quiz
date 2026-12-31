"use client";
import { useState, useEffect } from "react";
import { flushQuizOutbox } from "@/lib/quizOutbox";

export default function QuizSyncStatus({ username }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!username) return;
    const retry = () => flushQuizOutbox(username);
    const update = ({ detail }) => {
      if (detail.user === username) setCount(detail.count);
    };
    window.addEventListener("quiz-sync", update);
    window.addEventListener("online", retry);
    retry();
    const timer = setInterval(retry, 30000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", retry);
      window.removeEventListener("quiz-sync", update);
    };
  }, [username]);
  if (!count) return null;
  return (
    <button type="button" onClick={() => flushQuizOutbox(username)}
      className="fixed bottom-20 left-3 z-[1100] rounded-xl bg-amber-100 px-3 py-3 text-sm text-amber-950 shadow">
      {count} cập nhật đang chờ lưu · Thử lại
    </button>
  );
}
