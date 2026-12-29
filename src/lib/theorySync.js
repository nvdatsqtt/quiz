/**
 * Module thuần JavaScript xử lý:
 * - Tạo khóa và áp dụng bản chỉnh sửa Lý thuyết lâu dài (theory_overrides) lên giáo trình tĩnh.
 * - Hợp nhất tiến độ học lý thuyết, kết quả Quick Check và phiên làm bài dở giữa localStorage và Turso DB.
 */

/**
 * Tạo khóa định danh ổn định cho một bản ghi ghi đè nội dung lý thuyết.
 * @param {string} subject Tên môn học.
 * @param {string} chapter Tên chương.
 * @param {string} topic Tên chuyên đề.
 * @returns {string}
 */
export function makeTheoryOverrideId(subject, chapter, topic) {
  return [
    String(subject || "").trim().toLowerCase(),
    String(chapter || "").trim(),
    String(topic || "").trim(),
  ].join("|||");
}

/**
 * Parse mảng JSON chuỗi an toàn, luôn trả về mảng các chuỗi không rỗng.
 * @param {string|Array} raw Chuỗi JSON hoặc mảng có sẵn.
 * @returns {string[]|null} Trả về `null` nếu không có dữ liệu hợp lệ.
 */
function parseStringArrayOrNull(raw) {
  if (raw === null || raw === undefined) return null;
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item ?? "").trim()).filter(Boolean);
  }
  try {
    const parsed = JSON.parse(String(raw));
    if (!Array.isArray(parsed)) return null;
    return parsed.map((item) => String(item ?? "").trim()).filter(Boolean);
  } catch {
    return null;
  }
}

/**
 * Áp dụng danh sách bản chỉnh sửa từ DB (`theory_overrides`) lên giáo trình tĩnh.
 * Không làm biến đổi mảng/object gốc và giữ lại `_original` để so sánh hoặc khôi phục.
 * @param {Array|null} curriculum Giáo trình gốc của môn học.
 * @param {Array} overridesList Danh sách bản ghi từ bảng `theory_overrides`.
 * @returns {Array|null} Giáo trình mới đã hợp nhất.
 */
export function applyTheoryOverrides(curriculum, overridesList = []) {
  if (!Array.isArray(curriculum)) return null;
  if (!Array.isArray(overridesList) || overridesList.length === 0) return curriculum;

  const lookup = new Map();
  for (const ov of overridesList) {
    if (!ov || !ov.chapter || !ov.topic) continue;
    const key = `${String(ov.chapter).trim()}|||${String(ov.topic).trim()}`;
    lookup.set(key, ov);
  }

  if (lookup.size === 0) return curriculum;

  return curriculum.map((stage) => {
    const nextTopics = (stage.topics || []).map((topicItem) => {
      const key = `${String(stage.chapter).trim()}|||${String(topicItem.topic).trim()}`;
      const ov = lookup.get(key);
      if (!ov) return topicItem;

      const parsedPrinciples = parseStringArrayOrNull(ov.core_principles ?? ov.corePrinciples);
      const parsedTraps = parseStringArrayOrNull(ov.exam_traps ?? ov.examTraps);
      const nextInherits =
        typeof (ov.inherits_from ?? ov.inheritsFrom) === "string"
          ? ov.inherits_from ?? ov.inheritsFrom
          : topicItem.inheritsFrom;
      // Giữ nguyên contextIntro gốc nếu bản ghi override cũ trong DB chưa có cột context_intro (null/undefined)
      const rawContextIntro = ov.context_intro ?? ov.contextIntro;
      const nextContextIntro =
        typeof rawContextIntro === "string" && rawContextIntro.trim().length > 0
          ? rawContextIntro
          : topicItem.contextIntro;
      const nextFormulas =
        typeof (ov.quick_formulas ?? ov.quickFormulas) === "string"
          ? ov.quick_formulas ?? ov.quickFormulas
          : topicItem.quickFormulas;

      return {
        ...topicItem,
        inheritsFrom: nextInherits,
        contextIntro: nextContextIntro,
        corePrinciples: parsedPrinciples !== null ? parsedPrinciples : topicItem.corePrinciples,
        quickFormulas: nextFormulas,
        examTraps: parsedTraps !== null ? parsedTraps : topicItem.examTraps,
        _isCustomized: true,
        _updatedBy: ov.updated_by ?? ov.updatedBy ?? "",
        _updatedAt: ov.updated_at ?? ov.updatedAt ?? "",
        _original: {
          inheritsFrom: topicItem.inheritsFrom || "",
          contextIntro: topicItem.contextIntro || "",
          corePrinciples: [...(topicItem.corePrinciples || [])],
          quickFormulas: topicItem.quickFormulas || "",
          examTraps: [...(topicItem.examTraps || [])],
        },
      };
    });

    return { ...stage, topics: nextTopics };
  });
}

