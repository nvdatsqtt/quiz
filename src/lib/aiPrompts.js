/**
 * Module xây dựng ngữ cảnh và prompt tiếng Việt cho AI Gia sư và Phân tích năng lực.
 * Tách riêng thuần JavaScript để dễ kiểm thử (đặc biệt ràng buộc không lộ đáp án khi chưa trả lời).
 */

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];
export const MAX_HISTORY_MESSAGES = 20;
const MAX_SINGLE_HISTORY_LENGTH = 2000;
const MAX_THEORY_LENGTH = 1200;
const MAX_REPORT_LENGTH = 12000;

const ANONYMOUS_USERNAMES = new Set(["", "anon", "anonymous", "guest"]);

/**
 * Sinh đoạn ngữ cảnh định danh học viên để Muse AI phân loại & cô lập bộ nhớ lâu dài
 * theo từng tài khoản, không trộn lẫn điểm yếu/phong cách học giữa các học viên.
 * @param {Object} params `{ username, fullName }`.
 * @returns {string}
 */
export function buildUserMemoryContextBlock({ username = "", fullName = "" } = {}) {
  const cleanUser = String(username || "").trim();
  const cleanFull = String(fullName || "").trim().slice(0, 80);
  if (ANONYMOUS_USERNAMES.has(cleanUser.toLowerCase())) {
    return "ĐỊNH DANH HỌC VIÊN: Phiên khách (chưa đăng nhập). Không lưu hay gán bộ nhớ cá nhân lâu dài.";
  }
  const slug = cleanUser
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);
  const label = cleanFull ? `${cleanFull} (@${cleanUser})` : cleanUser;
  return [
    `ĐỊNH DANH HỌC VIÊN (bộ nhớ cô lập): ${label} | user_id: quiz:${slug}.`,
    `QUY TẮC BỘ NHỚ DÀI HẠN: Mọi ghi chú lưu về điểm mạnh, lỗi sai lặp lại hoặc phong cách học của học viên này BẮT BUỘC gắn tiền tố [quiz:${slug}] ở đầu ghi chú.`,
    `Khi trả lời, CHỈ tham chiếu các ghi chú có tiền tố [quiz:${slug}]; tuyệt đối KHÔNG trộn lẫn hay nhắc lại thông tin/lỗi sai của học viên khác hoặc phiên khách.`,
  ].join("\n");
}

/**
 * Loại bỏ các thẻ HTML nhưng giữ nguyên nội dung chữ và công thức LaTeX ($...$, $$...$$).
 * @param {string} raw Chuỗi HTML hoặc văn bản thô.
 * @returns {string} Văn bản sạch gọn để đưa vào prompt.
 */
