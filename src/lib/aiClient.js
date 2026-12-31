/**
 * Module kết nối LLM API chuẩn OpenAI-compatible (mặc định trỏ tới Muse2API,
 * có thể đổi sang DeepSeek hoặc bất kỳ nhà cung cấp nào qua biến môi trường).
 * Thiết kế thuần JavaScript để dùng chung trong Route Handler và kiểm thử độc lập.
 */

/**
 * Chuẩn hóa URL cơ sở bằng cách bỏ dấu gạch chéo ở cuối.
 * @param {string} url Chuỗi URL đầu vào.
 * @returns {string} URL đã bỏ dấu `/` thừa ở cuối.
 */
function trimTrailingSlash(url) {
  return String(url || "").trim().replace(/\/+$/, "");
}

/**
 * Kiểm tra chuỗi URL có phải giao thức http/https hợp lệ hay không.
 * @param {string} url Chuỗi URL cần kiểm tra.
 * @returns {boolean}
 */
export function isValidHttpUrl(url) {
  const value = String(url || "").trim();
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Đọc và chuẩn hóa cấu hình AI chính & dự phòng từ biến môi trường.
 * @param {Object} env Biến môi trường (mặc định `process.env`).
 * @returns {{primary: {baseUrl: string, apiKey: string, model: string}|null, fallback: {baseUrl: string, apiKey: string, model: string}|null}}
 */
export function resolveAiConfig(env = process.env) {
  const baseUrl = trimTrailingSlash(env.AI_BASE_URL || env.DEEPSEEK_BASE_URL || "");
  const apiKey = String(env.AI_API_KEY || env.DEEPSEEK_API_KEY || "").trim();
  const model = String(env.AI_MODEL || env.DEEPSEEK_MODEL || "muse-spark").trim();

  const fbBaseUrl = trimTrailingSlash(env.AI_FALLBACK_BASE_URL || "");
  const fbApiKey = String(env.AI_FALLBACK_API_KEY || "").trim();
  const fbModel = String(env.AI_FALLBACK_MODEL || "deepseek-chat").trim();

  return {
    primary: baseUrl && apiKey ? { baseUrl, apiKey, model } : null,
    fallback: fbBaseUrl && fbApiKey ? { baseUrl: fbBaseUrl, apiKey: fbApiKey, model: fbModel } : null,
  };
}

/**
 * Phân tích một dòng SSE chuẩn OpenAI (`/v1/chat/completions` với `stream: true`).
 * @param {string} line Một dòng dữ liệu nhận từ luồng SSE.
 * @returns {{done: boolean, content: string, reasoning: string}|null}
 */
export function parseSseLine(line) {
  const trimmed = String(line || "").trim();
  if (!trimmed || !trimmed.startsWith("data:")) return null;

  const payload = trimmed.slice(5).trim();
  if (!payload) return null;
  if (payload === "[DONE]") {
    return { done: true, content: "", reasoning: "" };
  }

  try {
    const parsed = JSON.parse(payload);
    // Upstream OpenAI-compatible (như Muse2API) có thể trả HTTP 200 rồi nhúng lỗi ngay trong luồng SSE
    if (parsed?.error) {
      const errMsg =
        typeof parsed.error === "string"
          ? parsed.error
          : parsed.error?.message ||
            parsed.error?.error ||
            "Máy chủ AI trả về lỗi trong luồng phản hồi.";
      return {
        done: false,
        content: "",
        reasoning: "",
        error: String(errMsg).trim(),
      };
    }
    const delta = parsed?.choices?.[0]?.delta || {};
    const content = typeof delta.content === "string" ? delta.content : "";
    const reasoning =
      typeof delta.reasoning_content === "string"
        ? delta.reasoning_content
        : typeof delta.reasoning === "string"
        ? delta.reasoning
        : "";
    return { done: false, content, reasoning };
  } catch {
    return null;
  }
}

/**
 * Đóng gói một sự kiện SSE chuẩn hóa của ứng dụng để gửi về trình duyệt.
 * @param {Object} payload Đối tượng JSON cần phát.
 * @returns {Uint8Array}
 */
function encodeSseEvent(encoder, payload) {
  return encoder.encode(`data: ${JSON.stringify(payload)}\n\n`);
}

const ANONYMOUS_USERS = new Set(["", "anon", "anonymous", "guest"]);

/**
 * Chuẩn hóa thông tin định danh người dùng gửi kèm Muse AI (HTTP header + body `user` + System Prompt).
 * Bỏ qua tài khoản rỗng/ẩn danh để không trộn lẫn bộ nhớ cá nhân giữa các phiên khách.
 * @param {string} username Tên đăng nhập.
 * @param {string} [fullName=""] Họ tên hiển thị (tùy chọn).
 * @returns {{userId: string, username: string, fullName: string, displayName: string}}
 */
export function buildAiUserIdentity(username = "", fullName = "") {
  const cleanUser = String(username || "").trim();
  const cleanFull = String(fullName || "").trim().slice(0, 80);
  if (ANONYMOUS_USERS.has(cleanUser.toLowerCase())) {
    return { userId: "", username: "", fullName: "", displayName: "" };
  }
  const slug = cleanUser
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);
  if (!slug) {
    return { userId: "", username: "", fullName: "", displayName: "" };
  }
  return {
    userId: `quiz:${slug}`,
    username: cleanUser.slice(0, 64),
    fullName: cleanFull,
    displayName: cleanFull ? `${cleanFull} (@${cleanUser})` : cleanUser,
  };
}