/**
 * Hợp nhất bản đồ các chuyên đề đã đọc hiểu giữa local và server.
 * Ưu tiên giữ lại các mục đã đánh dấu `true` ở bất kỳ thiết bị nào để không mất tiến độ cũ.
 * @param {Object} localMap Bản đồ từ localStorage.
 * @param {Object} remoteMap Bản đồ từ Turso DB.
 * @returns {Object}
 */
export function mergeReadTopicsMaps(localMap = {}, remoteMap = {}) {
  const merged = {};
  const addTrueEntries = (src) => {
    if (!src || typeof src !== "object" || Array.isArray(src)) return;
    for (const [k, v] of Object.entries(src)) {
      if (v) merged[k] = true;
    }
  };
  addTrueEntries(remoteMap);
  addTrueEntries(localMap);
  return merged;
}

/**
 * Hợp nhất bản đồ lựa chọn câu hỏi Kiểm tra nhanh (Quick Check) giữa local và server.
 * Dữ liệu server được giữ làm nền, các chuyên đề chỉ có ở local sẽ được bổ sung lên.
 * @param {Object} localChecks Bản đồ local `{ [readKey]: { [qIdx]: optIdx } }`.
 * @param {Object} remoteChecks Bản đồ từ Turso DB.
 * @returns {Object}
 */
export function mergeQuickChecksMaps(localChecks = {}, remoteChecks = {}) {
  const merged = {};
  const copyEntries = (src, overwrite = false) => {
    if (!src || typeof src !== "object" || Array.isArray(src)) return;
    for (const [readKey, selMap] of Object.entries(src)) {
      if (!selMap || typeof selMap !== "object" || Array.isArray(selMap)) continue;
      if (!merged[readKey]) merged[readKey] = {};
      for (const [qIdx, optIdx] of Object.entries(selMap)) {
        if (overwrite || merged[readKey][qIdx] === undefined) {
          if (Number.isInteger(Number(optIdx))) {
            merged[readKey][qIdx] = Number(optIdx);
          }
        }
      }
    }
  };
  copyEntries(remoteChecks, true);
  copyEntries(localChecks, false);
  return merged;
}

/**
 * Trích xuất timestamp so sánh (ms) từ một đối tượng phiên làm bài.
 * @param {Object} entry `{ key, session, updatedAt }`.
 * @returns {number}
 */