export function stripHtmlForPrompt(raw) {
  if (!raw) return "";
  return String(raw)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Rút gọn dữ liệu một chuyên đề lý thuyết (từ `getTopicTheory`) thành đoạn ngữ cảnh súc tích.
 * @param {Object|null} theoryEntry Đối tượng `{ stage, topicData }` trả về bởi `getTopicTheory`.
 * @returns {string} Chuỗi tóm tắt tối đa 1.200 ký tự.
 */
export function summarizeTheoryForPrompt(theoryEntry) {
  const topicData = theoryEntry?.topicData;
  if (!topicData) return "";

  const parts = [];
  if (topicData.topic || topicData.title) {
    parts.push(`Chuyên đề: ${topicData.topic || topicData.title}`);
  }
  if (topicData.summary) {
    parts.push(`Tóm tắt: ${stripHtmlForPrompt(topicData.summary)}`);
  }
  if (Array.isArray(topicData.keyPoints) && topicData.keyPoints.length > 0) {
    const points = topicData.keyPoints
      .slice(0, 5)
      .map((p) => `- ${stripHtmlForPrompt(p)}`)
      .join("\n");
    parts.push(`Ý chính:\n${points}`);
  }
  if (Array.isArray(topicData.formulas) && topicData.formulas.length > 0) {
    const formulas = topicData.formulas
      .slice(0, 4)
      .map((f) =>
        typeof f === "string"
          ? `- ${stripHtmlForPrompt(f)}`
          : `- ${f.label || f.name || "Công thức"}: ${f.expr || f.formula || ""}`
      )
      .join("\n");
    parts.push(`Công thức:\n${formulas}`);
  }
  if (topicData.examTrap) {
    parts.push(`Bẫy thi thường gặp: ${stripHtmlForPrompt(topicData.examTrap)}`);
  }

  return parts.join("\n").slice(0, MAX_THEORY_LENGTH).trim();
}

/**
 * Xây dựng mảng `messages` gửi cho AI Gia sư tại từng câu hỏi.
 * Khi `!isAnswered` (chế độ Gợi mở Socratic), tuyệt đối KHÔNG đưa `correctAnswer` vào prompt.
 * @param {Object} params Ngữ cảnh câu hỏi và hội thoại.
 * @returns {Array<{role: string, content: string}>}
 */
export function buildTutorMessages({
  subject = "",
  username = "",
  fullName = "",
  question = "",
  options = [],
  correctAnswer = "",
  selectedOption = "",
  isAnswered = false,
  hintText = "",
  theorySummary = "",
  history = [],
  userMessage = "",
}) {
  const cleanQuestion = stripHtmlForPrompt(question);
  const formattedOptions = Array.isArray(options)
    ? options
        .map((opt, idx) => `${OPTION_LABELS[idx] || idx + 1}. ${stripHtmlForPrompt(opt)}`)
        .join("\n")
    : "";

  const systemLines = [
    `Bạn là Gia sư AI chuyên sâu môn ${subject || "ôn thi trắc nghiệm"} dành cho học viên Việt Nam.`,
    buildUserMemoryContextBlock({ username, fullName }),
    "Hãy trả lời ngắn gọn, dễ hiểu, đúng trọng tâm bằng tiếng Việt.",
    "Dùng cú pháp LaTeX ($...$ cho công thức nội dòng, $$...$$ cho công thức khối) khi viết công thức toán hoặc kỹ thuật.",
    "Trình bày rõ ràng bằng gạch đầu dòng ngắn gọn khi liệt kê nhiều ý.",
  ];

  if (!isAnswered) {
    systemLines.push(
      "CHẾ ĐỘ GỢI MỞ (SOCRATIC): Học viên CHƯA chọn đáp án.",
      "TUYỆT ĐỐI KHÔNG tiết lộ đáp án đúng, không chỉ ra phương án nào đúng/sai, chỉ gợi ý khái niệm, công thức và hướng suy luận để học viên tự chọn."
    );
  } else {
    systemLines.push(
      "CHẾ ĐỘ GIẢI THÍCH SÂU: Học viên ĐÃ trả lời câu hỏi này.",
      "Hãy giải thích trực diện bản chất vấn đề, vì sao đáp án đúng là chính xác, và nếu học viên chọn sai thì chỉ rõ họ đang nhầm ở điểm nào."
    );
  }

  const contextLines = [];
  if (cleanQuestion) contextLines.push(`Đề bài:\n${cleanQuestion}`);
  if (formattedOptions) contextLines.push(`Các phương án:\n${formattedOptions}`);

  if (isAnswered) {
    if (selectedOption) {
      contextLines.push(`Phương án học viên đã chọn: ${stripHtmlForPrompt(selectedOption)}`);
    }
    if (correctAnswer) {
      contextLines.push(`Đáp án đúng: ${stripHtmlForPrompt(correctAnswer)}`);
    }
    if (hintText) {
      contextLines.push(`Ghi chú/Gợi ý sẵn có:\n${stripHtmlForPrompt(hintText).slice(0, 800)}`);
    }
  }

  if (theorySummary) {
    contextLines.push(`Tóm tắt lý thuyết liên quan:\n${theorySummary}`);
  }

  const systemContent = `${systemLines.join("\n")}\n\n---\nNGỮ CẢNH CÂU HỎI HIỆN TẠI:\n${contextLines.join("\n\n")}`;

  const safeHistory = Array.isArray(history)
    ? history
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string" &&
            m.content.trim().length > 0
        )
        .slice(-MAX_HISTORY_MESSAGES)
        .map((m) => ({
          role: m.role,
          content: m.content.trim().slice(0, MAX_SINGLE_HISTORY_LENGTH),
        }))
    : [];

  return [
    { role: "system", content: systemContent },
    ...safeHistory,
    { role: "user", content: String(userMessage || "").trim() },
  ];
}

