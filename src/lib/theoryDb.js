/**
 * Module thuần JavaScript phục vụ mô hình Lý thuyết chuẩn hóa trên Turso DB (Phương án 3).
 * Chịu trách nhiệm tạo khóa ổn định, sinh mã neo bất biến cho block mới,
 * lắp ráp dữ liệu bảng quan hệ về cấu trúc `curriculum` tương thích ngược với giao diện cũ,
 * và hỗ trợ đổi thứ tự / kiểm tra an toàn trước khi xóa cứng.
 */

const KIND_PREFIX = {
  principle: "p",
  formula: "f",
  trap: "t",
};

/**
 * Chuẩn hóa chuỗi slug an toàn từ tên môn học.
 * @param {string} subject Tên môn học.
 * @returns {string} Slug viết thường không dấu.
 */
export function makeSubjectSlug(subject) {
  const norm = String(subject || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();
  if (norm.includes("mang may tinh")) return "mmt";
  return norm.replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "subject";
}

/**
 * Tạo ID ổn định cho chương khi seed dữ liệu gốc lên DB.
 * @param {string} subjectSlug Slug môn học (vd: 'mmt').
 * @param {string} chapterSlug Slug chương (vd: 'ch1').
 * @returns {string}
 */
export function makeSeedChapterId(subjectSlug, chapterSlug) {
  return `${String(subjectSlug || "mmt").trim().toLowerCase()}_${String(chapterSlug || "ch").trim().toLowerCase()}`;
}

/**
 * Tạo ID ổn định cho chuyên đề khi seed dữ liệu gốc lên DB.
 * @param {string} chapterId ID chương.
 * @param {number} order Số thứ tự chuyên đề trong chương.
 * @returns {string}
 */
export function makeSeedTopicId(chapterId, order) {
  const padded = String(Math.max(1, Number(order) || 1)).padStart(2, "0");
  return `${chapterId}_t${padded}`;
}

/**
 * Tạo ID ổn định cho block lý thuyết khi seed dữ liệu gốc lên DB.
 * @param {string} topicId ID chuyên đề.
 * @param {string} anchorCode Mã neo (vd: 'p1', 'f1', 't2').
 * @returns {string}
 */
export function makeSeedBlockId(topicId, anchorCode) {
  return `${topicId}__${String(anchorCode || "").trim().toLowerCase()}`;
}

/**
 * Sinh mã neo bất biến duy nhất cho block mới thêm (không tái sử dụng hoặc đánh số lại mã cũ).
 * @param {'principle'|'formula'|'trap'} kind Loại block.
 * @param {Set<string>|Array<string>} existingCodes Tập mã neo đã tồn tại trong chuyên đề.
 * @returns {string} Mã neo dạng `p_<6char>`, `f_<6char>`, hoặc `t_<6char>`.
 */
export function generateBlockAnchorCode(kind, existingCodes = []) {
  const prefix = KIND_PREFIX[kind] || "p";
  const used = new Set(
    (Array.isArray(existingCodes) ? existingCodes : [...existingCodes]).map((c) =>
      String(c || "").trim().toLowerCase()
    )
  );
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";

  for (let attempt = 0; attempt < 100; attempt += 1) {
    let suffix = "";
    for (let i = 0; i < 6; i += 1) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const candidate = `${prefix}_${suffix}`;
    if (!used.has(candidate)) return candidate;
  }

  // Dự phòng theo timestamp nếu ngẫu nhiên bị trùng liên tiếp
  return `${prefix}_${Date.now().toString(36).slice(-6)}`;
}

/**
 * Parse mảng JSON an toàn, trả về mảng rỗng nếu dữ liệu lỗi.
 * @param {string|Array|null|undefined} raw Chuỗi JSON hoặc mảng có sẵn.
 * @returns {Array}
 */
export function parseJsonArraySafe(raw) {
  if (Array.isArray(raw)) return raw;
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Chuyển đổi 1 dòng `theory_blocks` thô từ DB sang object metadata chuẩn.
 * @param {Object} row Dòng SQL.
 * @param {Map<string, number>|Object|null} linkCountsMap Số lượng câu hỏi liên kết theo `block_id`.
 * @returns {Object}
 */
function normalizeBlockRow(row, linkCountsMap = null) {
  const id = String(row?.id || "").trim();
  let linkedCount = 0;
  if (linkCountsMap instanceof Map) {
    linkedCount = Number(linkCountsMap.get(id) || 0);
  } else if (linkCountsMap && typeof linkCountsMap === "object") {
    linkedCount = Number(linkCountsMap[id] || 0);
  }
  return {
    id,
    topicId: String(row?.topic_id ?? row?.topicId ?? "").trim(),
    kind: String(row?.kind || "principle").trim(),
    anchorCode: String(row?.anchor_code ?? row?.anchorCode ?? "").trim().toLowerCase(),
    sortOrder: Number(row?.sort_order ?? row?.sortOrder ?? 0),
    content: String(row?.content ?? "").trim(),
    isArchived: Boolean(Number(row?.is_archived ?? row?.isArchived ?? 0)),
    updatedBy: String(row?.updated_by ?? row?.updatedBy ?? "").trim(),
    updatedAt: String(row?.updated_at ?? row?.updatedAt ?? "").trim(),
    linkedCount,
  };
}

/**
 * Lắp ráp danh sách `theory_chapters`, `theory_topics`, `theory_blocks` từ DB
 * về cấu trúc mảng `curriculum` tương thích 100% với `MMT_CURRICULUM` cũ.
 *
 * @param {Array<Object>} chapterRows Các dòng từ `theory_chapters`.
 * @param {Array<Object>} topicRows Các dòng từ `theory_topics`.
 * @param {Array<Object>} blockRows Các dòng từ `theory_blocks`.
 * @param {{ includeArchived?: boolean, linkCountsMap?: Map<string, number>|Object|null }} options
 * @returns {Array<Object>}
 */
export function assembleCurriculumFromDbRows(
  chapterRows = [],
  topicRows = [],
  blockRows = [],
  options = {}
) {
  const includeArchived = Boolean(options?.includeArchived);
  const linkCountsMap = options?.linkCountsMap || null;

  if (!Array.isArray(chapterRows) || chapterRows.length === 0) {
    return [];
  }

  // Gom nhóm blocks theo topic_id
  const blocksByTopic = new Map();
  for (const rawBlock of blockRows || []) {
    const blk = normalizeBlockRow(rawBlock, linkCountsMap);
    if (!blk.id || !blk.topicId) continue;
    if (!includeArchived && blk.isArchived) continue;
    if (!blocksByTopic.has(blk.topicId)) {
      blocksByTopic.set(blk.topicId, []);
    }
    blocksByTopic.get(blk.topicId).push(blk);
  }

  // Sắp xếp blocks trong từng chuyên đề theo (sortOrder, id)
  for (const list of blocksByTopic.values()) {
    list.sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  }

  // Gom nhóm topics theo chapter_id
  const topicsByChapter = new Map();
  for (const rawTopic of topicRows || []) {
    const topicId = String(rawTopic?.id || "").trim();
    const chapterId = String(rawTopic?.chapter_id ?? rawTopic?.chapterId ?? "").trim();
    const isArchived = Boolean(Number(rawTopic?.is_archived ?? rawTopic?.isArchived ?? 0));
    if (!topicId || !chapterId) continue;
    if (!includeArchived && isArchived) continue;

    const allTopicBlocks = blocksByTopic.get(topicId) || [];
    const principleBlocks = allTopicBlocks.filter((b) => b.kind === "principle");
    const formulaBlocks = allTopicBlocks.filter((b) => b.kind === "formula");
    const trapBlocks = allTopicBlocks.filter((b) => b.kind === "trap");

    // Khi dựng mảng chuỗi tương thích UI học lý thuyết cũ, chỉ đưa block chưa lưu trữ
    const activePrinciples = principleBlocks.filter((b) => !b.isArchived);
    const activeFormulas = formulaBlocks.filter((b) => !b.isArchived);
    const activeTraps = trapBlocks.filter((b) => !b.isArchived);

    const linkedCountTotal = allTopicBlocks.reduce((acc, b) => acc + (b.linkedCount || 0), 0);

    const assembledTopic = {
      id: topicId,
      chapterId,
      order: Number(rawTopic?.topic_order ?? rawTopic?.topicOrder ?? 1),
      topic: String(rawTopic?.topic || "").trim(),
      diagramKey: String(rawTopic?.diagram_key ?? rawTopic?.diagramKey ?? "").trim(),
      inheritsFrom: String(rawTopic?.inherits_from ?? rawTopic?.inheritsFrom ?? "").trim(),
      contextIntro: String(rawTopic?.context_intro ?? rawTopic?.contextIntro ?? "").trim(),
      quickChecks: parseJsonArraySafe(rawTopic?.quick_checks_json ?? rawTopic?.quickChecks),
      images: parseJsonArraySafe(rawTopic?.images_json ?? rawTopic?.images),
      isArchived,
      updatedBy: String(rawTopic?.updated_by ?? rawTopic?.updatedBy ?? "").trim(),
      updatedAt: String(rawTopic?.updated_at ?? rawTopic?.updatedAt ?? "").trim(),
      // Dữ liệu tương thích ngược cho toàn bộ giao diện hiện tại
      corePrinciples: activePrinciples.map((b) => b.content),
      quickFormulas: activeFormulas.map((b) => b.content).join("\n"),
      examTraps: activeTraps.map((b) => b.content),
      // Dữ liệu metadata bất biến phục vụ Stable Block IDs và /admin/theory
      principleBlocks,
      formulaBlocks,
      trapBlocks,
      blocks: allTopicBlocks,
      linkedCountTotal,
      _source: "db",
    };

    if (!topicsByChapter.has(chapterId)) {
      topicsByChapter.set(chapterId, []);
    }
    topicsByChapter.get(chapterId).push(assembledTopic);
  }

  const sortedChapters = [...chapterRows].sort((a, b) => {
    const orderDiff = Number(a?.sort_order ?? a?.stage ?? 0) - Number(b?.sort_order ?? b?.stage ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return Number(a?.stage || 0) - Number(b?.stage || 0);
  });

  return sortedChapters.map((ch) => {
    const chapterId = String(ch?.id || "").trim();
    const topics = (topicsByChapter.get(chapterId) || []).sort(
      (a, b) => a.order - b.order || a.topic.localeCompare(b.topic, "vi")
    );
    return {
      id: chapterId,
      chapterId,
      subject: String(ch?.subject || "").trim(),
      stage: Number(ch?.stage || 1),
      slug: String(ch?.slug || "").trim(),
      shortTitle: String(ch?.short_title ?? ch?.shortTitle ?? "").trim(),
      chapter: String(ch?.chapter || "").trim(),
      inheritsFromStages: parseJsonArraySafe(ch?.inherits_from_stages ?? ch?.inheritsFromStages),
      inheritanceSummary: String(ch?.inheritance_summary ?? ch?.inheritanceSummary ?? "").trim(),
      chapterSummary: String(ch?.chapter_summary ?? ch?.chapterSummary ?? "").trim(),
      masterFormulaSheet: String(ch?.master_formula_sheet ?? ch?.masterFormulaSheet ?? "").trim(),
      topicOrder: topics.map((t) => t.topic),
      topics,
      _source: "db",
    };
  });
}

/**
 * Tính danh sách thứ tự block mới khi Admin di chuyển 1 block lên hoặc xuống.
 * Không làm thay đổi `id` hay `anchorCode` của bất kỳ block nào.
 *
 * @param {Array<{id: string}>} blocks Danh sách block cùng `(topicId, kind)` đã sắp theo `sortOrder`.
 * @param {string} blockId ID block cần di chuyển.
 * @param {'up'|'down'} direction Hướng di chuyển.
 * @returns {Array<{id: string, sortOrder: number}>|null} Trả về `null` nếu không thể di chuyển thêm.
 */
export function computeReorderedBlocks(blocks = [], blockId = "", direction = "up") {
  if (!Array.isArray(blocks) || blocks.length < 2) return null;
  const idx = blocks.findIndex((b) => String(b?.id || "") === String(blockId || ""));
  if (idx === -1) return null;

  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= blocks.length) return null;

  const copy = [...blocks];
  const [moved] = copy.splice(idx, 1);
  copy.splice(targetIdx, 0, moved);

  return copy.map((blk, i) => ({
    id: String(blk.id),
    sortOrder: i,
  }));
}

/**
 * Kiểm tra xem có được phép xóa cứng block lý thuyết hay không.
 * Chặn xóa cứng khi còn ít nhất 1 câu hỏi đang liên kết tới block đó.
 * @param {number} linkedCount Số lượng câu hỏi đang tham chiếu `block_id`.
 * @returns {boolean}
 */
export function canHardDeleteBlock(linkedCount = 0) {
  return Number(linkedCount || 0) <= 0;
}