function getEntryTimestamp(entry) {
  const raw = entry?.session?.updatedAt ?? entry?.updatedAt ?? 0;
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  const parsed = Date.parse(String(raw));
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Hợp nhất danh sách phiên làm bài dở giữa localStorage và Turso DB.
 * Nếu trùng `key`, ưu tiên bản có thời gian cập nhật (`updatedAt`) mới nhất.
 * @param {Array} localEntries Danh sách phiên từ localStorage.
 * @param {Array} remoteEntries Danh sách phiên từ Turso DB.
 * @returns {Array} Mảng phiên đã khử trùng và sắp xếp mới nhất lên đầu.
 */
export function mergeQuizSessionEntries(localEntries = [], remoteEntries = []) {
  const byKey = new Map();
  const ingest = (list) => {
    if (!Array.isArray(list)) return;
    for (const entry of list) {
      if (!entry || !entry.key || !entry.session) continue;
      const existing = byKey.get(entry.key);
      if (!existing || getEntryTimestamp(entry) >= getEntryTimestamp(existing)) {
        byKey.set(entry.key, entry);
      }
    }
  };
  ingest(remoteEntries);
  ingest(localEntries);

  return [...byKey.values()].sort((a, b) => getEntryTimestamp(b) - getEntryTimestamp(a));
}

/**
 * Áp dụng bản đề xuất Patch (hoặc Full fallback) từ AI lên chuyên đề lý thuyết hiện tại,
 * bảo toàn 100% các mục không chỉnh sửa và sinh danh sách `diffs` trực quan.
 * @param {Object} currentTopicData Nội dung chuyên đề hiện tại.
 * @param {Object} suggestion Kết quả đã parse từ `parseTheorySuggestionJson`.
 * @returns {{mode: string, changeSummary: string, nextData: Object, diffs: Array}}
 */
export function applyTheoryPatch(currentTopicData = {}, suggestion = null) {
  const baseInherits = String(currentTopicData?.inheritsFrom || "");
  const baseContextIntro = String(currentTopicData?.contextIntro || "");
  const basePrinciples = Array.isArray(currentTopicData?.corePrinciples)
    ? [...currentTopicData.corePrinciples]
    : [];
  const baseFormulas = String(currentTopicData?.quickFormulas || "");
  const baseTraps = Array.isArray(currentTopicData?.examTraps)
    ? [...currentTopicData.examTraps]
    : [];

  if (!suggestion || typeof suggestion !== "object") {
    return {
      mode: "patch",
      changeSummary: "",
      nextData: {
        inheritsFrom: baseInherits,
        contextIntro: baseContextIntro,
        corePrinciples: basePrinciples,
        quickFormulas: baseFormulas,
        examTraps: baseTraps,
      },
      diffs: [],
    };
  }

  const diffs = [];

  if (suggestion.mode === "full") {
    const nextInherits =
      typeof suggestion.inheritsFrom === "string" && suggestion.inheritsFrom
        ? suggestion.inheritsFrom
        : baseInherits;
    const nextContextIntro =
      typeof suggestion.contextIntro === "string" && suggestion.contextIntro
        ? suggestion.contextIntro
        : baseContextIntro;
    const nextPrinciples =
      Array.isArray(suggestion.corePrinciples) && suggestion.corePrinciples.length > 0
        ? suggestion.corePrinciples
        : basePrinciples;
    const nextFormulas =
      typeof suggestion.quickFormulas === "string" && suggestion.quickFormulas
        ? suggestion.quickFormulas
        : baseFormulas;
    const nextTraps =
      Array.isArray(suggestion.examTraps) && suggestion.examTraps.length > 0
        ? suggestion.examTraps
        : baseTraps;

    if (nextInherits !== baseInherits) {
      diffs.push({
        field: "inheritsFrom",
        fieldLabel: "Kế thừa / Dẫn nhập",
        type: "modified",
        before: baseInherits,
        after: nextInherits,
      });
    }
    if (nextContextIntro !== baseContextIntro) {
      diffs.push({
        field: "contextIntro",
        fieldLabel: "Mở đầu & Đặt vấn đề",
        type: baseContextIntro ? "modified" : "added",
        before: baseContextIntro,
        after: nextContextIntro,
      });
    }
    const maxP = Math.max(basePrinciples.length, nextPrinciples.length);
    for (let i = 0; i < maxP; i += 1) {
      if (i >= basePrinciples.length) {
        diffs.push({ field: "corePrinciples", fieldLabel: `Nguyên lý #${i + 1}`, type: "added", before: "", after: nextPrinciples[i] });
      } else if (i >= nextPrinciples.length) {
        diffs.push({ field: "corePrinciples", fieldLabel: `Nguyên lý #${i + 1}`, type: "removed", before: basePrinciples[i], after: "" });
      } else if (basePrinciples[i] !== nextPrinciples[i]) {
        diffs.push({ field: "corePrinciples", fieldLabel: `Nguyên lý #${i + 1}`, type: "modified", before: basePrinciples[i], after: nextPrinciples[i] });
      }
    }
    if (nextFormulas !== baseFormulas) {
      diffs.push({
        field: "quickFormulas",
        fieldLabel: "Bảng công thức",
        type: "modified",
        before: baseFormulas.slice(0, 180),
        after: nextFormulas.slice(0, 180),
      });
    }
    const maxT = Math.max(baseTraps.length, nextTraps.length);
    for (let i = 0; i < maxT; i += 1) {
      if (i >= baseTraps.length) {
        diffs.push({ field: "examTraps", fieldLabel: `Bẫy thi #${i + 1}`, type: "added", before: "", after: nextTraps[i] });
      } else if (i >= nextTraps.length) {
        diffs.push({ field: "examTraps", fieldLabel: `Bẫy thi #${i + 1}`, type: "removed", before: baseTraps[i], after: "" });
      } else if (baseTraps[i] !== nextTraps[i]) {
        diffs.push({ field: "examTraps", fieldLabel: `Bẫy thi #${i + 1}`, type: "modified", before: baseTraps[i], after: nextTraps[i] });
      }
    }

    return {
      mode: "full",
      changeSummary: suggestion.changeSummary || "Đã đề xuất cập nhật nội dung lý thuyết.",
      nextData: {
        inheritsFrom: nextInherits,
        contextIntro: nextContextIntro,
        corePrinciples: nextPrinciples,
        quickFormulas: nextFormulas,
        examTraps: nextTraps,
      },
      diffs,
    };
  }

  // Áp dụng chế độ Patch (mặc định, giữ nguyên 100% các mục không được nhắc tới)
  let nextInherits = baseInherits;
  if (typeof suggestion.inheritsFrom === "string" && suggestion.inheritsFrom !== baseInherits) {
    nextInherits = suggestion.inheritsFrom;
    diffs.push({
      field: "inheritsFrom",
      fieldLabel: "Kế thừa / Dẫn nhập",
      type: baseInherits ? "modified" : "added",
      before: baseInherits,
      after: nextInherits,
    });
  }

  let nextContextIntro = baseContextIntro;
  if (typeof suggestion.contextIntro === "string" && suggestion.contextIntro !== baseContextIntro) {
    nextContextIntro = suggestion.contextIntro;
    diffs.push({
      field: "contextIntro",
      fieldLabel: "Mở đầu & Đặt vấn đề",
      type: baseContextIntro ? "modified" : "added",
      before: baseContextIntro,
      after: nextContextIntro,
    });
  }

  const nextPrinciples = [...basePrinciples];
  for (const rep of suggestion.replacePrinciples || []) {
    if (rep.index >= 0 && rep.index < nextPrinciples.length && nextPrinciples[rep.index] !== rep.text) {
      diffs.push({
        field: "corePrinciples",
        fieldLabel: `Nguyên lý #${rep.index + 1}`,
        type: "modified",
        before: nextPrinciples[rep.index],
        after: rep.text,
      });
      nextPrinciples[rep.index] = rep.text;
    }
  }

  const removeSet = new Set(suggestion.removePrincipleIndexes || []);
  if (removeSet.size > 0) {
    const kept = [];
    for (let i = 0; i < nextPrinciples.length; i += 1) {
      if (removeSet.has(i)) {
        diffs.push({
          field: "corePrinciples",
          fieldLabel: `Nguyên lý #${i + 1}`,
          type: "removed",
          before: nextPrinciples[i],
          after: "",
        });
      } else {
        kept.push(nextPrinciples[i]);
      }
    }
    nextPrinciples.splice(0, nextPrinciples.length, ...kept);
  }

  const startAdds = (suggestion.addPrinciples || []).filter((x) => x.position === "start");
  const endAdds = (suggestion.addPrinciples || []).filter((x) => x.position !== "start");
  if (startAdds.length > 0) {
    startAdds.forEach((item) => {
      diffs.push({
        field: "corePrinciples",
        fieldLabel: "Nguyên lý (chèn đầu)",
        type: "added",
        before: "",
        after: item.text,
      });
    });
    nextPrinciples.unshift(...startAdds.map((x) => x.text));
  }
  if (endAdds.length > 0) {
    endAdds.forEach((item) => {
      diffs.push({
        field: "corePrinciples",
        fieldLabel: "Nguyên lý (thêm mới)",
        type: "added",
        before: "",
        after: item.text,
      });
    });
    nextPrinciples.push(...endAdds.map((x) => x.text));
  }

  let nextFormulas = baseFormulas;
  if (typeof suggestion.replaceQuickFormulas === "string" && suggestion.replaceQuickFormulas !== baseFormulas) {
    nextFormulas = suggestion.replaceQuickFormulas;
    diffs.push({
      field: "quickFormulas",
      fieldLabel: "Bảng công thức",
      type: "modified",
      before: baseFormulas.slice(0, 180),
      after: nextFormulas.slice(0, 180),
    });
  } else if (suggestion.appendQuickFormulas) {
    nextFormulas = baseFormulas
      ? `${baseFormulas}\n${suggestion.appendQuickFormulas}`
      : suggestion.appendQuickFormulas;
    diffs.push({
      field: "quickFormulas",
      fieldLabel: "Bảng công thức (bổ sung)",
      type: "added",
      before: "",
      after: suggestion.appendQuickFormulas,
    });
  }

  const nextTraps = [...baseTraps];
  for (const rep of suggestion.replaceExamTraps || []) {
    if (rep.index >= 0 && rep.index < nextTraps.length && nextTraps[rep.index] !== rep.text) {
      diffs.push({
        field: "examTraps",
        fieldLabel: `Bẫy thi #${rep.index + 1}`,
        type: "modified",
        before: nextTraps[rep.index],
        after: rep.text,
      });
      nextTraps[rep.index] = rep.text;
    }
  }
  for (const trap of suggestion.addExamTraps || []) {
    diffs.push({
      field: "examTraps",
      fieldLabel: "Bẫy thi (thêm mới)",
      type: "added",
      before: "",
      after: trap,
    });
    nextTraps.push(trap);
  }

  return {
    mode: "patch",
    changeSummary: suggestion.changeSummary || "Đã đề xuất bản vá nội dung lý thuyết.",
    nextData: {
      inheritsFrom: nextInherits,
      contextIntro: nextContextIntro,
      corePrinciples: nextPrinciples,
      quickFormulas: nextFormulas,
      examTraps: nextTraps,
    },
    diffs,
  };
}

/**
 * Tự động đối soát và sửa chữa các chuyên đề đã trả lời đúng 100% Quick Check
 * nhưng bị thiếu cờ hoàn thành trong `readTopicsMap` (do race condition cũ khi đồng bộ).
 * @param {Array|null} curriculum Giáo trình môn học.
 * @param {Object} readTopicsMap Bản đồ chuyên đề đã hoàn thành.
 * @param {Object} quickChecksMap Bản đồ lựa chọn câu hỏi kiểm tra nhanh.
 * @returns {{readTopicsMap: Object, repairedCount: number}}
 */
export function reconcileTheoryProgressFromChecks(
  curriculum,
  readTopicsMap = {},
  quickChecksMap = {}
) {
  const nextRead =
    readTopicsMap && typeof readTopicsMap === "object" && !Array.isArray(readTopicsMap)
      ? { ...readTopicsMap }
      : {};
  let repairedCount = 0;

  if (!Array.isArray(curriculum) || !quickChecksMap || typeof quickChecksMap !== "object") {
    return { readTopicsMap: nextRead, repairedCount };
  }

  for (const stage of curriculum) {
    const chapter = String(stage?.chapter || "").trim();
    for (const topicItem of stage?.topics || []) {
      const topic = String(topicItem?.topic || "").trim();
      const quickChecks = Array.isArray(topicItem?.quickChecks) ? topicItem.quickChecks : [];
      if (!chapter || !topic || quickChecks.length === 0) continue;

      const readKey = `${chapter}|||${topic}`;
      if (nextRead[readKey]) continue;

      const sel = quickChecksMap[readKey];
      if (!sel || typeof sel !== "object") continue;

      const passedAll = quickChecks.every(
        (qc, idx) => sel[idx] !== undefined && Number(sel[idx]) === Number(qc.answerIndex)
      );
      if (passedAll) {
        nextRead[readKey] = true;
        repairedCount += 1;
      }
    }
  }

  return { readTopicsMap: nextRead, repairedCount };
}