/**
 * Xây dựng mảng `messages` cho tính năng phân tích trực tiếp báo cáo đánh giá năng lực.
 * @param {Object} params `{ subject, username, markdownReport, shortPrompt }`.
 * @returns {Array<{role: string, content: string}>}
 */
export function buildAssessmentAnalysisMessages({
  subject = "",
  username = "",
  fullName = "",
  markdownReport = "",
  shortPrompt = "",
}) {
  const safeReport = String(markdownReport || "").slice(0, MAX_REPORT_LENGTH);
  const cleanUser = String(username || "").trim();
  const cleanFull = String(fullName || "").trim();
  const studentLabel = cleanUser
    ? cleanFull
      ? `${cleanFull} (@${cleanUser})`
      : cleanUser
    : "";

  const systemContent = [
    `Bạn là Cố vấn học tập AI chuyên môn ${subject || "trắc nghiệm"}.`,
    buildUserMemoryContextBlock({ username, fullName }),
    "Hãy phân tích hồ sơ kết quả ôn tập dưới đây của học viên bằng tiếng Việt thật súc tích, thực tế và mang tính hành động cao.",
    "Bắt buộc trình bày theo đúng 3 mục Markdown sau:",
    "### 1. Lỗ hổng tư duy gốc cần sửa ngay",
    "### 2. Lộ trình khắc phục 3 phiên học tiếp theo",
    "### 3. Mẹo tránh bẫy & tối ưu điểm khi đi thi",
    "Dùng công thức LaTeX ($...$) nếu cần nhắc lại công thức cốt lõi.",
  ].join("\n");

  const userContent = [
    studentLabel ? `Học viên: ${studentLabel}` : "",
    shortPrompt ? `Yêu cầu bổ sung: ${shortPrompt}` : "",
    "Dữ liệu báo cáo đánh giá năng lực:",
    safeReport,
  ]
    .filter(Boolean)
    .join("\n\n");

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userContent },
  ];
}

/**
 * Xây dựng mảng `messages` cho AI Gia sư ngay trong màn hình Lý thuyết & Công thức.
 * @param {Object} params `{ subject, chapter, topicData, history, userMessage }`.
 * @returns {Array<{role: string, content: string}>}
 */
