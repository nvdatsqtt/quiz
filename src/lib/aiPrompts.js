/**
 * Module xây dựng ngữ cảnh và prompt tiếng Việt cho AI Gia sư và Phân tích năng lực.
 * Tách riêng thuần JavaScript để dễ kiểm thử (đặc biệt ràng buộc không lộ đáp án khi chưa trả lời).
 */

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];
const MAX_HISTORY_MESSAGES = 8;
const MAX_THEORY_LENGTH = 1200;
const MAX_REPORT_LENGTH = 12000;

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
        .map((m) => ({ role: m.role, content: m.content.trim() }))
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
  markdownReport = "",
  shortPrompt = "",
}) {
  const safeReport = String(markdownReport || "").slice(0, MAX_REPORT_LENGTH);

  const systemContent = [
    `Bạn là Cố vấn học tập AI chuyên môn ${subject || "trắc nghiệm"}.`,
    "Hãy phân tích hồ sơ kết quả ôn tập dưới đây của học viên bằng tiếng Việt thật súc tích, thực tế và mang tính hành động cao.",
    "Bắt buộc trình bày theo đúng 3 mục Markdown sau:",
    "### 1. Lỗ hổng tư duy gốc cần sửa ngay",
    "### 2. Lộ trình khắc phục 3 phiên học tiếp theo",
    "### 3. Mẹo tránh bẫy & tối ưu điểm khi đi thi",
    "Dùng công thức LaTeX ($...$) nếu cần nhắc lại công thức cốt lõi.",
  ].join("\n");

  const userContent = [
    username ? `Học viên: ${username}` : "",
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
    "Hãy trả lời ngắn gọn, dễ hiểu, đúng trọng tâm bằng tiếng Việt.",
    "Dùng cú pháp LaTeX ($...$ cho nội dòng, $$...$$ cho công thức khối) khi viết công thức toán/kỹ thuật.",
    "Nếu học viên hỏi mở rộng ngoài nội dung có sẵn, hãy giải thích chính xác và gợi ý cách tóm tắt bổ sung vào bài học.",
    "",
    "---",
    `CHƯƠNG: ${chapter || "(không rõ)"}`,
    `CHUYÊN ĐỀ: ${topicData?.topic || "(không rõ)"}`,
    topicData?.inheritsFrom ? `KẾ THỪA / DẪN NHẬP:\n${stripHtmlForPrompt(topicData.inheritsFrom)}` : "",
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
        .map((m) => ({ role: m.role, content: m.content.trim() }))
    : [];

  return [
    { role: "system", content: systemContent },
    ...safeHistory,
    { role: "user", content: String(userMessage || "").trim() },
  ];
}

/**
 * Xây dựng prompt yêu cầu AI đề xuất bản chỉnh sửa/bổ sung Lý thuyết dạng JSON có cấu trúc.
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
  const currentJson = JSON.stringify(
    {
      inheritsFrom: topicData?.inheritsFrom || "",
      corePrinciples: Array.isArray(topicData?.corePrinciples) ? topicData.corePrinciples : [],
      quickFormulas: topicData?.quickFormulas || "",
      examTraps: Array.isArray(topicData?.examTraps) ? topicData.examTraps : [],
    },
    null,
    2
  );

  const systemContent = [
    `Bạn là Biên tập viên học thuật môn ${subject || "Mạng máy tính"}.`,
    "Nhiệm vụ: dựa trên nội dung lý thuyết hiện tại, yêu cầu của Admin (và ngữ cảnh trao đổi nếu có), hãy đề xuất bản cập nhật lý thuyết chính xác, dễ học bằng tiếng Việt.",
    "QUAN TRỌNG: Chỉ trả về DUY NHẤT một đối tượng JSON hợp lệ (không giải thích ngoài JSON) theo đúng cấu trúc:",
    `{
  "inheritsFrom": "chuỗi dẫn nhập / kế thừa",
  "corePrinciples": ["ý 1", "ý 2", "..."],
  "quickFormulas": "chuỗi HTML/KaTeX (giữ nguyên bảng nếu có, dùng $...$ hoặc $$...$$)",
  "examTraps": ["bẫy 1", "bẫy 2", "..."],
  "changeSummary": "tóm tắt ngắn gọn 1-2 câu về những điểm đã bổ sung/sửa"
}`,
    "Giữ lại đầy đủ kiến thức đúng đã có, chỉ chỉnh sửa hoặc bổ sung phần cần làm rõ hơn.",
  ].join("\n");

  const userParts = [
    `Chương: ${chapter || ""}`,
    `Chuyên đề: ${topicData?.topic || ""}`,
    `Nội dung hiện tại (JSON):\n${currentJson}`,
    chatContext ? `Tóm tắt thảo luận gần nhất:\n${String(chatContext).slice(0, 2000)}` : "",
    instruction
      ? `Yêu cầu chỉnh sửa của Admin:\n${String(instruction).trim()}`
      : "Yêu cầu: Rà soát, làm rõ hơn các ý khó hiểu và bổ sung mẹo nhớ/ví dụ ngắn nếu cần.",
  ].filter(Boolean);

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userParts.join("\n\n") },
  ];
}

/**
 * Trích xuất và chuẩn hóa đối tượng JSON đề xuất sửa lý thuyết từ phản hồi AI.
 * Hỗ trợ cả JSON thuần lẫn JSON được bọc trong khối markdown ```json ... ```.
 * @param {string} rawText Chuỗi văn bản AI trả về.
 * @returns {{inheritsFrom: string, corePrinciples: string[], quickFormulas: string, examTraps: string[], changeSummary: string}|null}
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

    return {
      inheritsFrom: typeof parsed.inheritsFrom === "string" ? parsed.inheritsFrom.trim() : "",
      corePrinciples: toStringList(parsed.corePrinciples),
      quickFormulas: typeof parsed.quickFormulas === "string" ? parsed.quickFormulas.trim() : "",
      examTraps: toStringList(parsed.examTraps),
      changeSummary:
        typeof parsed.changeSummary === "string"
          ? parsed.changeSummary.trim()
          : "Đã đề xuất cập nhật nội dung lý thuyết.",
    };
  } catch {
    return null;
  }
}
