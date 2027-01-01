/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Module thuần quản lý mã neo ổn định (Anchor IDs) cho từng đoạn/mục Lý thuyết
 * (`p1..pN` cho nguyên lý cốt lõi, `f1` cho bảng công thức, `t1..tM` cho bẫy thi),
 * tra cứu liên kết câu hỏi <-> lý thuyết và xây dựng prompt/validator cho tool Muse2API.
 */

import { stripHtmlForPrompt } from "./aiPrompts.js";
import { selectBestPrinciple } from "./principleMatcher.js";
import { getTopicTheory } from "../data/mmt-curriculum/index.js";

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];

/**
 * Chuẩn hóa chuỗi để so khớp văn bản không phân biệt hoa thường và khoảng trắng thừa.
 * @param {string} val
 * @returns {string}
 */
function normPlain(val) {
  return stripHtmlForPrompt(val).replace(/\s+/g, " ").trim().toLowerCase();
}

/**
 * Trích xuất JSON object từ phản hồi AI (hỗ trợ cả markdown code fence).
 * @param {string} rawText
 * @returns {Object|null}
 */
function extractJsonObject(rawText) {
  if (!rawText) return null;
  let text = String(rawText).trim();
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    text = fenceMatch[1].trim();
  }
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return null;
  try {
    const parsed = JSON.parse(text.slice(firstBrace, lastBrace + 1));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Tách một chuyên đề lý thuyết thành danh sách các đoạn được đánh mã neo ổn định.
 * @param {Object|null} topicData Đối tượng chuyên đề từ MMT_CURRICULUM.
 * @returns {Array<{anchor: string, kind: "principle"|"formula"|"trap", badge: string, label: string, content: string}>}
 */
export function extractTopicAnchors(topicData) {
  if (!topicData) return [];
  const anchors = [];

  // Ưu tiên danh sách block chuẩn hóa từ Turso DB để giữ nguyên anchorCode & blockId bất biến
  if (
    Array.isArray(topicData.principleBlocks) ||
    Array.isArray(topicData.formulaBlocks) ||
    Array.isArray(topicData.trapBlocks)
  ) {
    const pBlocks = (topicData.principleBlocks || []).filter((b) => !b.isArchived && String(b.content || "").trim());
    pBlocks.forEach((b, idx) => {
      const n = idx + 1;
      anchors.push({
        blockId: String(b.id || ""),
        anchor: String(b.anchorCode || `p${n}`).trim().toLowerCase(),
        kind: "principle",
        badge: `P${n}`,
        label: `Nguyên lý ${n}`,
        content: String(b.content || "").trim(),
      });
    });

    const fBlocks = (topicData.formulaBlocks || []).filter((b) => !b.isArchived && String(b.content || "").trim());
    fBlocks.forEach((b, idx) => {
      const n = idx + 1;
      anchors.push({
        blockId: String(b.id || ""),
        anchor: String(b.anchorCode || (n === 1 ? "f1" : `f${n}`)).trim().toLowerCase(),
        kind: "formula",
        badge: fBlocks.length === 1 ? "F" : `F${n}`,
        label: fBlocks.length === 1 ? "Bảng công thức & quy tắc nhanh" : `Công thức & quy tắc ${n}`,
        content: String(b.content || "").trim(),
      });
    });

    const tBlocks = (topicData.trapBlocks || []).filter((b) => !b.isArchived && String(b.content || "").trim());
    tBlocks.forEach((b, idx) => {
      const n = idx + 1;
      anchors.push({
        blockId: String(b.id || ""),
        anchor: String(b.anchorCode || `t${n}`).trim().toLowerCase(),
        kind: "trap",
        badge: `T${n}`,
        label: `Bẫy thi ${n}`,
        content: String(b.content || "").trim(),
      });
    });

    return anchors;
  }

  if (Array.isArray(topicData.corePrinciples)) {
    topicData.corePrinciples.forEach((item, idx) => {
      const content = String(item ?? "").trim();
      if (!content) return;
      const n = idx + 1;
      anchors.push({
        blockId: "",
        anchor: `p${n}`,
        kind: "principle",
        badge: `P${n}`,
        label: `Nguyên lý ${n}`,
        content,
      });
    });
  }

  if (typeof topicData.quickFormulas === "string" && topicData.quickFormulas.trim()) {
    anchors.push({
      blockId: "",
      anchor: "f1",
      kind: "formula",
      badge: "F",
      label: "Bảng công thức & quy tắc nhanh",
      content: topicData.quickFormulas.trim(),
    });
  }

  if (Array.isArray(topicData.examTraps)) {
    topicData.examTraps.forEach((item, idx) => {
      const content = String(item ?? "").trim();
      if (!content) return;
      const n = idx + 1;
      anchors.push({
        blockId: "",
        anchor: `t${n}`,
        kind: "trap",
        badge: `T${n}`,
        label: `Bẫy thi ${n}`,
        content,
      });
    });
  }

  return anchors;
}

/**
 * Parse an toàn trường `theory_refs` từ câu hỏi (hỗ trợ cả Array lẫn JSON string).
 * @param {Array|string|null|undefined} rawRefs
 * @returns {Array<{chapter: string, topic: string, anchor: string, quote: string}>}
 */
export function parseTheoryRefs(rawRefs) {
  if (!rawRefs) return [];
  let list = rawRefs;
  if (typeof rawRefs === "string") {
    try {
      list = JSON.parse(rawRefs);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  return list
    .filter(
      (item) =>
        item &&
        typeof item === "object" &&
        ((typeof item.anchor === "string" && item.anchor.trim()) ||
          (typeof item.blockId === "string" && item.blockId.trim()) ||
          (typeof item.block_id === "string" && item.block_id.trim()))
    )
    .map((item) => ({
      blockId: String(item.blockId || item.block_id || "").trim(),
      chapter: String(item.chapter || "").trim(),
      topic: String(item.topic || "").trim(),
      anchor: String(item.anchor || "").trim().toLowerCase(),
      quote: String(item.quote || "").trim(),
    }));
}

/**
 * Xây dựng bản đồ tra cứu nhanh `blockId -> { stage, topicData, anchorItem }` trên toàn giáo trình.
 * @param {Array} curriculum Giáo trình chuẩn hóa từ DB hoặc tĩnh.
 * @returns {Map<string, {stage: Object, topicData: Object, anchorItem: Object}>}
 */
function buildBlockIdIndex(curriculum) {
  const index = new Map();
  for (const stage of curriculum || []) {
    for (const topicData of stage?.topics || []) {
      const anchors = extractTopicAnchors(topicData);
      for (const anchorItem of anchors) {
        if (anchorItem.blockId) {
          index.set(anchorItem.blockId, { stage, topicData, anchorItem });
        }
      }
    }
  }
  return index;
}

/**
 * Phân giải các liên kết lý thuyết của 1 câu hỏi thành danh sách đoạn có đầy đủ nội dung.
 * Ưu tiên khớp chính xác theo `blockId` bất biến (miễn nhiễm với đổi tên chuyên đề / chèn / đảo vị trí),
 * sau đó fallback khớp `(chapter, topic, anchor)`, cuối cùng là `selectBestPrinciple`.
 * @param {Object|null} question Câu hỏi hiện tại.
 * @param {Array|null} curriculum Danh sách chương lý thuyết (ví dụ MMT_CURRICULUM hoặc từ Turso DB).
 * @returns {Array<{blockId?: string, anchor: string, badge: string, kind: string, label: string, chapter: string, topic: string, quote: string, fullContent: string}>}
 */
export function resolveQuestionTheoryRefs(question, curriculum) {
  if (!question || !Array.isArray(curriculum) || curriculum.length === 0) return [];

  const parsedRefs = parseTheoryRefs(question.theory_refs);
  const resolved = [];
  const seenKeys = new Set();
  const hasAnyBlockId = parsedRefs.some((r) => Boolean(r.blockId));
  const blockIndex = hasAnyBlockId ? buildBlockIdIndex(curriculum) : null;

  for (const ref of parsedRefs) {
    let stage = null;
    let topicData = null;
    let matched = null;

    if (ref.blockId && blockIndex && blockIndex.has(ref.blockId)) {
      const hit = blockIndex.get(ref.blockId);
      stage = hit.stage;
      topicData = hit.topicData;
      matched = hit.anchorItem;
    } else {
      const entry = getTopicTheory(
        curriculum,
        ref.chapter || question.chapter || "",
        ref.topic || question.topic || ""
      );
      if (entry?.topicData) {
        stage = entry.stage;
        topicData = entry.topicData;
        const anchors = extractTopicAnchors(entry.topicData);
        matched = anchors.find((a) => a.anchor === ref.anchor) || null;
      }
    }

    if (!stage || !topicData || !matched) continue;

    const dedupeKey = matched.blockId
      ? `blk|||${matched.blockId}`
      : `${stage.chapter}|||${topicData.topic}|||${matched.anchor}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    resolved.push({
      blockId: matched.blockId || "",
      anchor: matched.anchor,
      badge: matched.badge,
      kind: matched.kind,
      label: matched.label,
      chapter: stage.chapter,
      topic: topicData.topic,
      quote: ref.quote,
      fullContent: matched.content,
    });
  }

  if (resolved.length > 0) return resolved;

  // Fallback tự động khớp từ khóa khi câu hỏi chưa có liên kết theory_refs
  const fallbackEntry = getTopicTheory(curriculum, question.chapter || "", question.topic || "");
  if (!fallbackEntry?.topicData) return [];

  const anchors = extractTopicAnchors(fallbackEntry.topicData);
  const principleList = Array.isArray(fallbackEntry.topicData.corePrinciples)
    ? fallbackEntry.topicData.corePrinciples
    : [];
  const bestPlain = selectBestPrinciple({
    question: question.question || "",
    answer: question.options?.find?.(option=>option.id===question.correct_option_id)?.text ?? question.answer ?? "",
    directHint: typeof question.hint_text === "string" ? question.hint_text : "",
    corePrinciples: principleList,
  });

  if (bestPlain) {
    const bestNorm = normPlain(bestPlain);
    const matchedIdx = principleList.findIndex((p) => normPlain(p) === bestNorm);
    if (matchedIdx >= 0) {
      const target = anchors.find((a) => a.anchor === `p${matchedIdx + 1}`);
      if (target) {
        return [
          {
            anchor: target.anchor,
            badge: target.badge,
            kind: target.kind,
            label: target.label,
            chapter: fallbackEntry.stage.chapter,
            topic: fallbackEntry.topicData.topic,
            quote: "",
            fullContent: target.content,
          },
        ];
      }
    }
  }

  // Fallback cuối: trả đoạn nguyên lý đầu tiên nếu chuyên đề có dữ liệu
  const firstAnchor = anchors[0];
  if (!firstAnchor) return [];
  return [
    {
      anchor: firstAnchor.anchor,
      badge: firstAnchor.badge,
      kind: firstAnchor.kind,
      label: firstAnchor.label,
      chapter: fallbackEntry.stage.chapter,
      topic: fallbackEntry.topicData.topic,
      quote: "",
      fullContent: firstAnchor.content,
    },
  ];
}

/**
 * Xây dựng mảng `messages` yêu cầu Muse2API gắn mã neo lý thuyết cho 1 lô câu hỏi cùng chuyên đề.
 * @param {Object} params `{ subject, chapter, topic, anchors, batchQuestions }`.
 * @returns {Array<{role: string, content: string}>}
 */
export function buildTheoryLinkBatchMessages({
  subject = "Mạng Máy tính",
  chapter = "",
  topic = "",
  anchors = [],
  batchQuestions = [],
}) {
  const systemContent = [
    `Bạn là Giảng viên môn ${subject}.`,
    "Nhiệm vụ: Với MỖI câu hỏi trong lô, hãy chọn 1 đến 2 MÃ NEO LÝ THUYẾT chính xác nhất mà người học cần dùng để giải được câu hỏi đó (ưu tiên mã `p#` cho nguyên lý, `f1` cho công thức/bảng, `t#` cho bẫy thi).",
    "- Chỉ được phép chọn các mã neo CÓ TRONG danh sách bên dưới.",
    "- `quote`: viết 1 câu ngắn gọn (≤ 180 ký tự) tóm tắt đúng ý kiến thức cốt lõi trích từ đoạn đó để hiển thị nhanh cho người học sau khi trả lời.",
    "BẮT BUỘC trả về DUY NHẤT 1 đối tượng JSON hợp lệ (không giải thích ngoài JSON):",
    `{
  "items": [
    {
      "id": "uuid-cau-hoi",
      "anchors": ["p2"],
      "quote": "Tóm tắt ngắn gọn 1 câu ý lý thuyết trực tiếp giải câu này."
    }
  ]
}`,
  ].join("\n");

  const anchorBlock = anchors
    .map((a) => `[${a.anchor}] (${a.label}): ${stripHtmlForPrompt(a.content)}`)
    .join("\n\n");

  const questionBlock = batchQuestions
    .map((q, idx) => {
      const opts = Array.isArray(q.options) ? q.options : [];
      const optStr = opts
        .map((o, i) => `   ${OPTION_LABELS[i] || i + 1}. ${stripHtmlForPrompt(typeof o === "object" ? o.text : o)}${(typeof o === "object" ? o.id === q.correct_option_id : o === q.answer) ? " [ĐÚNG]" : ""}`)
        .join("\n");
      return `--- Câu #${idx + 1} (id: ${q.id}) ---\nĐề: ${stripHtmlForPrompt(q.question)}\n${optStr}`;
    })
    .join("\n\n");

  const userContent = [
    `=== CÁC ĐOẠN LÝ THUYẾT ĐÃ ĐÁNH MÃ (${chapter} · ${topic}) ===`,
    anchorBlock || "(Trống)",
    "",
    `=== ${batchQuestions.length} CÂU HỎI CẦN LIÊN KẾT ===`,
    questionBlock,
  ].join("\n");

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userContent },
  ];
}

/**
 * Kiểm chứng và lọc kết quả JSON liên kết lý thuyết trả về từ Muse2API.
 * @param {string} rawText Văn bản thô AI trả về.
 * @param {Array<Object>} batchQuestions Danh sách câu hỏi gốc.
 * @param {Set<string>} validAnchorSet Tập hợp mã neo hợp lệ của chuyên đề (vd: Set(["p1", "p2", "f1", "t1"])).
 * @param {string} chapter Tên chương chuẩn.
 * @param {string} topic Tên chuyên đề chuẩn.
 * @returns {{ results: Array<{id: string, refs: Array<Object>}>, errors: Array<{id: string, reason: string}> }}
 */
export function parseAndValidateTheoryLinkJson(
  rawText,
  batchQuestions = [],
  validAnchorSet = new Set(),
  chapter = "",
  topic = ""
) {
  const parsed = extractJsonObject(rawText);
  if (!parsed || !Array.isArray(parsed.items)) {
    return {
      results: [],
      errors: batchQuestions.map((q) => ({ id: q.id, reason: "Không parse được JSON items." })),
    };
  }

  const byId = new Map();
  for (const item of parsed.items) {
    if (item && typeof item === "object" && item.id) {
      byId.set(String(item.id).trim(), item);
    }
  }

  const results = [];
  const errors = [];

  for (const q of batchQuestions) {
    const item = byId.get(String(q.id).trim());
    if (!item) {
      errors.push({ id: q.id, reason: "AI trả thiếu id câu hỏi." });
      continue;
    }

    const rawAnchors = Array.isArray(item.anchors) ? item.anchors : [];
    const cleanedAnchors = [
      ...new Set(
        rawAnchors
          .map((a) => String(a ?? "").trim().toLowerCase().replace(/^\[|\]$/g, ""))
          .filter((a) => validAnchorSet.has(a))
      ),
    ].slice(0, 2);

    if (cleanedAnchors.length === 0) {
      errors.push({ id: q.id, reason: "Không có mã neo hợp lệ nào trong danh sách cho phép." });
      continue;
    }

    const quote = String(item.quote || "").replace(/\s+/g, " ").trim().slice(0, 240);
    const refs = cleanedAnchors.map((anchor) => ({
      chapter: chapter || String(q.chapter || ""),
      topic: topic || String(q.topic || ""),
      anchor,
      quote,
    }));

    results.push({ id: q.id, refs });
  }

  return { results, errors };
}