export function buildTheoryTutorMessages({
  subject = "",
  username = "",
  fullName = "",
  chapter = "",
  topicData = null,
  history = [],
  userMessage = "",
}) {
  const principles = Array.isArray(topicData?.corePrinciples)
    ? topicData.corePrinciples.map((p, i) => `${i + 1}. ${stripHtmlForPrompt(p)}`).join("\n")
    : "";
  const traps = Array.isArray(topicData?.examTraps)
    ? topicData.examTraps.map((t) => `- ${stripHtmlForPrompt(t)}`).join("\n")
    : "";
  const formulas = topicData?.quickFormulas
    ? stripHtmlForPrompt(topicData.quickFormulas).slice(0, 1500)
    : "";

  const systemContent = [
    `Bạn là Gia sư AI chuyên sâu môn ${subject || "Mạng máy tính"} hỗ trợ học viên hiểu sâu phần Lý thuyết.`,
    buildUserMemoryContextBlock({ username, fullName }),
    "Hãy trả lời ngắn gọn, dễ hiểu, đúng trọng tâm bằng tiếng Việt.",
    "Dùng cú pháp LaTeX ($...$ cho nội dòng, $$...$$ cho công thức khối) khi viết công thức toán/kỹ thuật.",
    "Nếu học viên hỏi mở rộng ngoài nội dung có sẵn, hãy giải thích chính xác và gợi ý cách tóm tắt bổ sung vào bài học.",
    "",
    "---",
    `CHƯƠNG: ${chapter || "(không rõ)"}`,
    `CHUYÊN ĐỀ: ${topicData?.topic || "(không rõ)"}`,
    topicData?.inheritsFrom ? `KẾ THỪA / DẪN NHẬP:\n${stripHtmlForPrompt(topicData.inheritsFrom)}` : "",
    topicData?.contextIntro ? `MỞ ĐẦU & ĐẶT VẤN ĐỀ:\n${stripHtmlForPrompt(topicData.contextIntro)}` : "",
    principles ? `NGUYÊN LÝ CỐT LÕI:\n${principles}` : "",
    formulas ? `BẢNG CÔNG THỨC / GHI CHÚ:\n${formulas}` : "",
    traps ? `BẪY THI THƯỜNG GẶP:\n${traps}` : "",
  ]
    .filter((line) => line !== "")
    .join("\n");

  const safeHistory = Array.isArray(history)
    ? history
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string" &&
            m.content.trim().length > 0
        )
        .slice(-MAX_HISTORY_MESSAGES)
        .map((m) => ({
          role: m.role,
          content: m.content.trim().slice(0, MAX_SINGLE_HISTORY_LENGTH),
        }))
    : [];

  return [
    { role: "system", content: systemContent },
    ...safeHistory,
    { role: "user", content: String(userMessage || "").trim() },
  ];
}

/**
 * Xây dựng prompt yêu cầu AI chỉ trả về JSON Patch gọn nhẹ cho phần cần sửa/bổ sung,
 * giúp giữ nguyên 100% nội dung gốc không liên quan và tăng tốc độ phản hồi.
 * @param {Object} params `{ subject, chapter, topicData, instruction, chatContext }`.
 * @returns {Array<{role: string, content: string}>}
 */
export function buildTheoryEditSuggestionMessages({
  subject = "",
  chapter = "",
  topicData = null,
  instruction = "",
  chatContext = "",
}) {
  const principles = Array.isArray(topicData?.corePrinciples) ? topicData.corePrinciples : [];
  const traps = Array.isArray(topicData?.examTraps) ? topicData.examTraps : [];

  const numberedPrinciples = principles
    .map((item, idx) => `[${idx}] ${item}`)
    .join("\n");
  const numberedTraps = traps
    .map((item, idx) => `[${idx}] ${item}`)
    .join("\n");

  const systemContent = [
    `Bạn là Biên tập viên học thuật môn ${subject || "Mạng máy tính"}.`,
    "Nhiệm vụ: CHỈ đề xuất phần cần thêm/sửa/xóa (JSON Patch), TUYỆT ĐỐI KHÔNG chép lại toàn bộ bài học.",
    "Chỉ trả về DUY NHẤT một đối tượng JSON hợp lệ (không giải thích ngoài JSON) theo đúng cấu trúc:",
    `{
  "changeSummary": "tóm tắt ngắn gọn 1-2 câu về phần thay đổi",
  "inheritsFrom": null,
  "contextIntro": null,
  "addPrinciples": [{ "position": "start", "text": "nội dung ý mới (dùng start để chèn đầu, end để chèn cuối)" }],
  "replacePrinciples": [{ "index": 0, "text": "nội dung mới thay thế đúng ý [0]" }],
  "removePrincipleIndexes": [],
  "appendQuickFormulas": "",
  "replaceQuickFormulas": null,
  "addExamTraps": ["bẫy thi mới nếu cần"],
  "replaceExamTraps": [{ "index": 0, "text": "bẫy thi thay thế đúng ý [0]" }]
}`,
    "Mục nào KHÔNG cần sửa thì để null, [] hoặc \"\". Hỗ trợ HTML cơ bản và LaTeX ($...$, $$...$$).",
  ].join("\n");

  const userParts = [
    `Chương: ${chapter || ""}`,
    `Chuyên đề: ${topicData?.topic || ""}`,
    `Kế thừa hiện tại: ${topicData?.inheritsFrom || "(trống)"}`,
    `Mở đầu & Đặt vấn đề hiện tại: ${topicData?.contextIntro || "(trống)"}`,
    `Nguyên lý cốt lõi hiện tại (kèm chỉ mục):\n${numberedPrinciples || "(trống)"}`,
    `Bảng công thức hiện tại (rút gọn nếu dài):\n${String(topicData?.quickFormulas || "(trống)").slice(0, 1500)}`,
    `Bẫy thi hiện tại (kèm chỉ mục):\n${numberedTraps || "(trống)"}`,
    chatContext ? `Tóm tắt thảo luận gần nhất:\n${String(chatContext).slice(0, 2000)}` : "",
    instruction
      ? `Yêu cầu chỉnh sửa của Admin:\n${String(instruction).trim()}`
      : "Yêu cầu: Đề xuất bổ sung ngắn gọn giúp người học dễ hiểu và nhớ lâu hơn (ví dụ 1 ý dẫn nhập hoặc 1 mẹo nhớ).",
  ].filter(Boolean);

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userParts.join("\n\n") },
  ];
}

