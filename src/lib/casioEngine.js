/**
 * Engine tính toán khoa học mô phỏng Casio fx-580VN X (thuần JavaScript).
 * Tuyệt đối KHÔNG sử dụng eval() hoặc new Function() để đảm bảo an toàn.
 * Bao gồm:
 *  - Bộ phân tích cú pháp đệ quy đi xuống (recursive-descent parser) cho chế độ COMP
 *  - Chuyển đổi số thực <-> phân số tối giản (nút S⇔D) bằng liên phân số
 *  - Chuyển đổi biểu thức nội bộ -> chuỗi LaTeX hiển thị MathIO qua KaTeX
 *  - Chế độ BASE-N (DEC / BIN / OCT / HEX) hỗ trợ số nguyên và toán tử bit
 */

const MAX_EXPR_LENGTH = 200;
const EPS = 1e-10;

// Danh sách tên hàm được hỗ trợ trong chế độ COMP (không phân biệt hoa/thường khi token hóa)
const SUPPORTED_FUNCTIONS = new Set([
  "sqrt",
  "cbrt",
  "root",
  "exp",
  "pow10",
  "abs",
  "log",
  "ln",
  "logbase",
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "frac",
]);

/**
 * Tính giai thừa nguyên không âm (giới hạn n <= 170 để tránh tràn số thực IEEE-754).
 * @param {number} n Giá trị cần tính giai thừa.
 * @returns {number} Kết quả n!.
 */
function factorial(n) {
  if (!Number.isFinite(n) || Math.abs(n - Math.round(n)) > EPS || n < 0) {
    throw new Error("Giai thừa chỉ áp dụng cho số nguyên ≥ 0.");
  }
  const k = Math.round(n);
  if (k > 170) {
    throw new Error("Vượt giới hạn tính toán (n ≤ 170).");
  }
  let res = 1;
  for (let i = 2; i <= k; i += 1) {
    res *= i;
  }
  return res;
}

/**
 * Tính tổ hợp nCr = n! / (r! * (n-r)!).
 * @param {number} n Tổng số phần tử.
 * @param {number} r Số phần tử chọn.
 * @returns {number} Giá trị tổ hợp.
 */
function combination(n, r) {
  if (
    !Number.isFinite(n) ||
    !Number.isFinite(r) ||
    Math.abs(n - Math.round(n)) > EPS ||
    Math.abs(r - Math.round(r)) > EPS
  ) {
    throw new Error("nCr chỉ áp dụng cho số nguyên.");
  }
  const N = Math.round(n);
  const R = Math.round(r);
  if (N < 0 || R < 0 || R > N) {
    throw new Error("Điều kiện nCr: 0 ≤ r ≤ n.");
  }
  const k = Math.min(R, N - R);
  let res = 1;
  for (let i = 1; i <= k; i += 1) {
    res = (res * (N - k + i)) / i;
  }
  if (!Number.isFinite(res)) {
    throw new Error("Kết quả tổ hợp vượt giới hạn.");
  }
  return Math.round(res);
}

/**
 * Tính chỉnh hợp nPr = n! / (n-r)!.
 * @param {number} n Tổng số phần tử.
 * @param {number} r Số phần tử chọn có thứ tự.
 * @returns {number} Giá trị chỉnh hợp.
 */
function permutation(n, r) {
  if (
    !Number.isFinite(n) ||
    !Number.isFinite(r) ||
    Math.abs(n - Math.round(n)) > EPS ||
    Math.abs(r - Math.round(r)) > EPS
  ) {
    throw new Error("nPr chỉ áp dụng cho số nguyên.");
  }
  const N = Math.round(n);
  const R = Math.round(r);
  if (N < 0 || R < 0 || R > N) {
    throw new Error("Điều kiện nPr: 0 ≤ r ≤ n.");
  }
  let res = 1;
  for (let i = 0; i < R; i += 1) {
    res *= N - i;
  }
  if (!Number.isFinite(res)) {
    throw new Error("Kết quả chỉnh hợp vượt giới hạn.");
  }
  return Math.round(res);
}

/**
 * Chuẩn hóa số kết quả nhằm loại bỏ sai số dấu phẩy động rất nhỏ (VD: sin(30°) = 0.5).
 * @param {number} value Số thực đầu vào.
 * @returns {number} Số đã làm sạch.
 */
