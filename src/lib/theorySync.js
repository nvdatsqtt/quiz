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
      const nextFormulas =
        typeof (ov.quick_formulas ?? ov.quickFormulas) === "string"
          ? ov.quick_formulas ?? ov.quickFormulas
          : topicItem.quickFormulas;

      return {
        ...topicItem,
        inheritsFrom: nextInherits,
        corePrinciples: parsedPrinciples !== null ? parsedPrinciples : topicItem.corePrinciples,
        quickFormulas: nextFormulas,
        examTraps: parsedTraps !== null ? parsedTraps : topicItem.examTraps,
        _isCustomized: true,
        _updatedBy: ov.updated_by ?? ov.updatedBy ?? "",
        _updatedAt: ov.updated_at ?? ov.updatedAt ?? "",
        _original: {
          inheritsFrom: topicItem.inheritsFrom || "",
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