/**
 * Trích xuất và chuẩn hóa đối tượng đề xuất sửa lý thuyết từ phản hồi AI.
 * Hỗ trợ cả định dạng Patch mới (`mode: "patch"`) lẫn định dạng Full cũ (`mode: "full"`).
 * @param {string} rawText Chuỗi văn bản AI trả về.
 * @returns {Object|null}
 */
export function parseTheorySuggestionJson(rawText) {
  if (!rawText) return null;
  let text = String(rawText).trim();

  // Gỡ markdown code fence nếu mô hình bọc JSON trong ```json ... ```
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    text = fenceMatch[1].trim();
  }

  // Fallback lấy đoạn nằm giữa cặp dấu ngoặc nhọn đầu và cuối
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return null;

  try {
    const parsed = JSON.parse(text.slice(firstBrace, lastBrace + 1));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;

    const toStringList = (val) =>
      Array.isArray(val) ? val.map((x) => String(x ?? "").trim()).filter(Boolean) : [];
    const toIndexedList = (val) =>
      Array.isArray(val)
        ? val
            .filter(
              (item) =>
                item &&
                typeof item === "object" &&
                Number.isInteger(Number(item.index)) &&
                Number(item.index) >= 0 &&
                String(item.text ?? "").trim().length > 0
            )
            .map((item) => ({
              index: Number(item.index),
              text: String(item.text).trim(),
            }))
        : [];
    const toAddPrinciples = (val) =>
      Array.isArray(val)
        ? val
            .map((item) => {
              if (typeof item === "string") {
                return { position: "end", text: item.trim() };
              }
              if (item && typeof item === "object") {
                return {
                  position: item.position === "start" ? "start" : "end",
                  text: String(item.text ?? "").trim(),
                };
              }
              return null;
            })
            .filter((item) => item && item.text.length > 0)
        : [];

    const hasPatchKeys =
      "contextIntro" in parsed ||
      "addPrinciples" in parsed ||
      "replacePrinciples" in parsed ||
      "removePrincipleIndexes" in parsed ||
      "appendQuickFormulas" in parsed ||
      "replaceQuickFormulas" in parsed ||
      "addExamTraps" in parsed ||
      "replaceExamTraps" in parsed;

    const changeSummary =
      typeof parsed.changeSummary === "string" && parsed.changeSummary.trim()
        ? parsed.changeSummary.trim()
        : "Đã đề xuất cập nhật nội dung lý thuyết.";

    if (hasPatchKeys) {
      return {
        mode: "patch",
        changeSummary,
        inheritsFrom:
          typeof parsed.inheritsFrom === "string" && parsed.inheritsFrom.trim()
            ? parsed.inheritsFrom.trim()
            : null,
        contextIntro:
          typeof parsed.contextIntro === "string" && parsed.contextIntro.trim()
            ? parsed.contextIntro.trim()
            : null,
        addPrinciples: toAddPrinciples(parsed.addPrinciples),
        replacePrinciples: toIndexedList(parsed.replacePrinciples),
        removePrincipleIndexes: Array.isArray(parsed.removePrincipleIndexes)
          ? [
              ...new Set(
                parsed.removePrincipleIndexes
                  .map((n) => Number(n))
                  .filter((n) => Number.isInteger(n) && n >= 0)
              ),
            ]
          : [],
        appendQuickFormulas:
          typeof parsed.appendQuickFormulas === "string" ? parsed.appendQuickFormulas.trim() : "",
        replaceQuickFormulas:
          typeof parsed.replaceQuickFormulas === "string" && parsed.replaceQuickFormulas.trim()
            ? parsed.replaceQuickFormulas.trim()
            : null,
        addExamTraps: toStringList(parsed.addExamTraps),
        replaceExamTraps: toIndexedList(parsed.replaceExamTraps),
      };
    }

    return {
      mode: "full",
      inheritsFrom: typeof parsed.inheritsFrom === "string" ? parsed.inheritsFrom.trim() : "",
      contextIntro: typeof parsed.contextIntro === "string" ? parsed.contextIntro.trim() : "",
      corePrinciples: toStringList(parsed.corePrinciples),
      quickFormulas: typeof parsed.quickFormulas === "string" ? parsed.quickFormulas.trim() : "",
      examTraps: toStringList(parsed.examTraps),
      changeSummary,
    };
  } catch {
    return null;
  }
}