function normalizeNumber(value) {
  if (!Number.isFinite(value)) return value;
  if (Math.abs(value) < 1e-12) return 0;
  const roundedInt = Math.round(value);
  if (Math.abs(value - roundedInt) < 1e-11) return roundedInt;
  if (Math.abs(value) >= 1e-6 && Math.abs(value) < 1e12) {
    return Number(value.toPrecision(10));
  }
  return Number(value.toPrecision(10));
}

/**
 * Định dạng số hiển thị trên màn hình LCD Casio (tránh chữ số rác thập phân).
 * @param {number} value Giá trị số.
 * @returns {string} Chuỗi hiển thị gọn gàng.
 */
export function formatCasioNumber(value) {
  if (!Number.isFinite(value)) return "Math ERROR";
  const clean = normalizeNumber(value);
  if (clean === 0) return "0";
  const abs = Math.abs(clean);
  if (abs >= 1e10 || (abs > 0 && abs < 1e-6)) {
    return clean.toExponential(6).replace(/\.?0+e/, "e");
  }
  return String(clean);
}

/**
 * Chuyển đổi số thực thành phân số tối giản bằng thuật toán liên phân số (continued fraction).
 * @param {number} value Số thực cần quy đổi.
 * @param {number} maxDen Mẫu số tối đa cho phép (mặc định 10000).
 * @returns {{num: number, den: number, latex: string, text: string}|null} Phân số tối giản hoặc null nếu không khớp.
 */
export function toExactFraction(value, maxDen = 10000) {
  if (!Number.isFinite(value)) return null;
  if (Math.abs(value) > 1e9) return null;

  const sign = value < 0 ? -1 : 1;
  const absVal = Math.abs(value);

  // Số nguyên không cần hiển thị dạng mẫu số 1
  if (Math.abs(absVal - Math.round(absVal)) < 1e-9) {
    const intVal = sign * Math.round(absVal);
    return {
      num: intVal,
      den: 1,
      latex: String(intVal),
      text: String(intVal),
    };
  }

  let h1 = 1;
  let h2 = 0;
  let k1 = 0;
  let k2 = 1;
  let b = absVal;

  for (let i = 0; i < 32; i += 1) {
    const a = Math.floor(b);
    const auxH = h1;
    h1 = a * h1 + h2;
    h2 = auxH;
    const auxK = k1;
    k1 = a * k1 + k2;
    k2 = auxK;

    if (k1 > maxDen) break;

    if (Math.abs(absVal - h1 / k1) < 1e-9) {
      const num = sign * h1;
      const den = k1;
      const latex = num < 0 ? `-\\frac{${Math.abs(num)}}{${den}}` : `\\frac{${num}}{${den}}`;
      return {
        num,
        den,
        latex,
        text: `${num}/${den}`,
      };
    }

    const diff = b - a;
    if (diff < 1e-12) break;
    b = 1 / diff;
  }

  return null;
}

/**
 * Chuẩn hóa chuỗi biểu thức trước khi token hóa (hỗ trợ ký hiệu Unicode từ phím máy tính).
 * @param {string} raw Biểu thức gốc.
 * @returns {string} Biểu thức đã chuẩn hóa ký tự.
 */
function preprocessCompExpr(raw) {
  return String(raw || "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi")
    .replace(/∛/g, "cbrt")
    .replace(/√/g, "sqrt")
    .replace(/Ans/g, "ans")
    .replace(/ANS/g, "ans")
    .replace(/logₐ|log_a/g, "logbase")
    .replace(/10\^/g, "10^")
    .replace(/\s+/g, "");
}

/**
 * Phân tách biểu thức chế độ COMP thành danh sách token.
 * @param {string} cleaned Biểu thức đã làm sạch khoảng trắng.
 * @returns {Array<{type: string, value: string}>} Mảng token.
 */
