/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Module hàm thuần xây dựng prompt, kiểm chứng JSON đầu ra và hợp nhất JSON Patch
 * cho công cụ chuẩn hóa ngân hàng câu hỏi MMT & Lý thuyết thông qua Muse2API.
 */

import { stripHtmlForPrompt } from "./aiPrompts.js";

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];
const BROKEN_HINT_PATTERN = /chứa chi tiết không chính xác\s*\(|Giá trị\/thông số\s*\(/i;

/**
 * Chuẩn hóa chuỗi để so sánh trùng lặp không phân biệt hoa thường và khoảng trắng thừa.
 * @param {string} value Chuỗi đầu vào.
 * @returns {string}
 */
function normalizeText(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Trích xuất chuỗi JSON hợp lệ từ phản hồi AI (hỗ trợ cả markdown code fence).
 * @param {string} rawText Văn bản thô từ AI.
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
 * Xuất đầy đủ nguyên văn nội dung lý thuyết của 1 chuyên đề để đính kèm trực tiếp vào prompt.
 * @param {Object|null} stage Đối tượng chương (`{ chapter, ... }`).
 * @param {Object|null} topicData Đối tượng chuyên đề (`{ topic, inheritsFrom, contextIntro, corePrinciples, quickFormulas, examTraps }`).
 * @returns {string}
 */
export function formatTopicTheoryForCurator(stage, topicData) {
  if (!topicData) return "(Chuyên đề chưa có dữ liệu lý thuyết gốc.)";
  const parts = [];
  if (stage?.chapter) parts.push(`CHƯƠNG: ${stage.chapter}`);
  if (topicData.topic) parts.push(`CHUYÊN ĐỀ: ${topicData.topic}`);
  if (topicData.inheritsFrom) {
    parts.push(`KẾ THỪA / DẪN NHẬP:\n${stripHtmlForPrompt(topicData.inheritsFrom)}`);
  }
  if (topicData.contextIntro) {
    parts.push(`MỞ ĐẦU & ĐẶT VẤN ĐỀ:\n${stripHtmlForPrompt(topicData.contextIntro)}`);
  }
  if (Array.isArray(topicData.corePrinciples) && topicData.corePrinciples.length > 0) {
    const lines = topicData.corePrinciples
      .map((p, idx) => `${idx + 1}. ${stripHtmlForPrompt(p)}`)
      .join("\n");
    parts.push(`NGUYÊN LÝ CỐT LÕI:\n${lines}`);
  }
  if (topicData.quickFormulas) {
    parts.push(`BẢNG CÔNG THỨC / GHI CHÚ NHANH:\n${stripHtmlForPrompt(topicData.quickFormulas)}`);
  }
  if (Array.isArray(topicData.examTraps) && topicData.examTraps.length > 0) {
    const traps = topicData.examTraps.map((t) => `- ${stripHtmlForPrompt(t)}`).join("\n");
    parts.push(`BẪY THI THƯỜNG GẶP:\n${traps}`);
  }
  return parts.join("\n\n").trim();
}

/**
 * Xây dựng mảng `messages` chuẩn hóa theo từng lô câu hỏi cùng chuyên đề kèm nguyên văn lý thuyết.
 * @param {Object} params `{ subject, chapter, topic, theoryText, batchQuestions }`.
 * @returns {Array<{role: string, content: string}>}
 */
export function buildBatchCurateMessages({
  subject = "Mạng Máy tính",
  chapter = "",
  topic = "",
  theoryText = "",
  batchQuestions = [],
}) {
  const systemContent = [
    `Bạn là Giảng viên & Biên tập viên học thuật cao cấp môn ${subject}.`,
    "Nhiệm vụ cho MỖI câu hỏi trong lô (giữ đúng `id`):",
    "1. SINH LẠI HINT V3 CHUẨN cho ĐỦ tất cả phương án:",
    "   - `question_highlight`: nội dung câu hỏi (giữ nguyên nghĩa & LaTeX) có thể bọc từ khóa trọng tâm bằng `<strong>...</strong>`.",
    "   - `option_hints`: mảng đúng N chuỗi giải thích bản chất (1–2 câu ngắn gọn, hỗ trợ LaTeX `$...$`). Phương án ĐÚNG giải thích trực diện vì sao đúng; phương án SAI chỉ rõ sai ở đâu hoặc bẫy nhầm lẫn nào.",
    "   - TUYỆT ĐỐI KHÔNG dùng mẫu khuôn máy móc như \"chứa chi tiết không chính xác (...)\" hoặc \"Giá trị/thông số (...)\" hoặc cắt âm tiết tiếng Việt.",
    "2. CHUẨN HÓA CÂU HỎI & ĐÁP ÁN CHỈ KHI THỰC SỰ CÓ LỖI:",
    "   - Đặt `needs_rewrite: true` nếu gặp một trong các lỗi: (a) chú thích thừa gây lộ đáp án (ví dụ đề hỏi tầng trên/dưới của Layer 3 mà phương án lại ghi chú `Layer 1, 2, 4, 5`), (b) đáp án đúng dài vượt trội / giải thích chi tiết hơn hẳn các đáp án nhiễu, (c) câu hỏi mơ hồ hoặc sai chính tả kỹ thuật.",
    "   - Nếu câu gốc đã rõ ràng và không lộ đáp án -> đặt `needs_rewrite: false` và GIỮ NGUYÊN `question`, `options`, `answerIndex`.",
    "   - Khi `needs_rewrite: true`: cân bằng độ dài 4 phương án, xóa chú thích lộ gợi ý, nhưng TUYỆT ĐỐI KHÔNG làm thay đổi bản chất đáp án đúng hoặc kết quả tính toán đúng.",
    "3. ĐỐI CHIẾU VỚI LÝ THUYẾT CHUYÊN ĐỀ ĐÍNH KÈM (nguyên văn ở cuối prompt):",
    "   - Đặt `theory_covered: true` nếu nội dung lý thuyết đính kèm đã đủ thông tin/công thức để suy ra đáp án câu này.",
    "   - Nếu thiếu chi tiết quan trọng -> đặt `theory_covered: false` và ghi ngắn gọn 1 câu ý/công thức cần bổ sung vào `theory_missing_point`.",
    "",
    "BẮT BUỘC trả về DUY NHẤT 1 đối tượng JSON hợp lệ (không giải thích ngoài JSON) theo schema:",
    `{
  "items": [
    {
      "id": "uuid-cau-hoi",
      "needs_rewrite": false,
      "rewrite_reason": "",
      "question": "nội dung câu hỏi (giữ nguyên nếu needs_rewrite=false)",
      "options": ["A", "B", "C", "D"],
      "answerIndex": 0,
      "question_highlight": "nội dung câu hỏi có <strong>từ khóa</strong>",
      "option_hints": ["giải thích A", "giải thích B", "giải thích C", "giải thích D"],
      "theory_covered": true,
      "theory_missing_point": ""
    }
  ]
}`,
  ].join("\n");

  const formattedQuestions = batchQuestions.map((q, idx) => {
    const opts = Array.isArray(q.options) ? q.options : [];
    const ansIdx = opts.findIndex((o) => o === q.answer);
    const optLines = opts
      .map((o, i) => `   ${OPTION_LABELS[i] || i + 1}. ${stripHtmlForPrompt(o)}${i === ansIdx ? "  [ĐÁP ÁN ĐÚNG]" : ""}`)
      .join("\n");
    return [
      `--- Câu #${idx + 1} (id: ${q.id}) ---`,
      `Đề bài: ${stripHtmlForPrompt(q.question)}`,
      `Phương án (${opts.length}):\n${optLines}`,
      `Đáp án đúng hiện tại: answerIndex = ${ansIdx >= 0 ? ansIdx : 0} | ${stripHtmlForPrompt(q.answer)}`,
      q.hint_text ? `Hint cũ (tham khảo, cần viết lại nếu máy móc): ${stripHtmlForPrompt(q.hint_text).slice(0, 500)}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  });

  const userContent = [
    `=== LÝ THUYẾT CHUYÊN ĐỀ ĐÍNH KÈM (${chapter} · ${topic}) ===`,
    theoryText || "(Chưa có lý thuyết gốc.)",
    "",
    `=== DANH SÁCH ${batchQuestions.length} CÂU HỎI CẦN CHUẨN HÓA ===`,
    formattedQuestions.join("\n\n"),
  ].join("\n");

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userContent },
  ];
}

/**
 * Bóc tách và kiểm chứng nghiêm ngặt kết quả JSON chuẩn hóa của 1 lô câu hỏi.
 * Bảo đảm tương thích 100% với `parseHint` (`src/lib/hintUtils.js`).
 * @param {string} rawText Phản hồi thô từ AI.
 * @param {Array<Object>} batchQuestions Danh sách câu hỏi gốc gửi lên.
 * @returns {{ results: Array<Object>, errors: Array<{id: string, reason: string}> }}
 */
export function parseAndValidateBatchCurateJson(rawText, batchQuestions = []) {
  const parsed = extractJsonObject(rawText);
  if (!parsed || !Array.isArray(parsed.items)) {
    return {
      results: [],
      errors: batchQuestions.map((q) => ({ id: q.id, reason: "Không trích xuất được JSON items hợp lệ." })),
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

  for (const orig of batchQuestions) {
    const origOpts = Array.isArray(orig.options) ? orig.options.map((o) => String(o ?? "")) : [];
    const expectedLen = origOpts.length;
    const item = byId.get(String(orig.id).trim());

    if (!item) {
      errors.push({ id: orig.id, reason: "AI trả thiếu id câu hỏi." });
      continue;
    }

    const optionHints = Array.isArray(item.option_hints)
      ? item.option_hints.map((h) => String(h ?? "").trim())
      : [];

    if (optionHints.length !== expectedLen || optionHints.some((h) => h.length < 4)) {
      errors.push({
        id: orig.id,
        reason: `option_hints không đủ ${expectedLen} giải thích hợp lệ.`,
      });
      continue;
    }

    if (optionHints.some((h) => BROKEN_HINT_PATTERN.test(h))) {
      errors.push({
        id: orig.id,
        reason: "option_hints vẫn chứa mẫu chuỗi lỗi cũ.",
      });
      continue;
    }

    const needsRewrite = Boolean(item.needs_rewrite);
    let finalQuestion = String(orig.question ?? "");
    let finalOptions = origOpts;
    let finalAnswer = String(orig.answer ?? "");
    let finalAnswerIndex = origOpts.findIndex((o) => o === orig.answer);
    if (finalAnswerIndex < 0) finalAnswerIndex = 0;

    if (needsRewrite) {
      const candidateQ = typeof item.question === "string" ? item.question.trim() : "";
      const candidateOpts = Array.isArray(item.options)
        ? item.options.map((o) => String(o ?? "").trim())
        : [];
      const candidateAnsIdx = Number(item.answerIndex);

      if (!candidateQ) {
        errors.push({ id: orig.id, reason: "needs_rewrite=true nhưng question rỗng." });
        continue;
      }
      if (candidateOpts.length !== expectedLen || candidateOpts.some((o) => o.length === 0)) {
        errors.push({ id: orig.id, reason: `needs_rewrite=true nhưng options không đủ ${expectedLen} mục.` });
        continue;
      }
      const uniqueNorm = new Set(candidateOpts.map((o) => normalizeText(o)));
      if (uniqueNorm.size !== expectedLen) {
        errors.push({ id: orig.id, reason: "options sau chuẩn hóa bị trùng nội dung." });
        continue;
      }
      if (!Number.isInteger(candidateAnsIdx) || candidateAnsIdx < 0 || candidateAnsIdx >= expectedLen) {
        errors.push({ id: orig.id, reason: "answerIndex không hợp lệ." });
        continue;
      }

      finalQuestion = candidateQ;
      finalOptions = candidateOpts;
      finalAnswerIndex = candidateAnsIdx;
      finalAnswer = candidateOpts[candidateAnsIdx];
    }

    const rawHighlight =
      typeof item.question_highlight === "string" && item.question_highlight.trim()
        ? item.question_highlight.trim()
        : finalQuestion;

    const hintObject = {
      question_highlight: needsRewrite ? rawHighlight : rawHighlight || finalQuestion,
      options: finalOptions.map((optText, idx) => ({
        text: optText,
        hint: optionHints[idx],
      })),
    };

    const theoryCovered = item.theory_covered !== false;
    const theoryMissingPoint =
      typeof item.theory_missing_point === "string" ? item.theory_missing_point.trim() : "";

    results.push({
      id: orig.id,
      chapter: orig.chapter || "",
      topic: orig.topic || "",
      needs_rewrite: needsRewrite,
      rewrite_reason: typeof item.rewrite_reason === "string" ? item.rewrite_reason.trim() : "",
      question: finalQuestion,
      options: finalOptions,
      answer: finalAnswer,
      answerIndex: finalAnswerIndex,
      hint_text: JSON.stringify(hintObject),
      theory_covered: theoryCovered,
      theory_missing_point: theoryCovered ? "" : theoryMissingPoint,
      orig_question_len: String(orig.question || "").length,
      orig_answer: String(orig.answer || ""),
    });
  }

  return { results, errors };
}

/**
 * Xây dựng prompt yêu cầu AI tổng hợp danh sách lỗ hổng lý thuyết của 1 chuyên đề
 * thành JSON Patch gọn (tương thích `parseTheorySuggestionJson`).
 * @param {Object} params `{ subject, chapter, topicData, missingPoints }`.
 * @returns {Array<{role: string, content: string}>}
 */
export function buildTheoryGapPatchMessages({
  subject = "Mạng Máy tính",
  chapter = "",
  topicData = null,
  missingPoints = [],
}) {
  const uniquePoints = [...new Set(missingPoints.map((x) => String(x || "").trim()).filter(Boolean))];
  const numberedPrinciples = (topicData?.corePrinciples || [])
    .map((p, i) => `[${i}] ${p}`)
    .join("\n");
  const numberedTraps = (topicData?.examTraps || [])
    .map((t, i) => `[${i}] ${t}`)
    .join("\n");

  const systemContent = [
    `Bạn là Biên tập viên học thuật môn ${subject}.`,
    "Nhiệm vụ: Từ danh sách ý kiến thức còn thiếu được phát hiện khi rà soát ngân hàng câu hỏi, CHỈ đề xuất phần bổ sung súc tích dạng JSON Patch (không chép lại bài cũ, không lặp ý đã có).",
    "Hỗ trợ HTML cơ bản (`<strong>`, `<code>`, `<table>`) và LaTeX (`$...$`).",
    "Bắt buộc trả về DUY NHẤT 1 JSON hợp lệ (không giải thích ngoài JSON):",
    `{
  "changeSummary": "tóm tắt ngắn gọn 1 câu",
  "inheritsFrom": null,
  "contextIntro": null,
  "addPrinciples": [{ "position": "end", "text": "nguyên lý/ý chính cần bổ sung" }],
  "replacePrinciples": [],
  "removePrincipleIndexes": [],
  "appendQuickFormulas": "dòng HTML/LaTeX công thức hoặc bảng ngắn bổ sung nếu cần, ngược lại để rỗng",
  "replaceQuickFormulas": null,
  "addExamTraps": ["bẫy thi cần lưu ý nếu có"],
  "replaceExamTraps": []
}`,
  ].join("\n");

  const userContent = [
    `Chương: ${chapter}`,
    `Chuyên đề: ${topicData?.topic || ""}`,
    `Nguyên lý hiện có:\n${numberedPrinciples || "(trống)"}`,
    `Bảng công thức hiện có (rút gọn nếu dài):\n${String(topicData?.quickFormulas || "(trống)").slice(0, 1800)}`,
    `Bẫy thi hiện có:\n${numberedTraps || "(trống)"}`,
    `Các ý còn thiếu phát hiện từ câu hỏi thực tế (${uniquePoints.length} ý):\n${uniquePoints.map((p, i) => `${i + 1}. ${p}`).join("\n")}`,
  ].join("\n\n");

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userContent },
  ];
}

/**
 * Áp dụng an toàn một JSON Patch lý thuyết lên `topicData`, bỏ qua ý trùng lặp và
 * bảo toàn nguyên vẹn `order`, `diagramKey`, `quickChecks`.
 * @param {Object} topicData Đối tượng chuyên đề gốc.
 * @param {Object|null} patch Đối tượng trả về từ `parseTheorySuggestionJson`.
 * @returns {{ updatedTopic: Object, addedPrinciples: number, addedTraps: number, appendedFormulas: boolean }}
 */
export function applyTheoryPatchToTopic(topicData, patch) {
  if (!topicData || !patch) {
    return {
      updatedTopic: topicData,
      addedPrinciples: 0,
      addedTraps: 0,
      appendedFormulas: false,
    };
  }

  const nextPrinciples = Array.isArray(topicData.corePrinciples)
    ? [...topicData.corePrinciples]
    : [];
  const existingPrincipleKeys = new Set(nextPrinciples.map((p) => normalizeText(stripHtmlForPrompt(p))));

  let addedPrinciples = 0;
  if (Array.isArray(patch.addPrinciples)) {
    for (const entry of patch.addPrinciples) {
      const text = typeof entry === "string" ? entry.trim() : String(entry?.text || "").trim();
      const pos = typeof entry === "object" && entry?.position === "start" ? "start" : "end";
      const key = normalizeText(stripHtmlForPrompt(text));
      if (!text || existingPrincipleKeys.has(key)) continue;
      existingPrincipleKeys.add(key);
      if (pos === "start") {
        nextPrinciples.unshift(text);
      } else {
        nextPrinciples.push(text);
      }
      addedPrinciples += 1;
    }
  }

  const nextTraps = Array.isArray(topicData.examTraps) ? [...topicData.examTraps] : [];
  const existingTrapKeys = new Set(nextTraps.map((t) => normalizeText(stripHtmlForPrompt(t))));
  let addedTraps = 0;
  if (Array.isArray(patch.addExamTraps)) {
    for (const trap of patch.addExamTraps) {
      const text = String(trap || "").trim();
      const key = normalizeText(stripHtmlForPrompt(text));
      if (!text || existingTrapKeys.has(key)) continue;
      existingTrapKeys.add(key);
      nextTraps.push(text);
      addedTraps += 1;
    }
  }

  let nextFormulas = String(topicData.quickFormulas || "");
  let appendedFormulas = false;
  if (typeof patch.appendQuickFormulas === "string" && patch.appendQuickFormulas.trim()) {
    const snippet = patch.appendQuickFormulas.trim();
    const normExisting = normalizeText(stripHtmlForPrompt(nextFormulas));
    const normSnippet = normalizeText(stripHtmlForPrompt(snippet));
    if (normSnippet && !normExisting.includes(normSnippet)) {
      nextFormulas = nextFormulas ? `${nextFormulas}${snippet}` : snippet;
      appendedFormulas = true;
    }
  }

  return {
    updatedTopic: {
      ...topicData,
      corePrinciples: nextPrinciples,
      quickFormulas: nextFormulas,
      examTraps: nextTraps,
    },
    addedPrinciples,
    addedTraps,
    appendedFormulas,
  };
}