/**
 * Xây dựng mảng `messages` yêu cầu AI sinh 1 câu hỏi trắc nghiệm biến thể
 * (đổi số liệu giữ nguyên công thức với câu tính toán, hoặc đổi tình huống cùng nguyên lý).
 * @param {Object} params Ngữ cảnh câu hỏi gốc.
 * @returns {Array<{role: string, content: string}>}
 */
export function buildVariantQuestionMessages({
  subject = "",
  username = "",
  fullName = "",
  chapter = "",
  topic = "",
  question = "",
  options = [],
  correctAnswer = "",
  hintText = "",
  qType = "theory",
} = {}) {
  const isCalc = String(qType || "").toLowerCase() === "calculation";
  const formattedOptions = Array.isArray(options)
    ? options
        .map((opt, idx) => `${OPTION_LABELS[idx] || idx + 1}. ${stripHtmlForPrompt(opt)}`)
        .join("\n")
    : "";

  const systemContent = [
    `Bạn là Giảng viên ra đề môn ${subject || "Mạng máy tính"}.`,
    buildUserMemoryContextBlock({ username, fullName }),
    isCalc
      ? "Nhiệm vụ: Tạo 1 câu hỏi TÍNH TOÁN biến thể — đổi số liệu đầu vào khác hoàn toàn câu gốc, giữ nguyên bản chất công thức/phương pháp giải, và tự kiểm tra lại kết quả số học chính xác trước khi trả về."
      : "Nhiệm vụ: Tạo 1 câu hỏi TRẮC NGHIỆM biến thể — đổi bối cảnh, tình huống hoặc cách diễn đạt khác câu gốc để chống học vẹt nhưng vẫn kiểm tra đúng cùng một nguyên lý cốt lõi.",
    "Bắt buộc trả về DUY NHẤT 1 đối tượng JSON hợp lệ (không giải thích ngoài JSON) theo đúng schema:",
    `{
  "question": "nội dung câu hỏi biến thể (hỗ trợ HTML cơ bản như <code> và LaTeX $...$)",
  "options": ["phương án A", "phương án B", "phương án C", "phương án D"],
  "answerIndex": 0,
  "explanation": "giải thích ngắn gọn từng bước cách suy ra đáp án đúng"
}`,
    "Ràng buộc bắt buộc: `options` phải có ĐÚNG 4 phương án khác nhau hoàn toàn, `answerIndex` là số nguyên từ 0 đến 3.",
  ].join("\n");

  const userParts = [
    chapter ? `Chương: ${chapter}` : "",
    topic ? `Chuyên đề: ${topic}` : "",
    `Dạng câu hỏi: ${qType || "theory"}`,
    `Câu hỏi gốc:\n${stripHtmlForPrompt(question)}`,
    formattedOptions ? `Các phương án gốc:\n${formattedOptions}` : "",
    correctAnswer ? `Đáp án đúng gốc: ${stripHtmlForPrompt(correctAnswer)}` : "",
    hintText ? `Ghi chú bản chất gốc:\n${stripHtmlForPrompt(hintText).slice(0, 600)}` : "",
  ].filter(Boolean);

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userParts.join("\n\n") },
  ];
}

