import { useEffect, useRef, useState } from "react";
import { clearLegacyLocalQuizSessions, inspectSessionRestore } from "@/lib/quizSessionStorage";

/**
 * Khởi tạo và tiếp quản tiến trình duy nhất (Single Active Session) từ máy chủ.
 * Tự động dọn bản lưu local cũ của mô hình 2 bản trước đây để triệt tiêu xung đột.
 */
export function useQuizSession({
  username,
  subject,
  rawQuestions,
  sessionHydratedRef,
  applySavedSession,
  setSavedSessions,
  begin,
  openTheoryModal,
  curriculum,
  activeSessionIdRef,
}) {
  const [launch, setLaunch] = useState({ loading: true });
  const actions = useRef({});
  const autoStarted = useRef("");
  const currentScope = useRef("");
  actions.current = { applySavedSession, begin, openTheoryModal, rawQuestions };
  const ready = rawQuestions.length > 0;

  useEffect(() => {
    if (!username) return;
    let canceled = false;
    const scope = JSON.stringify([username, subject]);
    if (currentScope.current !== scope) {
      currentScope.current = scope;
      autoStarted.current = "";
      sessionHydratedRef.current = false;
    }

    const canHydrate = () => !canceled && autoStarted.current !== scope && !activeSessionIdRef.current;
    if (!canHydrate()) return;

    const params = new URLSearchParams(location.search);
    let planId = params.get("plan");
    const theory = params.has("theory");
    if (theory && !curriculum) return;

    setLaunch((prev) => ({ ...prev, loading: true }));

    const load = async () => {
      // Dọn sạch các khóa cache cục bộ cũ của môn học để không còn hiển thị 2 bản xung đột.
      try {
        clearLegacyLocalQuizSessions(window.localStorage, { username, subject });
      } catch {
        // Bỏ qua nếu trình duyệt chặn localStorage
      }

      const clientToken =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const query = new URLSearchParams({
        username,
        subject,
        claim: "1",
        clientToken,
      });

      const remote = fetch("/api/quiz-sessions?" + query, {
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);

      const loadPlan = () => planId
        ? fetch(
            "/api/study-plans?" +
              new URLSearchParams({
                username,
                id: planId,
                minutes: params.get("minutes") || "",
                topic: params.get("topic") || "",
              }),
            { signal: AbortSignal.timeout(8000) }
          )
            .then((r) => r.json())
            .catch(() => ({ error: "Chưa tải được kế hoạch học." }))
        : null;

      let [saved, view] = await Promise.all([remote, loadPlan()]);
      if (!canHydrate()) return;
      // Phiên được tiếp quản có thể mở từ trang môn học hoặc từ một lịch khác.
      const restoredPlan = !theory && saved?.entries?.[0]?.session?.planId;
      if (restoredPlan && restoredPlan !== planId) {
        planId = restoredPlan;
        params.set("plan", planId);
        for (const key of ["topic", "recap", "minutes"]) params.delete(key);
        view = await loadPlan();
        if (!canHydrate()) return;
        window.history.replaceState(window.history.state, "", location.pathname + "?" + params);
      }
      if (!canHydrate()) return;

      const rawEntries = Array.isArray(saved?.entries) ? saved.entries : [];
      const entries = rawEntries.slice(0, 1).map((entry) => {
        const inspection = inspectSessionRestore(entry.session, actions.current.rawQuestions);
        return {
          ...entry,
          origin: "remote",
          entryId: `${entry.key}:remote`,
          restoreStatus: inspection.status,
          restoreReason: inspection.reason,
        };
      });

      setSavedSessions(entries);
      sessionHydratedRef.current = true;

      const current = entries[0] || null;
      const planReady =
        planId &&
        view &&
        !view.error &&
        typeof view.subject === "string" &&
        view.subject.toLowerCase() === subject.toLowerCase();
      const resumedCount =
        planReady && !theory && current && current.session.updatedAt >= view.next?.start
          ? Object.entries(current.session.quizProgress || {}).filter(
              ([i, x]) => x.isAnswered && !current.session.repeats?.includes(Number(i))
            ).length
          : 0;
      const launchView = planReady ? { ...view, resumedCount } : undefined;
      const warn = (error) => setLaunch({ loading: false, view: launchView, error });
      setLaunch({ loading: false, view: launchView });

      if (autoStarted.current === scope) return;

      if (current && current.restoreStatus !== "ready" && !theory) {
        warn(current.restoreReason || "Không thể khôi phục tiến trình đang dở trên máy chủ.");
        return;
      }
      if (planReady && view.status === "paused") {
        warn("Kế hoạch đang tạm dừng. Tiến trình dở vẫn được giữ trên máy chủ.");
        return;
      }

      // Tự động tiếp quản tiến trình duy nhất trên máy chủ (đã cấp activeToken mới dừng tab cũ).
      if (current && !theory) {
        const claimedToken = saved?.activeToken || current.session.activeToken || clientToken;
        if (actions.current.applySavedSession(current, claimedToken)) {
          autoStarted.current = scope;
          return;
        }
        warn("Chưa khôi phục được tiến trình đã lưu trên máy chủ.");
        return;
      }

      if (planId && !planReady) {
        warn(view?.error || "Không tìm thấy kế hoạch cho môn này.");
        return;
      }
      if (planReady && (theory || (!current && !params.has("recap") && view.next && view.flow?.lesson))) {
        const t = theory ? view.pendingTopics?.[0] : view.flow.lesson;
        if (!curriculum) throw Error("Chưa tải được giáo trình.");
        if (!t) throw Error("Đã hoàn thành phần lý thuyết.");
        actions.current.openTheoryModal(t.chapter, t.topic, "", { guidedMode: false });
        autoStarted.current = scope;
        return;
      }
      if (!ready) {
        warn("Chưa tải được ngân hàng câu hỏi. Vui lòng thử tải lại trang.");
        return;
      }
      if (planReady) {
        const bank = new Map(actions.current.rawQuestions.map((q) => [q.id, q]));
        const recap = params.has("recap")
          ? view.recap?.sessions.find((s) => s.start === Number(params.get("recap")))
          : null;
        if (params.has("recap") && !recap?.retry.length) {
          throw Error("Không còn câu cần ôn trong buổi này.");
        }
        const questions = (recap?.retry || view.ids || []).map((id) => bank.get(id)).filter(Boolean);
        if (view.completed && !recap) return;
        if (!questions.length) {
          throw Error("Chưa có câu cần học. Kiểm tra lại thời hạn và lịch buổi học.");
        }
        if (recap || params.has("topic")) {
          params.delete("topic");
          params.delete("recap");
          window.history.replaceState(window.history.state, "", location.pathname + "?" + params);
        }
        autoStarted.current = scope;
        actions.current.begin(questions, planId);
      }
    };

    load().catch((e) => {
      if (!canceled) {
        sessionHydratedRef.current = true;
        setLaunch({ loading: false, error: e.message });
      }
    });

    return () => {
      canceled = true;
    };
  }, [username, subject, ready, sessionHydratedRef, setSavedSessions, curriculum, activeSessionIdRef]);

  return launch;
}