function tokenizeComp(cleaned) {
  const tokens = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];

    // Số thực (hỗ trợ dạng khoa học nội bộ như 1e-5? Không gộp 'e' để tránh xung đột hằng số e)
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      let dotCount = 0;
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        if (cleaned[i] === ".") dotCount += 1;
        if (dotCount > 1) throw new Error("Số thập phân không hợp lệ.");
        numStr += cleaned[i];
        i += 1;
      }
      if (numStr === ".") throw new Error("Thiếu chữ số ở số thập phân.");
      tokens.push({ type: "NUM", value: numStr });
      continue;
    }

    // Toán tử tổ hợp nCr (C) và chỉnh hợp nPr (P) đứng giữa hai biểu thức
    if (ch === "C" || ch === "P") {
      // Nếu đứng ngay sau một chữ cái thường (ví dụ tên hàm) thì đi vào nhánh identifier
      const prev = cleaned[i - 1];
      if (!prev || !/[a-zA-Z]/.test(prev)) {
        tokens.push({ type: "COMB", value: ch });
        i += 1;
        continue;
      }
    }

    // Tên hàm hoặc hằng số (pi, e, ans, M, sin, logbase, ...)
    if (/[a-zA-Z]/.test(ch)) {
      let word = "";
      while (i < cleaned.length && /[a-zA-Z0-9]/.test(cleaned[i])) {
        // Không nuốt số ngay sau hằng số đơn như '2e3' -> tách 'e' khỏi chữ số tiếp theo
        if ((word === "e" || word === "pi" || word === "M" || word === "m" || word === "ans") && /[0-9]/.test(cleaned[i])) {
          break;
        }
        // Không nuốt 'pow10' sai; chỉ dừng số nếu không phải pow10
        if (word && word !== "pow" && word !== "pow1" && /[0-9]/.test(cleaned[i])) {
          break;
        }
        word += cleaned[i];
        i += 1;
      }
      const lower = word.toLowerCase();
      if (lower === "pi" || lower === "e" || lower === "ans" || lower === "m") {
        tokens.push({ type: "CONST", value: lower });
      } else if (SUPPORTED_FUNCTIONS.has(lower)) {
        tokens.push({ type: "FUNC", value: lower });
      } else {
        throw new Error(`Không nhận diện được "${word}".`);
      }
      continue;
    }

    if ("+-*/^".includes(ch)) {
      tokens.push({ type: "OP", value: ch });
      i += 1;
      continue;
    }
    if (ch === "!" || ch === "%") {
      tokens.push({ type: "POSTFIX", value: ch });
      i += 1;
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "LPAREN", value: "(" });
      i += 1;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "RPAREN", value: ")" });
      i += 1;
      continue;
    }
    if (ch === ",") {
      tokens.push({ type: "COMMA", value: "," });
      i += 1;
      continue;
    }

    throw new Error(`Ký tự không hợp lệ: "${ch}".`);
  }

  return tokens;
}

/**
 * Đánh giá xem hai token liên tiếp có cần chèn phép nhân ẩn (*) hay không.
 * Ví dụ: 2pi, 2(3+4), (1+2)(3+4), 3sin(30), 2sqrt(9), 5!2.
 */
function shouldInsertImplicitMul(prev, curr) {
  if (!prev || !curr) return false;
  const prevEndsValue =
    prev.type === "NUM" ||
    prev.type === "CONST" ||
    prev.type === "RPAREN" ||
    prev.type === "POSTFIX";
  const currStartsValue =
    curr.type === "NUM" ||
    curr.type === "CONST" ||
    curr.type === "FUNC" ||
    curr.type === "LPAREN";
  return prevEndsValue && currStartsValue;
}

/**
 * Chèn các token nhân ẩn vào danh sách token.
 */
function insertImplicitMultiplication(tokens) {
  const out = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const curr = tokens[i];
    if (out.length > 0 && shouldInsertImplicitMul(out[out.length - 1], curr)) {
      out.push({ type: "OP", value: "*" });
    }
    out.push(curr);
  }
  return out;
}

/**
 * Đánh giá biểu thức khoa học ở chế độ COMP (Casio fx-580VN X).
 * @param {string} rawExpr Biểu thức đầu vào.
 * @param {{angleMode?: "DEG"|"RAD", ans?: number, memory?: number}} options Tùy chọn góc, Ans, M.
 * @returns {{ok: boolean, value?: number, formatted?: string, fraction?: object|null, error?: string}}
 */