/**
 * Bóc tách và kiểm tra nghiêm ngặt đối tượng câu hỏi biến thể do AI sinh ra.
 * @param {string} rawText Chuỗi văn bản AI trả về.
 * @returns {{question: string, options: string[], answerIndex: number, explanation: string}|null}
 */
export function parseVariantQuestionJson(rawText) {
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
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;

    const question = typeof parsed.question === "string" ? parsed.question.trim() : "";
    const explanation = typeof parsed.explanation === "string" ? parsed.explanation.trim() : "";
    const options = Array.isArray(parsed.options)
      ? parsed.options.map((opt) => String(opt ?? "").trim())
      : [];
    const answerIndex = Number(parsed.answerIndex);

    if (!question || !explanation) return null;
    if (options.length !== 4 || options.some((opt) => opt.length === 0)) return null;
    // Từ chối nếu 4 phương án bị trùng nội dung sau khi cắt khoảng trắng
    const uniqueOptions = new Set(options.map((opt) => opt.toLowerCase()));
    if (uniqueOptions.size !== 4) return null;
    if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex > 3) return null;

    return { question, options, answerIndex, explanation };
  } catch {
    return null;
  }
}

/**
 * Xây dựng mảng `messages` yêu cầu AI tạo gợi ý giải thích chi tiết (Hint v3) cho từng phương án.
 * @param {Object} params `{ subject, question, options, correctAnswer }`.
 * @returns {Array<{role: string, content: string}>}
 */
