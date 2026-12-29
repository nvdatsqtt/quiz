/**
 * Module thuần JavaScript phục vụ:
 * 1. Bộ tính biểu thức số học an toàn (recursive-descent parser, KHÔNG dùng eval / new Function).
 * 2. Mô phỏng độ trễ Nút cổ chai vs Store-and-Forward Pipeline.
 * 3. Máy tính chia mạng con IPv4 CIDR / VLSM từng bước.
 */

const MAX_EXPR_LENGTH = 120;

/**
 * Đánh giá an toàn một biểu thức số học cơ bản (+, -, *, /, ^, ngoặc tròn).
 * @param {string} rawExpr Biểu thức đầu vào.
 * @returns {{ok: boolean, value?: number, error?: string}}
 */
export function safeEvalMathExpression(rawExpr) {
  const cleaned = String(rawExpr || "")
    .trim()
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/,/g, ".")
    .replace(/\s+/g, "");

  if (!cleaned) return { ok: false, error: "Chưa nhập biểu thức." };
  if (cleaned.length > MAX_EXPR_LENGTH) {
    return { ok: false, error: `Biểu thức quá dài (tối đa ${MAX_EXPR_LENGTH} ký tự).` };
  }
  if (!/^[0-9+\-*/^().]+$/.test(cleaned)) {
    return { ok: false, error: "Chỉ hỗ trợ số và toán tử + - * / ^ ( )." };
  }

  let pos = 0;
  const peek = () => cleaned[pos];
  const consume = () => cleaned[pos++];

  // Số thực dương (hoặc có dấu chấm thập phân)
  const parseNumber = () => {
    const start = pos;
    let dotCount = 0;
    while (pos < cleaned.length && /[0-9.]/.test(peek())) {
      if (peek() === ".") dotCount += 1;
      if (dotCount > 1) throw new Error("Số thập phân không hợp lệ.");
      consume();
    }
    if (pos === start) throw new Error("Thiếu toán hạng.");
    const num = Number(cleaned.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error("Số vượt giới hạn tính toán.");
    return num;
  };

  const parsePrimary = () => {
    if (peek() === "(") {
      consume();
      const val = parseAddSub();
      if (peek() !== ")") throw new Error("Thiếu dấu ngoặc đóng ')'.");
      consume();
      return val;
    }
    return parseNumber();
  };

  // Xử lý dấu cộng/trừ đơn nguyên (-5, +3)
  const parseUnary = () => {
    if (peek() === "+") {
      consume();
      return parseUnary();
    }
    if (peek() === "-") {
      consume();
      return -parseUnary();
    }
    return parsePrimary();
  };

  // Lũy thừa (kết hợp phải: 2^3^2 = 2^(3^2))
  const parsePower = () => {
    const base = parseUnary();
    if (peek() === "^") {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  };

  const parseMulDiv = () => {
    let left = parsePower();
    while (peek() === "*" || peek() === "/") {
      const op = consume();
      const right = parsePower();
      if (op === "*") {
        left *= right;
      } else {
        if (right === 0) throw new Error("Không thể chia cho 0.");
        left /= right;
      }
    }
    return left;
  };

  const parseAddSub = () => {
    let left = parseMulDiv();
    while (peek() === "+" || peek() === "-") {
      const op = consume();
      const right = parseMulDiv();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  };

  try {
    const value = parseAddSub();
    if (pos !== cleaned.length) {
      return { ok: false, error: "Cú pháp biểu thức chưa hợp lệ." };
    }
    if (!Number.isFinite(value)) {
      return { ok: false, error: "Kết quả không hữu hạn." };
    }
    const rounded = Math.abs(value) >= 1e-6 ? Number(value.toPrecision(10)) : Number(value.toExponential(4));
    return { ok: true, value: rounded };
  } catch (err) {
    return { ok: false, error: err?.message || "Biểu thức không hợp lệ." };
  }
}

/**
 * Tính toán độ trễ truyền 2 chặng Store-and-Forward: so sánh tuần tự vs Pipeline và chỉ rõ nút cổ chai.
 * @param {Object} params `{ packetBytes, packetCount, link1Mbps, link2Mbps, distanceKm, speedMetersPerSec }`.
 * @returns {Object}
 */
export function calculateBottleneckPipeline({
  packetBytes = 1000,
  packetCount = 5,
  link1Mbps = 10,
  link2Mbps = 2,
  distanceKm = 100,
  speedMetersPerSec = 2e8,
} = {}) {
  const Lbytes = Math.max(1, Number(packetBytes) || 1000);
  const N = Math.max(1, Math.min(500, Math.round(Number(packetCount) || 1)));
  const R1 = Math.max(0.01, Number(link1Mbps) || 1);
  const R2 = Math.max(0.01, Number(link2Mbps) || 1);
  const distKm = Math.max(0, Number(distanceKm) || 0);
  const speed = Math.max(1e6, Number(speedMetersPerSec) || 2e8);

  const packetBits = Lbytes * 8;
  const dTrans1Ms = (packetBits / (R1 * 1e6)) * 1000;
  const dTrans2Ms = (packetBits / (R2 * 1e6)) * 1000;
  const dPropMs = ((distKm * 1000) / speed) * 1000;

  const bottleneckMbps = Math.min(R1, R2);
  const bottleneckLink = R1 <= R2 ? 1 : 2;
  const maxDTransMs = Math.max(dTrans1Ms, dTrans2Ms);

  const singlePacketMs = dTrans1Ms + dTrans2Ms + 2 * dPropMs;
  const pipelineTotalMs = singlePacketMs + (N - 1) * maxDTransMs;
  const sequentialTotalMs = N * singlePacketMs;
  const speedupRatio = pipelineTotalMs > 0 ? sequentialTotalMs / pipelineTotalMs : 1;

  const round3 = (n) => Math.round(n * 1000) / 1000;

  return {
    packetBytes: Lbytes,
    packetBits,
    packetCount: N,
    link1Mbps: R1,
    link2Mbps: R2,
    distanceKm: distKm,
    bottleneckMbps,
    bottleneckLink,
    dTrans1Ms: round3(dTrans1Ms),
    dTrans2Ms: round3(dTrans2Ms),
    dPropMs: round3(dPropMs),
    singlePacketMs: round3(singlePacketMs),
    pipelineTotalMs: round3(pipelineTotalMs),
    sequentialTotalMs: round3(sequentialTotalMs),
    speedupRatio: Math.round(speedupRatio * 100) / 100,
  };
}

/**
 * Đổi số nguyên 32-bit không dấu sang chuỗi IPv4 `A.B.C.D`.
 * @param {number} num Số nguyên 32-bit.
 * @returns {string}
 */
function intToIp(num) {
  const n = num >>> 0;
  return [
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255,
  ].join(".");
}

/**
 * Phân tích một địa chỉ IPv4 CIDR (`A.B.C.D/prefix`) và trả về lời giải từng bước.
 * @param {string} cidrInput Ví dụ: `"192.168.10.75/27"`.
 * @returns {Object}
 */
export function calculateSubnetSteps(cidrInput) {
  const raw = String(cidrInput || "").trim();
  const match = raw.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  if (!match) {
    return { ok: false, error: "Định dạng hợp lệ: A.B.C.D/n (ví dụ 192.168.10.75/27)." };
  }

  const octets = [match[1], match[2], match[3], match[4]].map(Number);
  const prefix = Number(match[5]);
  if (octets.some((o) => !Number.isInteger(o) || o < 0 || o > 255)) {
    return { ok: false, error: "Mỗi octet IPv4 phải nằm trong khoảng 0–255." };
  }
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return { ok: false, error: "Tiền tố /n phải nằm trong khoảng 0–32." };
  }

  const ipInt = (((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0);
  const maskInt = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0);
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;

  const maskOctets = [
    (maskInt >>> 24) & 255,
    (maskInt >>> 16) & 255,
    (maskInt >>> 8) & 255,
    maskInt & 255,
  ];
  const cutOctetIndex = prefix === 32 ? 3 : Math.floor(prefix / 8);
  const blockSize = prefix === 32 ? 1 : 256 - maskOctets[cutOctetIndex];

  const hostBits = 32 - prefix;
  const totalIps = Math.pow(2, hostBits);
  const usableHosts = hostBits >= 2 ? totalIps - 2 : hostBits === 1 ? 2 : 1;

  const networkAddress = intToIp(netInt);
  const broadcastAddress = intToIp(bcastInt);
  const subnetMask = maskOctets.join(".");
  const firstHost = hostBits >= 2 ? intToIp((netInt + 1) >>> 0) : networkAddress;
  const lastHost = hostBits >= 2 ? intToIp((bcastInt - 1) >>> 0) : broadcastAddress;

  const cutOctetLabel = cutOctetIndex + 1;
  const cutIpVal = octets[cutOctetIndex];
  const netCutVal = (netInt >>> ((3 - cutOctetIndex) * 8)) & 255;

  const steps = [
    `Bước 1 (Bit host & tổng IP): Tiền tố /${prefix} còn h = 32 − ${prefix} = ${hostBits} bit host ⇒ Tổng = 2^${hostBits} = ${totalIps.toLocaleString("en-US")} địa chỉ.`,
    `Bước 2 (Subnet Mask & Block Size): Mặt nạ là ${subnetMask}, cắt tại octet thứ ${cutOctetLabel} (= ${maskOctets[cutOctetIndex]}). Bước nhảy Block = ${prefix === 32 ? 1 : `256 − ${maskOctets[cutOctetIndex]} = ${blockSize}`}.`,
    `Bước 3 (Network & Broadcast): Tại octet thứ ${cutOctetLabel}, floor(${cutIpVal} / ${blockSize}) × ${blockSize} = ${netCutVal} ⇒ Network = ${networkAddress}; Broadcast = ${broadcastAddress}.`,
    `Bước 4 (Dải Host khả dụng): ${hostBits >= 2 ? `${firstHost} → ${lastHost} (${usableHosts.toLocaleString("en-US")} host, trừ Network và Broadcast).` : `${firstHost} → ${lastHost} (mạng đặc biệt /${prefix} theo RFC 3021).`}`,
  ];

  return {
    ok: true,
    cidr: `${octets.join(".")}/${prefix}`,
    prefix,
    hostBits,
    totalIps,
    usableHosts,
    subnetMask,
    cutOctetIndex,
    blockSize,
    networkAddress,
    broadcastAddress,
    firstHost,
    lastHost,
    steps,
  };
}
