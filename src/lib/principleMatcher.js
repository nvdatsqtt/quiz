/**
 * Tác giả: Nguyễn Văn Đạt | Email: nguyenvandatsqtt@gmail.com
 * Mô tả: Bộ khớp thông minh chọn đúng ý nguyên lý gốc trong corePrinciples[] theo từ khóa
 * của câu hỏi, đáp án đúng và lời giải trực tiếp, tránh ghép nhầm nguyên lý lệch chủ đề.
 */

const STOP_WORDS = new Set([
  "là", "của", "và", "các", "trong", "một", "khi", "nào", "đúng", "sai",
  "lựa", "chọn", "theo", "về", "cho", "với", "không", "được", "có", "nhưng",
  "nên", "để", "tại", "từ", "trên", "dưới", "hay", "hoặc", "bị", "vì",
  "này", "đó", "phát", "biểu", "giữa", "nhiều", "hơn", "nhất", "cần", "dùng",
  "sử", "dụng", "bằng", "như", "sau", "trước", "vào", "ra", "lên", "xuống",
  "làm", "tăng", "giảm", "gọi", "thường", "mọi", "từng", "cả", "đều", "chỉ",
  "mạng", "dữ", "liệu", "gói", "tin", "thông", "hệ", "thống", "máy", "tính", "truyền"
]);

/**
 * Loại bỏ thẻ HTML và chuẩn hóa khoảng trắng.
 * @param {string} html - Chuỗi HTML đầu vào.
 * @returns {string} Chuỗi văn bản thuần.
 */
function stripHTML(html) {
  if (!html) return "";
  return String(html).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Tách chuỗi thành danh sách token chuẩn hóa chữ thường, loại bỏ dấu câu.
 * @param {string} text - Văn bản thuần.
 * @returns {string[]} Mảng các token.
 */
function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[.,;:!?()[\]{}"'“”‘’/\\|<>+=*~`—–]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/**
 * Trích xuất 3 nhóm tín hiệu (thuật ngữ kỹ thuật, bigram tiếng Việt, từ đơn đặc thù)
 * từ văn bản câu hỏi + đáp án + lời giải trực tiếp.
 * @param {string} sourceText - Văn bản nguồn đã strip HTML.
 * @returns {{ techTerms: Set<string>, bigrams: Set<string>, uniTerms: Set<string> }}
 */
function extractSignals(sourceText) {
  const tokens = tokenize(sourceText);
  const techTerms = new Set();
  const uniTerms = new Set();
  const meaningfulTokens = [];

  for (const tok of tokens) {
    if (STOP_WORDS.has(tok)) continue;

    // Thuật ngữ kỹ thuật ASCII/chữ-số (ví dụ: mesh, http, tcp, half-duplex, 802.11)
    if (/^[a-z0-9][a-z0-9._-]*$/.test(tok) && tok.length >= 2) {
      techTerms.add(tok);
    }

    if (tok.length >= 2) {
      uniTerms.add(tok);
      meaningfulTokens.push(tok);
    }
  }

  const bigrams = new Set();
  for (let i = 0; i < meaningfulTokens.length - 1; i++) {
    bigrams.add(`${meaningfulTokens[i]} ${meaningfulTokens[i + 1]}`);
  }

  return { techTerms, bigrams, uniTerms };
}

/**
 * Chấm điểm mức độ liên quan giữa tập tín hiệu nguồn và một đoạn nguyên lý ứng viên.
 * @param {{ techTerms: Set<string>, bigrams: Set<string>, uniTerms: Set<string> }} signals
 * @param {string} candidatePlain - Văn bản thuần của một mục trong corePrinciples[].
 * @returns {number} Tổng điểm khớp.
 */
function scoreCandidate(signals, candidatePlain) {
  const candLower = candidatePlain.toLowerCase();
  const candTokens = new Set(tokenize(candLower));

  let score = 0;

  // 1. Thuật ngữ kỹ thuật khớp độc nhất (+4 điểm)
  for (const term of signals.techTerms) {
    if (candTokens.has(term)) {
      score += 4;
    }
  }

  // 2. Cụm 2 từ tiếng Việt có nghĩa (+2.5 điểm)
  for (const bg of signals.bigrams) {
    if (candLower.includes(bg)) {
      score += 2.5;
    }
  }

  // 3. Từ đơn tiếng Việt đặc thù (+1 điểm)
  for (const uni of signals.uniTerms) {
    if (!signals.techTerms.has(uni) && candTokens.has(uni)) {
      score += 1;
    }
  }

  return score;
}

/**
 * Chọn đoạn nguyên lý gốc phù hợp nhất trong corePrinciples[] dựa trên nội dung câu hỏi và đáp án.
 * Trả về null nếu không có nguyên lý nào đạt ngưỡng liên quan tối thiểu (>= 4 điểm).
 * @param {object} params
 * @param {string} params.question - Nội dung câu hỏi.
 * @param {string} params.answer - Đáp án đúng.
 * @param {string} [params.directHint] - Lời giải trực tiếp của câu hỏi.
 * @param {string[]} params.corePrinciples - Danh sách nguyên lý gốc của chuyên đề.
 * @returns {string|null} Nguyên lý phù hợp nhất (đã strip HTML) hoặc null.
 */
export function selectBestPrinciple({ question, answer, directHint = "", corePrinciples = [] }) {
  if (!Array.isArray(corePrinciples) || corePrinciples.length === 0) {
    return null;
  }

  const combinedSource = [stripHTML(question), stripHTML(answer), stripHTML(directHint)]
    .filter(Boolean)
    .join(" ");

  if (!combinedSource) {
    return null;
  }

  const signals = extractSignals(combinedSource);

  let bestPrinciple = null;
  let bestScore = 0;

  for (const rawPrinciple of corePrinciples) {
    const plain = stripHTML(rawPrinciple);
    if (!plain) continue;

    const score = scoreCandidate(signals, plain);
    if (score > bestScore) {
      bestScore = score;
      bestPrinciple = plain;
    }
  }

  // Ngưỡng an toàn >= 4 điểm để tránh ghép nguyên lý lạc đề
  if (bestScore < 4) {
    return null;
  }

  return bestPrinciple;
}
