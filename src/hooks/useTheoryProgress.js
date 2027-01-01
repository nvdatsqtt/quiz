import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { getCurriculumForSubject } from "@/data/mmt-curriculum";
import { makeTopicPracticedKey, makeTopicReadKey } from "@/lib/learningPath";
import { applyTheoryOverrides, mergeQuickChecksMaps, mergeReadTopicsMaps, reconcileTheoryProgressFromChecks } from "@/lib/theorySync";

/** Nạp giáo trình và hợp nhất tiến độ đọc, kiểm tra nhanh trên máy và máy chủ. */
export function useTheoryProgress({
    subject, sessionHydratedRef, setSourceFilter, setHubMode, user, setOrderMode
}) {
  const [readTopicsMap, setReadTopicsMap] = useState({}); // Đánh dấu các chuyên đề đã đọc Lý thuyết Bước 1
  const [quickChecksMap, setQuickChecksMap] = useState({}); // Lựa chọn câu hỏi kiểm tra nhanh đồng bộ đa thiết bị
  const [theoryOverrides, setTheoryOverrides] = useState([]); // Bản chỉnh sửa Lý thuyết lâu dài từ Turso DB
  const readTopicsRef = useRef({});
  const quickChecksRef = useRef({});
  const theorySyncTimerRef = useRef(null);

  const decodedSubject = decodeURIComponent(subject || "");
  const baseCurriculum = useMemo(() => getCurriculumForSubject(decodedSubject), [decodedSubject]);
  const [dbCurriculum, setDbCurriculum] = useState(null);
  const hubModeInitializedRef = useRef(false);
  // Với môn có giáo trình đề cương chính thức (Mạng Máy tính), mặc định mở chế độ Học tập từng bước và lọc lớp 1–3
  useEffect(() => {
    if (baseCurriculum && !sessionHydratedRef.current) {
      setSourceFilter("core");
    }
    if (baseCurriculum && !hubModeInitializedRef.current) {
      hubModeInitializedRef.current = true;
      setHubMode("learn");
    }
  }, [baseCurriculum, sessionHydratedRef, setHubMode, setSourceFilter]);
  const subjectCurriculum = useMemo(
    () => (Array.isArray(dbCurriculum) && dbCurriculum.length > 0
      ? dbCurriculum
      : applyTheoryOverrides(baseCurriculum, theoryOverrides)),
    [dbCurriculum, baseCurriculum, theoryOverrides]
  );
  const theoryStorageKey = useMemo(
    () => `quiz-theory-read-v1:${encodeURIComponent(user?.username || "guest")}:${encodeURIComponent(decodedSubject.trim().toLowerCase())}`,
    [user?.username, decodedSubject]
  );
  const quickChecksStorageKey = useMemo(
    () => `quiz-theory-checks-v1:${encodeURIComponent(user?.username || "guest")}:${encodeURIComponent(decodedSubject.trim().toLowerCase())}`,
    [user?.username, decodedSubject]
  );

  // Tải giáo trình chuẩn hóa từ Turso DB (SSOT duy nhất theo Phương án 3), fallback về overrides tĩnh nếu chưa seed
  useEffect(() => {
    if (!baseCurriculum || !decodedSubject) return;
    let cancelled = false;
    fetch(`/api/theory/curriculum?subject=${encodeURIComponent(decodedSubject)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (data.source === "db" && Array.isArray(data.curriculum) && data.curriculum.length > 0) {
          setDbCurriculum(data.curriculum);
          return;
        }
        return fetch(`/api/theory/overrides?subject=${encodeURIComponent(decodedSubject)}`)
          .then((r) => (r.ok ? r.json() : { overrides: [] }))
          .then((ovData) => {
            if (!cancelled && Array.isArray(ovData?.overrides)) {
              setTheoryOverrides(ovData.overrides);
            }
          });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [baseCurriculum, decodedSubject]);

  // Nạp & đồng bộ 2 chiều tiến độ Lý thuyết (readTopicsMap + quickChecksMap) giữa localStorage và Turso DB
  useEffect(() => {
    if (typeof window === "undefined" || !user?.username || !decodedSubject) return;
    let cancelled = false;

    let localRead = {};
    let localChecks = {};
    try {
      const rawRead = window.localStorage.getItem(theoryStorageKey);
      const parsedRead = rawRead ? JSON.parse(rawRead) : {};
      localRead = parsedRead && typeof parsedRead === "object" ? parsedRead : {};
    } catch {}
    try {
      const rawChecks = window.localStorage.getItem(quickChecksStorageKey);
      const parsedChecks = rawChecks ? JSON.parse(rawChecks) : {};
      localChecks = parsedChecks && typeof parsedChecks === "object" ? parsedChecks : {};
    } catch {}

    readTopicsRef.current = localRead;
    quickChecksRef.current = localChecks;
    setReadTopicsMap(localRead);
    setQuickChecksMap(localChecks);

    fetch(
      `/api/theory/progress?username=${encodeURIComponent(user.username)}&subject=${encodeURIComponent(decodedSubject)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((remote) => {
        if (cancelled || !remote) return;
        const rawMergedRead = mergeReadTopicsMaps(localRead, remote.readTopicsMap || {});
        const mergedChecks = mergeQuickChecksMaps(localChecks, remote.quickChecksMap || {});
        const { readTopicsMap: reconciledRead, repairedCount } = reconcileTheoryProgressFromChecks(
          baseCurriculum,
          rawMergedRead,
          mergedChecks
        );
        readTopicsRef.current = reconciledRead;
        quickChecksRef.current = mergedChecks;
        setReadTopicsMap(reconciledRead);
        setQuickChecksMap(mergedChecks);
        try {
          window.localStorage.setItem(theoryStorageKey, JSON.stringify(reconciledRead));
          window.localStorage.setItem(quickChecksStorageKey, JSON.stringify(mergedChecks));
        } catch {}

        // Nếu thiết bị hiện tại có dữ liệu cũ hoặc vừa tự đối soát thiếu dấu tích thì đẩy lên đồng bộ
        const hasNewLocalRead = Object.keys(reconciledRead).some((k) => !remote.readTopicsMap?.[k]);
        const hasNewLocalCheck = Object.keys(mergedChecks).some((k) => !remote.quickChecksMap?.[k]);
        if (repairedCount > 0 || hasNewLocalRead || hasNewLocalCheck) {
          fetch("/api/theory/progress", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              username: user.username,
              subject: decodedSubject,
              readTopicsMap: reconciledRead,
              quickChecksMap: mergedChecks,
            }),
          }).catch(() => {});
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [theoryStorageKey, quickChecksStorageKey, user?.username, decodedSubject, baseCurriculum]);

  // Đặt mặc định phạm vi Lớp 1+2 và thứ tự Dễ -> Khó cho môn Mạng Máy tính để tránh ngợp kiến thức ngoài giáo trình
  const defaultFilterAppliedRef = useRef(false);
  useEffect(() => {
    if (defaultFilterAppliedRef.current || !subjectCurriculum) return;
    defaultFilterAppliedRef.current = true;
    setSourceFilter("tier1_2");
    setOrderMode("progressive");
  }, [subjectCurriculum, setOrderMode, setSourceFilter]);

  // Gom mọi cập nhật readTopicsMap và quickChecksMap vào duy nhất 1 request PUT (tránh race condition ghi đè nhau)
  const writes=useRef(Promise.resolve(true));
  const syncTheoryProgressRemote = useCallback((completedTopic = null, immediate = false) => {
    if (!user?.username || !decodedSubject) return;
    if (theorySyncTimerRef.current) clearTimeout(theorySyncTimerRef.current);
    const save=()=>{
      writes.current=writes.current.then(()=>fetch("/api/theory/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          subject: decodedSubject,
          completedTopic,
          readTopicsMap: readTopicsRef.current,
          quickChecksMap: quickChecksRef.current,
        }),
      })).then(r=>r.ok).catch(()=>false);
      return writes.current;
    };
    if(immediate)return save();
    theorySyncTimerRef.current = setTimeout(save,150);
  }, [user?.username, decodedSubject]);

  const handleToggleReadTopic = useCallback(
    (chapterName, topicName, forceValue = null) => {
      const key = makeTopicReadKey(chapterName, topicName);
      const prev = readTopicsRef.current || {};
      const nextVal = forceValue !== null ? Boolean(forceValue) : !prev[key];
      const updated = { ...prev, [key]: nextVal };
      if (!nextVal) delete updated[key];
      readTopicsRef.current = updated;
      setReadTopicsMap(updated);
      try {
        window.localStorage.setItem(theoryStorageKey, JSON.stringify(updated));
      } catch {}
      syncTheoryProgressRemote(nextVal ? {chapter:chapterName,topic:topicName} : null);
    },
    [theoryStorageKey, syncTheoryProgressRemote]
  );

  const handleQuickChecksChange = useCallback(
    (nextChecksMap, autoCompletedTopic = null) => {
      quickChecksRef.current = nextChecksMap;
      setQuickChecksMap(nextChecksMap);
      try {
        window.localStorage.setItem(quickChecksStorageKey, JSON.stringify(nextChecksMap));
      } catch {}

      if (autoCompletedTopic?.chapter && autoCompletedTopic?.topic) {
        const key = makeTopicReadKey(autoCompletedTopic.chapter, autoCompletedTopic.topic);
        const prevRead = readTopicsRef.current || {};
        if (!prevRead[key]) {
          const updatedRead = { ...prevRead, [key]: true };
          readTopicsRef.current = updatedRead;
          setReadTopicsMap(updatedRead);
          try {
            window.localStorage.setItem(theoryStorageKey, JSON.stringify(updatedRead));
          } catch {}
        }
      }

      syncTheoryProgressRemote(autoCompletedTopic);
    },
    [quickChecksStorageKey, theoryStorageKey, syncTheoryProgressRemote]
  );

  // Ghi nhận đã hoàn thành Bước 3 (1 phiên luyện tập câu hỏi của chuyên đề) để mở khóa chuyên đề kế tiếp
  const markTopicPracticeCompleted = useCallback(
    (chapterName, topicName) => {
      if (!chapterName || !topicName) return false;
      const pKey = makeTopicPracticedKey(chapterName, topicName);
      const prev = readTopicsRef.current || {};
      if (prev[pKey]) return false;
      const updated = { ...prev, [pKey]: true };
      readTopicsRef.current = updated;
      setReadTopicsMap(updated);
      try {
        window.localStorage.setItem(theoryStorageKey, JSON.stringify(updated));
      } catch {}
      syncTheoryProgressRemote();
      return true;
    },
    [theoryStorageKey, syncTheoryProgressRemote]
  );
  const handleSaveTheoryOverride = useCallback(
    async ({ chapter, topic, inheritsFrom, contextIntro, corePrinciples, quickFormulas, examTraps }) => {
      const res = await fetch("/api/theory/overrides", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorUsername: user?.username || "",
          actorRole: user?.isAdmin ? "Admin" : user?.role || "User",
          subject: decodedSubject,
          chapter,
          topic,
          inheritsFrom,
          contextIntro,
          corePrinciples,
          quickFormulas,
          examTraps,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Không thể lưu nội dung lý thuyết.");
      }
      if (data.override) {
        setTheoryOverrides((prev) => [
          ...prev.filter((ov) => ov.id !== data.override.id),
          data.override,
        ]);
      }
    },
    [user?.username, user?.isAdmin, user?.role, decodedSubject]
  );

  const handleResetTheoryOverride = useCallback(
    async (chapter, topic) => {
      const qs = new URLSearchParams({
        actorUsername: user?.username || "",
        actorRole: user?.isAdmin ? "Admin" : user?.role || "User",
        subject: decodedSubject,
        chapter,
        topic,
      });
      const res = await fetch(`/api/theory/overrides?${qs.toString()}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Không thể khôi phục nội dung gốc.");
      }
      setTheoryOverrides((prev) => prev.filter((ov) => ov.id !== data.id));
    },
    [user?.username, user?.isAdmin, user?.role, decodedSubject]
  );

  return {
    syncTheoryProgressRemote, readTopicsMap, quickChecksMap, handleSaveTheoryOverride, handleResetTheoryOverride,
    decodedSubject, subjectCurriculum, handleToggleReadTopic, handleQuickChecksChange, markTopicPracticeCompleted
  };
}