export function evaluateCasioExpression(rawExpr, options = {}) {
  const angleMode = options.angleMode === "RAD" ? "RAD" : "DEG";
  const ans = Number.isFinite(Number(options.ans)) ? Number(options.ans) : 0;
  const memory = Number.isFinite(Number(options.memory)) ? Number(options.memory) : 0;

  const cleaned = preprocessCompExpr(rawExpr);
  if (!cleaned) {
    return { ok: false, error: "Chưa nhập biểu thức." };
  }
  if (cleaned.length > MAX_EXPR_LENGTH) {
    return { ok: false, error: `Biểu thức quá dài (tối đa ${MAX_EXPR_LENGTH} ký tự).` };
  }

  let tokens;
  try {
    tokens = insertImplicitMultiplication(tokenizeComp(cleaned));
  } catch (err) {
    return { ok: false, error: err.message || "Syntax ERROR" };
  }

  let pos = 0;
  const peek = () => tokens[pos] || null;
  const consume = () => tokens[pos++];

  const toRad = (x) => (angleMode === "DEG" ? (x * Math.PI) / 180 : x);
  const fromRad = (x) => (angleMode === "DEG" ? (x * 180) / Math.PI : x);

  // Áp dụng hàm toán học an toàn
  const callFunc = (name, args) => {
    switch (name) {
      case "sqrt": {
        if (args.length !== 1) throw new Error("sqrt cần 1 đối số.");
        if (args[0] < 0) throw new Error("Math ERROR: Căn bậc 2 số âm.");
        return Math.sqrt(args[0]);
      }
      case "cbrt": {
        if (args.length !== 1) throw new Error("cbrt cần 1 đối số.");
        return Math.cbrt(args[0]);
      }
      case "root": {
        if (args.length !== 2) throw new Error("root(n, x) cần 2 đối số.");
        const [n, x] = args;
        if (n === 0) throw new Error("Math ERROR: Bậc căn bằng 0.");
        if (x < 0) {
          if (Math.abs(n - Math.round(n)) < EPS && Math.abs(Math.round(n)) % 2 === 1) {
            return -Math.pow(-x, 1 / n);
          }
          throw new Error("Math ERROR: Căn bậc chẵn số âm.");
        }
        return Math.pow(x, 1 / n);
      }
      case "frac": {
        if (args.length !== 2) throw new Error("frac(a, b) cần 2 đối số.");
        if (args[1] === 0) throw new Error("Math ERROR: Không thể chia cho 0.");
        return args[0] / args[1];
      }
      case "exp": {
        if (args.length !== 1) throw new Error("exp cần 1 đối số.");
        return Math.exp(args[0]);
      }
      case "pow10": {
        if (args.length !== 1) throw new Error("pow10 cần 1 đối số.");
        return Math.pow(10, args[0]);
      }
      case "abs": {
        if (args.length !== 1) throw new Error("abs cần 1 đối số.");
        return Math.abs(args[0]);
      }
      case "log": {
        if (args.length !== 1) throw new Error("log cần 1 đối số.");
        if (args[0] <= 0) throw new Error("Math ERROR: log(x) yêu cầu x > 0.");
        return Math.log10(args[0]);
      }
      case "ln": {
        if (args.length !== 1) throw new Error("ln cần 1 đối số.");
        if (args[0] <= 0) throw new Error("Math ERROR: ln(x) yêu cầu x > 0.");
        return Math.log(args[0]);
      }
      case "logbase": {
        if (args.length !== 2) throw new Error("logₐ(b) cần 2 đối số (a, b).");
        const [base, x] = args;
        if (base <= 0 || Math.abs(base - 1) < EPS || x <= 0) {
          throw new Error("Math ERROR: Cơ số > 0, ≠ 1 và x > 0.");
        }
        return Math.log(x) / Math.log(base);
      }
      case "sin": {
        if (args.length !== 1) throw new Error("sin cần 1 đối số.");
        return Math.sin(toRad(args[0]));
      }
      case "cos": {
        if (args.length !== 1) throw new Error("cos cần 1 đối số.");
        return Math.cos(toRad(args[0]));
      }
      case "tan": {
        if (args.length !== 1) throw new Error("tan cần 1 đối số.");
        const rad = toRad(args[0]);
        if (Math.abs(Math.cos(rad)) < 1e-12) {
          throw new Error("Math ERROR: tan không xác định.");
        }
        return Math.tan(rad);
      }
      case "asin": {
        if (args.length !== 1) throw new Error("sin⁻¹ cần 1 đối số.");
        if (args[0] < -1 || args[0] > 1) {
          throw new Error("Math ERROR: sin⁻¹ yêu cầu -1 ≤ x ≤ 1.");
        }
        return fromRad(Math.asin(args[0]));
      }
      case "acos": {
        if (args.length !== 1) throw new Error("cos⁻¹ cần 1 đối số.");
        if (args[0] < -1 || args[0] > 1) {
          throw new Error("Math ERROR: cos⁻¹ yêu cầu -1 ≤ x ≤ 1.");
        }
        return fromRad(Math.acos(args[0]));
      }
      case "atan": {
        if (args.length !== 1) throw new Error("tan⁻¹ cần 1 đối số.");
        return fromRad(Math.atan(args[0]));
      }
      default:
        throw new Error(`Hàm "${name}" chưa hỗ trợ.`);
    }
  };

  // Mức ưu tiên từ thấp đến cao: AddSub -> MulDiv -> Comb(nCr/nPr) -> Unary -> Power -> Postfix -> Primary
  const parseAddSub = () => {
    let left = parseMulDiv();
    while (peek()?.type === "OP" && (peek().value === "+" || peek().value === "-")) {
      const op = consume().value;
      const right = parseMulDiv();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  };

  const parseMulDiv = () => {
    let left = parseUnary();
    while (peek()?.type === "OP" && (peek().value === "*" || peek().value === "/")) {
      const op = consume().value;
      const right = parseUnary();
      if (op === "*") {
        left *= right;
      } else {
        if (right === 0) throw new Error("Math ERROR: Không thể chia cho 0.");
        left /= right;
      }
    }
    return left;
  };

  const parseUnary = () => {
    if (peek()?.type === "OP" && peek().value === "+") {
      consume();
      return parseUnary();
    }
    if (peek()?.type === "OP" && peek().value === "-") {
      consume();
      return -parseUnary();
    }
    return parseComb();
  };

  const parseComb = () => {
    let left = parsePower();
    while (peek()?.type === "COMB") {
      const op = consume().value;
      const right = parsePower();
      left = op === "C" ? combination(left, right) : permutation(left, right);
    }
    return left;
  };

  const parsePower = () => {
    const base = parsePostfix();
    if (peek()?.type === "OP" && peek().value === "^") {
      consume();
      const exp = parseUnary();
      const val = Math.pow(base, exp);
      if (!Number.isFinite(val)) throw new Error("Math ERROR: Lũy thừa vượt giới hạn.");
      return val;
    }
    return base;
  };

  const parsePostfix = () => {
    let val = parsePrimary();
    while (peek()?.type === "POSTFIX") {
      const op = consume().value;
      if (op === "!") {
        val = factorial(val);
      } else if (op === "%") {
        val /= 100;
      }
    }
    return val;
  };

  const parsePrimary = () => {
    const tok = peek();
    if (!tok) throw new Error("Syntax ERROR: Thiếu toán hạng.");

    if (tok.type === "NUM") {
      consume();
      const num = Number(tok.value);
      if (!Number.isFinite(num)) throw new Error("Math ERROR: Số vượt giới hạn.");
      return num;
    }

    if (tok.type === "CONST") {
      consume();
      if (tok.value === "pi") return Math.PI;
      if (tok.value === "e") return Math.E;
      if (tok.value === "ans") return ans;
      if (tok.value === "m") return memory;
    }

    if (tok.type === "FUNC") {
      consume();
      const fnName = tok.value;
      // Nếu có ngoặc mở '(' thì đọc danh sách đối số phân tách bởi dấu phẩy
      if (peek()?.type === "LPAREN") {
        consume();
        const args = [];
        if (peek()?.type !== "RPAREN") {
          args.push(parseAddSub());
          while (peek()?.type === "COMMA") {
            consume();
            args.push(parseAddSub());
          }
        }
        if (peek()?.type !== "RPAREN") {
          throw new Error(`Syntax ERROR: Thiếu dấu ')' của hàm ${fnName}.`);
        }
        consume();
        return callFunc(fnName, args);
      }
      // Cho phép gõ gọn không ngoặc với hàm 1 đối số (VD: sin30, sqrt9)
      const arg = parsePower();
      return callFunc(fnName, [arg]);
    }

    if (tok.type === "LPAREN") {
      consume();
      const val = parseAddSub();
      if (peek()?.type !== "RPAREN") {
        throw new Error("Syntax ERROR: Thiếu dấu ngoặc đóng ')'.");
      }
      consume();
      return val;
    }

    throw new Error(`Syntax ERROR: Không mong đợi "${tok.value}".`);
  };

  try {
    const rawValue = parseAddSub();
    if (pos !== tokens.length) {
      return { ok: false, error: "Syntax ERROR: Biểu thức chưa hợp lệ." };
    }
    if (!Number.isFinite(rawValue)) {
      return { ok: false, error: "Math ERROR: Kết quả không hữu hạn." };
    }
    const clean = normalizeNumber(rawValue);
    return {
      ok: true,
      value: clean,
      formatted: formatCasioNumber(clean),
      fraction: toExactFraction(clean),
    };
  } catch (err) {
    return { ok: false, error: err.message || "Syntax ERROR" };
  }
}

/**
 * Tìm dấu ngoặc đóng ')' khớp với dấu '(' tại vị trí openIdx.
 */
function findMatchingParen(str, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < str.length; i += 1) {
    if (str[i] === "(") depth += 1;
    else if (str[i] === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Tách 2 đối số top-level (ngăn bởi dấu ',' ở độ sâu ngoặc 0) bên trong một chuỗi.
 */
function splitTopLevelArgs(inner) {
  let depth = 0;
  const parts = [];
  let start = 0;
  for (let i = 0; i < inner.length; i += 1) {
    if (inner[i] === "(") depth += 1;
    else if (inner[i] === ")") depth -= 1;
    else if (inner[i] === "," && depth === 0) {
      parts.push(inner.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(inner.slice(start));
  return parts;
}

/**
 * Chuyển đổi biểu thức nội bộ của máy tính Casio sang LaTeX tự nhiên (MathIO)
 * để hiển thị sắc nét bằng KaTeX trên màn hình LCD.
 * @param {string} rawExpr Biểu thức nội bộ.
 * @returns {string} Chuỗi LaTeX tương ứng.
 */
export function expressionToLatex(rawExpr) {
  let expr = String(rawExpr || "").trim();
  if (!expr) return "";

  // Đệ quy thay thế các hàm có tham số (sqrt, cbrt, root, frac, logbase, abs, exp, pow10, ...)
  const transform = (input) => {
    let out = "";
    let i = 0;
    while (i < input.length) {
      const rest = input.slice(i);
      const fnMatch = rest.match(/^(logbase|sqrt|cbrt|root|frac|pow10|exp|abs|asin|acos|atan|sin|cos|tan|log|ln)\(/);
      if (fnMatch) {
        const fn = fnMatch[1];
        const openIdx = i + fn.length;
        const closeIdx = findMatchingParen(input, openIdx);
        if (closeIdx !== -1) {
          const inner = input.slice(openIdx + 1, closeIdx);
          const args = splitTopLevelArgs(inner).map((a) => transform(a) || "\\square");
          if (fn === "frac") {
            out += `\\frac{${args[0] || "\\square"}}{${args[1] || "\\square"}}`;
          } else if (fn === "sqrt") {
            out += `\\sqrt{${args[0] || "\\square"}}`;
          } else if (fn === "cbrt") {
            out += `\\sqrt[3]{${args[0] || "\\square"}}`;
          } else if (fn === "root") {
            out += `\\sqrt[${args[0] || "\\square"}]{${args[1] || "\\square"}}`;
          } else if (fn === "logbase") {
            out += `\\log_{${args[0] || "\\square"}}\\left(${args[1] || "\\square"}\\right)`;
          } else if (fn === "abs") {
            out += `\\left|${args[0] || "\\square"}\\right|`;
          } else if (fn === "exp") {
            out += `e^{${args[0] || "\\square"}}`;
          } else if (fn === "pow10") {
            out += `10^{${args[0] || "\\square"}}`;
          } else if (fn === "asin") {
            out += `\\sin^{-1}\\left(${args[0]}\\right)`;
          } else if (fn === "acos") {
            out += `\\cos^{-1}\\left(${args[0]}\\right)`;
          } else if (fn === "atan") {
            out += `\\tan^{-1}\\left(${args[0]}\\right)`;
          } else {
            out += `\\${fn}\\left(${args[0]}\\right)`;
          }
          i = closeIdx + 1;
          continue;
        }
      }

      // Xử lý mũ dạng ^(...)
      if (input[i] === "^" && input[i + 1] === "(") {
        const closeIdx = findMatchingParen(input, i + 1);
        if (closeIdx !== -1) {
          const inner = input.slice(i + 2, closeIdx);
          out += `^{${transform(inner) || "\\square"}}`;
          i = closeIdx + 1;
          continue;
        }
      }

      // Xử lý mũ đơn ký tự/số liền sau ^ (VD: 2^5, x^2)
      if (input[i] === "^") {
        const expMatch = input.slice(i + 1).match(/^([0-9.]+|[a-zA-Z])/);
        if (expMatch) {
          out += `^{${expMatch[1]}}`;
          i += 1 + expMatch[1].length;
          continue;
        }
        out += "^{\\square}";
        i += 1;
        continue;
      }

      // Hằng số & từ khóa
      if (rest.startsWith("Ans")) {
        out += "\\mathrm{Ans}";
        i += 3;
        continue;
      }
      if (rest.startsWith("pi")) {
        out += "\\pi ";
        i += 2;
        continue;
      }
      if (input[i] === "π") {
        out += "\\pi ";
        i += 1;
        continue;
      }
      if (input[i] === "*") {
        out += " \\times ";
        i += 1;
        continue;
      }
      if (input[i] === "/") {
        out += " \\div ";
        i += 1;
        continue;
      }
      if (input[i] === "×") {
        out += " \\times ";
        i += 1;
        continue;
      }
      if (input[i] === "÷") {
        out += " \\div ";
        i += 1;
        continue;
      }
      if (input[i] === "−") {
        out += "-";
        i += 1;
        continue;
      }
      if (input[i] === "C" || input[i] === "P") {
        out += `\\mathrm{${input[i]}}`;
        i += 1;
        continue;
      }

      out += input[i];
      i += 1;
    }
    return out;
  };

  return transform(expr);
}

// ============================================================
// CHẾ ĐỘ BASE-N (DEC / BIN / OCT / HEX & TOÁN TỬ BIT)
// ============================================================

const BASE_RADIX = {
  DEC: 10,
  BIN: 2,
  OCT: 8,
  HEX: 16,
};

/**
 * Định dạng BigInt sang 4 hệ cơ số (DEC, BIN, OCT, HEX).
 * Số âm được biểu diễn 32-bit bù hai cho BIN/OCT/HEX tương tự Casio fx-580VN X.
 * @param {bigint} value Giá trị số nguyên.
 * @returns {{dec: string, bin: string, oct: string, hex: string}}
 */
export function formatAllBases(value) {
  const big = BigInt(value);
  const dec = big.toString(10);
  // Biểu diễn bù hai 32-bit khi âm để hiển thị đúng chuẩn máy tính lập trình
  const unsigned32 = big < 0n ? BigInt.asUintN(32, big) : big;
  const bin = unsigned32.toString(2);
  const oct = unsigned32.toString(8);
  const hex = unsigned32.toString(16).toUpperCase();
  return { dec, bin, oct, hex };
}

/**
 * Phân tách biểu thức chế độ BASE-N thành token (tách biệt hoàn toàn với parser COMP để không xung đột Hex A-F).
 */
function tokenizeBaseN(raw, radix) {
  const upper = String(raw || "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .toUpperCase()
    .trim();

  if (!upper) return [];

  const digitRegex =
    radix === 2
      ? /^[01]+/
      : radix === 8
        ? /^[0-7]+/
        : radix === 10
          ? /^[0-9]+/
          : /^[0-9A-F]+/;

  const tokens = [];
  let i = 0;

  while (i < upper.length) {
    if (/\s/.test(upper[i])) {
      i += 1;
      continue;
    }

    const rest = upper.slice(i);

    // Ưu tiên nhận diện toán tử bit từ khóa trước chữ số Hex (AND, OR, XOR, NOT)
    const bitOpMatch = rest.match(/^(AND|XOR|NOT|OR)(?![0-9A-F])/);
    if (bitOpMatch) {
      tokens.push({ type: "BITOP", value: bitOpMatch[1] });
      i += bitOpMatch[1].length;
      continue;
    }

    // Toán tử dịch bit
    if (rest.startsWith("<<") || rest.startsWith(">>")) {
      tokens.push({ type: "SHIFT", value: rest.slice(0, 2) });
      i += 2;
      continue;
    }

    const numMatch = rest.match(digitRegex);
    if (numMatch) {
      tokens.push({ type: "NUM", value: numMatch[0] });
      i += numMatch[0].length;
      continue;
    }

    if ("+-*/".includes(upper[i])) {
      tokens.push({ type: "OP", value: upper[i] });
      i += 1;
      continue;
    }
    if (upper[i] === "(") {
      tokens.push({ type: "LPAREN", value: "(" });
      i += 1;
      continue;
    }
    if (upper[i] === ")") {
      tokens.push({ type: "RPAREN", value: ")" });
      i += 1;
      continue;
    }

    throw new Error(`Ký tự không hợp lệ ở hệ cơ số ${radix}: "${upper[i]}".`);
  }

  return tokens;
}

/**
 * Chuyển chuỗi số theo cơ số radix sang BigInt.
 */
function parseBigIntRadix(str, radix) {
  let acc = 0n;
  const r = BigInt(radix);
  for (let i = 0; i < str.length; i += 1) {
    const d = parseInt(str[i], radix);
    if (Number.isNaN(d)) {
      throw new Error(`Chữ số "${str[i]}" không hợp lệ ở cơ số ${radix}.`);
    }
    acc = acc * r + BigInt(d);
  }
  return acc;
}

/**
 * Đánh giá biểu thức chế độ BASE-N (hỗ trợ DEC / BIN / OCT / HEX và toán tử bit AND, OR, XOR, NOT, <<, >>).
 * @param {string} rawExpr Biểu thức đầu vào.
 * @param {"DEC"|"BIN"|"OCT"|"HEX"} base Hệ cơ số hiện hành.
 * @returns {{ok: boolean, value?: bigint, formatted?: string, bases?: object, error?: string}}
 */
export function evaluateBaseN(rawExpr, base = "DEC") {
  const normBase = BASE_RADIX[base] ? base : "DEC";
  const radix = BASE_RADIX[normBase];

  if (!String(rawExpr || "").trim()) {
    return { ok: false, error: "Chưa nhập giá trị." };
  }

  let tokens;
  try {
    tokens = tokenizeBaseN(rawExpr, radix);
  } catch (err) {
    return { ok: false, error: err.message || "Syntax ERROR" };
  }

  if (tokens.length === 0) {
    return { ok: false, error: "Chưa nhập giá trị." };
  }

  let pos = 0;
  const peek = () => tokens[pos] || null;
  const consume = () => tokens[pos++];

  // Thứ tự ưu tiên: OR -> XOR -> AND -> Shift -> AddSub -> MulDiv -> Unary(NOT, -, +) -> Primary
  const parseOr = () => {
    let left = parseXor();
    while (peek()?.type === "BITOP" && peek().value === "OR") {
      consume();
      left |= parseXor();
    }
    return left;
  };

  const parseXor = () => {
    let left = parseAnd();
    while (peek()?.type === "BITOP" && peek().value === "XOR") {
      consume();
      left ^= parseAnd();
    }
    return left;
  };

  const parseAnd = () => {
    let left = parseShift();
    while (peek()?.type === "BITOP" && peek().value === "AND") {
      consume();
      left &= parseShift();
    }
    return left;
  };

  const parseShift = () => {
    let left = parseAddSub();
    while (peek()?.type === "SHIFT") {
      const op = consume().value;
      const right = parseAddSub();
      if (right < 0n || right > 64n) {
        throw new Error("Số bit dịch phải nằm trong [0..64].");
      }
      left = op === "<<" ? left << right : left >> right;
    }
    return left;
  };

  const parseAddSub = () => {
    let left = parseMulDiv();
    while (peek()?.type === "OP" && (peek().value === "+" || peek().value === "-")) {
      const op = consume().value;
      const right = parseMulDiv();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  };

  const parseMulDiv = () => {
    let left = parseUnary();
    while (peek()?.type === "OP" && (peek().value === "*" || peek().value === "/")) {
      const op = consume().value;
      const right = parseUnary();
      if (op === "*") {
        left *= right;
      } else {
        if (right === 0n) throw new Error("Math ERROR: Không thể chia cho 0.");
        left /= right;
      }
    }
    return left;
  };

  const parseUnary = () => {
    if (peek()?.type === "OP" && peek().value === "+") {
      consume();
      return parseUnary();
    }
    if (peek()?.type === "OP" && peek().value === "-") {
      consume();
      return -parseUnary();
    }
    if (peek()?.type === "BITOP" && peek().value === "NOT") {
      consume();
      // Đảo bit 32-bit không dấu tương ứng với mặt nạ mạng/bitmask thực tế
      return BigInt.asUintN(32, ~parseUnary());
    }
    return parsePrimary();
  };

  const parsePrimary = () => {
    const tok = peek();
    if (!tok) throw new Error("Syntax ERROR: Thiếu toán hạng.");
    if (tok.type === "NUM") {
      consume();
      return parseBigIntRadix(tok.value, radix);
    }
    if (tok.type === "LPAREN") {
      consume();
      const val = parseOr();
      if (peek()?.type !== "RPAREN") {
        throw new Error("Syntax ERROR: Thiếu dấu ')'.");
      }
      consume();
      return val;
    }
    throw new Error(`Syntax ERROR: Không mong đợi "${tok.value}".`);
  };

  try {
    const value = parseOr();
    if (pos !== tokens.length) {
      return { ok: false, error: "Syntax ERROR: Biểu thức chưa hợp lệ." };
    }
    const bases = formatAllBases(value);
    return {
      ok: true,
      value,
      formatted: bases[normBase.toLowerCase()],
      bases,
    };
  } catch (err) {
    return { ok: false, error: err.message || "Syntax ERROR" };
  }
}