export function buildHintV3Messages({
  subject = "",
  question = "",
  options = [],
  correctAnswer = "",
} = {}) {
  const safeOptions = Array.isArray(options) ? options : [];
  const formattedOptions = safeOptions
    .map((opt, idx) => `${OPTION_LABELS[idx] || idx + 1}. ${stripHtmlForPrompt(opt)}`)
    .join("\n");

  const systemContent = [
    `Bạn là Giảng viên biên soạn đáp án chi tiết môn ${subject || "Mạng máy tính"}.`,
    `Nhiệm vụ: Viết giải thích ngắn gọn (1–2 câu rõ ràng, hỗ trợ LaTeX $...$) cho TỪNG phương án trong đúng ${safeOptions.length} phương án.`,
    "- Với phương án ĐÚNG: giải thích trực diện bản chất hoặc công thức tính ra đáp án đúng.",
    "- Với phương án SAI: chỉ rõ vì sao sai hoặc bẫy nhầm lẫn nào khiến người học chọn nhầm.",
    "Bắt buộc trả về DUY NHẤT 1 đối tượng JSON hợp lệ (không giải thích ngoài JSON):",
    `{ "optionHints": [${safeOptions.map((_, i) => `"giải thích phương án ${OPTION_LABELS[i] || i + 1}"`).join(", ")}] }`,
  ].join("\n");

  const userContent = [
    `Câu hỏi:\n${stripHtmlForPrompt(question)}`,
    `Các phương án:\n${formattedOptions}`,
    correctAnswer ? `Đáp án ĐÚNG: ${stripHtmlForPrompt(correctAnswer)}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userContent },
  ];
}

/**
 * Trích xuất và kiểm tra mảng `optionHints` cho Hint v3.
 * @param {string} rawText Chuỗi văn bản AI trả về.
 * @param {number} expectedCount Số lượng phương án cần khớp.
 * @returns {{optionHints: string[]}|null}
 */
export function parseHintV3Json(rawText, expectedCount = 4) {
  if (!rawText) return null;
  let text = String(rawText).trim();
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) text = fenceMatch[1].trim();
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return null;

  try {
    const parsed = JSON.parse(text.slice(firstBrace, lastBrace + 1));
    if (!parsed || !Array.isArray(parsed.optionHints)) return null;
    const optionHints = parsed.optionHints.map((item) => String(item ?? "").trim());
    if (optionHints.length !== expectedCount || optionHints.some((h) => h.length === 0)) {
      return null;
    }
    return { optionHints };
  } catch {
    return null;
  }
}

/**
 * Xây dựng mảng `messages` chấm độ hiểu sâu theo kỹ thuật Feynman.
 * @param {Object} params `{ subject, title, referenceContent, userExplanation }`.
 * @returns {Array<{role: string, content: string}>}
 */
export function buildFeynmanEvalMessages({
  subject = "",
  username = "",
  fullName = "",
  title = "",
  referenceContent = "",
  userExplanation = "",
} = {}) {
  const systemContent = [
    `Bạn là Giám khảo chấm hiểu sâu theo kỹ thuật Feynman môn ${subject || "Mạng máy tính"}.`,
    buildUserMemoryContextBlock({ username, fullName }),
    "Nhiệm vụ: So sánh phần tự diễn đạt bằng lời của học viên với nội dung chuẩn, đánh giá độ chính xác bản chất (không chấm soi từng chữ học thuộc).",
    "Bắt buộc trả về DUY NHẤT 1 đối tượng JSON hợp lệ (không giải thích ngoài JSON):",
    `{
  "score": 80,
  "verdict": "nhận xét ngắn gọn 1 câu",
  "strengths": ["ý học viên diễn đạt đúng bản chất"],
  "missingPoints": ["ý quan trọng còn thiếu hoặc hiểu nhầm cần sửa"],
  "conciseSummary": "câu chốt chuẩn 1–2 câu dễ nhớ"
}`,
    "`score` là số nguyên từ 0 đến 100.",
  ].join("\n");

  const userContent = [
    title ? `Chủ đề / Câu hỏi: ${stripHtmlForPrompt(title)}` : "",
    referenceContent ? `Kiến thức chuẩn tham chiếu:\n${stripHtmlForPrompt(referenceContent).slice(0, 2200)}` : "",
    `Phần tự diễn đạt của học viên:\n${String(userExplanation || "").trim().slice(0, 1500)}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userContent },
  ];
}

/**
 * Trích xuất và chuẩn hóa kết quả chấm hiểu sâu Feynman.
 * @param {string} rawText Chuỗi văn bản AI trả về.
 * @returns {{score: number, verdict: string, strengths: string[], missingPoints: string[], conciseSummary: string}|null}
 */
export function parseFeynmanEvalJson(rawText) {
  if (!rawText) return null;
  let text = String(rawText).trim();
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) text = fenceMatch[1].trim();
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return null;

  try {
    const parsed = JSON.parse(text.slice(firstBrace, lastBrace + 1));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;

    const rawScore = Number(parsed.score);
    if (!Number.isFinite(rawScore)) return null;
    const score = Math.min(100, Math.max(0, Math.round(rawScore)));
    const verdict = typeof parsed.verdict === "string" ? parsed.verdict.trim() : "";
    const conciseSummary =
      typeof parsed.conciseSummary === "string" ? parsed.conciseSummary.trim() : "";
    const strengths = Array.isArray(parsed.strengths)
      ? parsed.strengths.map((x) => String(x ?? "").trim()).filter(Boolean)
      : [];
    const missingPoints = Array.isArray(parsed.missingPoints)
      ? parsed.missingPoints.map((x) => String(x ?? "").trim()).filter(Boolean)
      : [];

    if (!verdict && !conciseSummary) return null;
    return {
      score,
      verdict: verdict || "Đã đánh giá phần diễn đạt của bạn.",
      strengths,
      missingPoints,
      conciseSummary,
    };
  } catch {
    return null;
  }
}