/**
 * Chuẩn hóa chuỗi định danh để đưa vào HTTP header (`X-Session-Id`, `X-User-Id`) an toàn chuẩn ASCII (`ByteString`).
 * Chuyển ký tự tiếng Việt có dấu sang không dấu và loại bỏ mọi ký tự ngoài `[A-Za-z0-9._:-]`.
 * @param {string} value Chuỗi đầu vào bất kỳ.
 * @param {number} [maxLen=128] Độ dài tối đa sau khi chuẩn hóa.
 * @returns {string} Chuỗi ASCII an toàn cho HTTP header (có thể rỗng nếu đầu vào không còn ký tự hợp lệ).
 */
export function sanitizeAsciiHeaderId(value = "", maxLen = 128) {
  const limit = Number.isFinite(Number(maxLen)) && Number(maxLen) > 0 ? Math.floor(Number(maxLen)) : 128;
  const ascii = String(value || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^A-Za-z0-9._:-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  return ascii.slice(0, limit).replace(/-+$/g, "");
}

/**
 * Đóng gói header & JSON body chuẩn OpenAI-compatible kèm định danh người dùng (`user` & `X-User-Id`).
 * Khi `ephemeral = true`, gắn thêm `X-Muse-Ephemeral: 1` để Muse2API bỏ qua cache và xóa phiên ngay.
 * @param {Object} provider `{ baseUrl, apiKey, model }`.
 * @param {Object} options `{ messages, sessionId, userId, temperature, ephemeral }`.
 * @returns {{headers: Record<string, string>, body: Object}}
 */
export function buildChatCompletionRequest(
  provider,
  { messages, sessionId = "", userId = "", temperature = 0.4, ephemeral = false } = {}
) {
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${provider.apiKey}`,
  };
  // Chuẩn hóa ASCII trước khi gán HTTP header để tránh lỗi ByteString khi giá trị có ký tự Unicode
  const cleanSessionId = sanitizeAsciiHeaderId(sessionId, 128);
  if (cleanSessionId) {
    headers["X-Session-Id"] = cleanSessionId;
  }
  const cleanUserId = sanitizeAsciiHeaderId(userId, 96);
  if (cleanUserId) {
    headers["X-User-Id"] = cleanUserId;
  }
  if (ephemeral) {
    headers["X-Muse-Ephemeral"] = "1";
  }

  const body = {
    model: provider.model,
    messages,
    stream: true,
    temperature,
  };
  if (cleanUserId) {
    body.user = cleanUserId;
  }

  return { headers, body };
}

/**
 * Gọi endpoint OpenAI-compatible có bật streaming.
 * @param {Object} provider Cấu hình `{ baseUrl, apiKey, model }`.
 * @param {Object} options `{ messages, sessionId, userId, temperature, ephemeral, signal }`.
 * @returns {Promise<Response>}
 */
async function requestProviderStream(
  provider,
  { messages, sessionId, userId, temperature, ephemeral = false, signal }
) {
  const { headers, body } = buildChatCompletionRequest(provider, {
    messages,
    sessionId,
    userId,
    temperature,
    ephemeral,
  });

  return fetch(`${provider.baseUrl}/chat/completions`, {
    method: "POST",
    headers,
    signal,
    body: JSON.stringify(body),
  });
}

/**
 * Thực thi yêu cầu chat completion dạng SSE streaming kèm cơ chế dự phòng tự động.
 * Trả về `ReadableStream` phát các sự kiện: `token`, `reasoning`, `done`, `error`.
 * @param {Object} params `{ messages, sessionId, userId, temperature, ephemeral, signal, env }`.
 * @returns {Promise<ReadableStream<Uint8Array>>}
 */
export async function streamChatCompletion({
  messages,
  sessionId = "",
  userId = "",
  temperature = 0.4,
  ephemeral = false,
  signal,
  env = process.env,
}) {
  const { primary, fallback } = resolveAiConfig(env);
  if (!primary && !fallback) {
    const err = new Error("Chưa cấu hình AI_BASE_URL và AI_API_KEY trên máy chủ.");
    err.statusCode = 503;
    throw err;
  }

  const providers = [primary, fallback].filter(Boolean);
  for (const provider of providers) {
    if (!isValidHttpUrl(provider.baseUrl)) {
      const err = new Error(
        "Cấu hình AI_BASE_URL không hợp lệ (phải bắt đầu bằng https:// hoặc http://). Hãy kiểm tra lại biến môi trường trên Vercel/.env.local."
      );
      err.statusCode = 500;
      throw err;
    }
  }
  let upstreamResponse = null;
  let lastError = null;

  for (let i = 0; i < providers.length; i += 1) {
    const provider = providers[i];
    try {
      const res = await requestProviderStream(provider, {
        messages,
        sessionId,
        userId,
        temperature,
        ephemeral,
        signal,
      });

      if (res.ok && res.body) {
        upstreamResponse = res;
        break;
      }

      const detail = await res.text().catch(() => "");
      lastError = new Error(
        `Máy chủ AI trả lỗi HTTP ${res.status}${detail ? `: ${detail.slice(0, 200)}` : ""}`
      );
      lastError.statusCode = res.status >= 500 ? 502 : res.status;

      // Chỉ chuyển sang nhà cung cấp dự phòng khi lỗi phía máy chủ (5xx)
      if (res.status < 500 && i < providers.length - 1) {
        break;
      }
    } catch (e) {
      if (signal?.aborted) throw e;
      lastError = e;
    }
  }

  if (!upstreamResponse) {
    const err = lastError || new Error("Không thể kết nối tới máy chủ AI.");
    if (!err.statusCode) err.statusCode = 502;
    throw err;
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstreamResponse.body.getReader();

  return new ReadableStream({
    async start(controller) {
      let buffer = "";
      let sentDone = false;
      let sentError = false;
      let hasOutput = false;

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || "";

          for (const line of lines) {
            const parsed = parseSseLine(line);
            if (!parsed) continue;
            if (parsed.error) {
              controller.enqueue(
                encodeSseEvent(encoder, { type: "error", message: parsed.error })
              );
              sentError = true;
              continue;
            }
            if (parsed.done) {
              if (!sentDone && !sentError && hasOutput) {
                controller.enqueue(encodeSseEvent(encoder, { type: "done" }));
                sentDone = true;
              }
              continue;
            }
            if (parsed.reasoning) {
              hasOutput = true;
              controller.enqueue(
                encodeSseEvent(encoder, { type: "reasoning", text: parsed.reasoning })
              );
            }
            if (parsed.content) {
              hasOutput = true;
              controller.enqueue(
                encodeSseEvent(encoder, { type: "token", text: parsed.content })
              );
            }
          }
        }

        // Xử lý phần dữ liệu còn sót lại trong bộ đệm nếu luồng kết thúc không có dấu xuống dòng
        if (buffer.trim()) {
          const parsed = parseSseLine(buffer);
          if (parsed?.error) {
            controller.enqueue(
              encodeSseEvent(encoder, { type: "error", message: parsed.error })
            );
            sentError = true;
          } else if (parsed && !parsed.done) {
            if (parsed.reasoning) {
              hasOutput = true;
              controller.enqueue(
                encodeSseEvent(encoder, { type: "reasoning", text: parsed.reasoning })
              );
            }
            if (parsed.content) {
              hasOutput = true;
              controller.enqueue(
                encodeSseEvent(encoder, { type: "token", text: parsed.content })
              );
            }
          }
        }

        if (!sentError && !hasOutput) {
          controller.enqueue(
            encodeSseEvent(encoder, {
              type: "error",
              message:
                "Máy chủ AI kết thúc luồng nhưng không trả về nội dung. Vui lòng thử gửi lại.",
            })
          );
          sentError = true;
        } else if (!sentDone && !sentError) {
          controller.enqueue(encodeSseEvent(encoder, { type: "done" }));
        }
      } catch (err) {
        if (!signal?.aborted) {
          controller.enqueue(
            encodeSseEvent(encoder, {
              type: "error",
              message: err?.message || "Mất kết nối trong khi nhận phản hồi từ AI.",
            })
          );
        }
      } finally {
        try {
          reader.releaseLock();
        } catch {
          // Bỏ qua nếu reader đã được giải phóng
        }
        controller.close();
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });
}
