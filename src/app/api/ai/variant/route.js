import { NextResponse } from "next/server";
import { buildAiUserIdentity, streamChatCompletion } from "@/lib/aiClient";
import {
  buildVariantQuestionMessages,
  parseVariantQuestionJson,
} from "@/lib/aiPrompts";

export const dynamic = "force-dynamic";

/**
 * API POST /api/ai/variant
 * Sinh 1 câu hỏi trắc nghiệm biến thể qua luồng SSE (tránh timeout 10s của Vercel Hobby).
 * Cho phép mọi học viên đã đăng nhập sử dụng để chống học vẹt.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const subject = String(body?.subject || "").trim();
    const chapter = String(body?.chapter || "").trim();
    const topic = String(body?.topic || "").trim();
    const question = String(body?.question || "").trim();
    const options = Array.isArray(body?.options) ? body.options : [];
    const correctAnswer = String(body?.correctAnswer || "").trim();
    const hintText = String(body?.hintText || "").trim();
    const qType = String(body?.qType || "theory").trim();
    const username = String(body?.username || "guest").trim();
    const fullName = String(body?.fullName || "").trim();
    const identity = buildAiUserIdentity(username, fullName);

    if (!question) {
      return NextResponse.json(
        { error: "Thiếu nội dung câu hỏi gốc để sinh biến thể." },
        { status: 400 }
      );
    }

    const messages = buildVariantQuestionMessages({
      subject,
      username: identity.username,
      fullName: identity.fullName,
      chapter,
      topic,
      question,
      options,
      correctAnswer,
      hintText,
      qType,
    });

    const upstreamStream = await streamChatCompletion({
      messages,
      sessionId: `quiz-variant-${identity.userId || username}-${Date.now()}`,
      userId: identity.userId,
      temperature: 0.45,
      ephemeral: true,
      signal: request.signal,
    });

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const reader = upstreamStream.getReader();

    const wrappedStream = new ReadableStream({
      async start(controller) {
        let buffer = "";
        let fullText = "";
        let chunkCount = 0;

        const sendEvent = (payload) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        };

        try {
          sendEvent({ type: "progress", chars: 0 });
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() || "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const raw = trimmed.slice(5).trim();
              if (!raw) continue;
              try {
                const evt = JSON.parse(raw);
                if (evt.type === "token" && evt.text) {
                  fullText += evt.text;
                  chunkCount += 1;
                  if (chunkCount % 6 === 0) {
                    sendEvent({ type: "progress", chars: fullText.length });
                  }
                } else if (evt.type === "error") {
                  sendEvent({ type: "error", message: evt.message || "Lỗi khi AI sinh câu biến thể." });
                  return;
                }
              } catch {
                // Bỏ qua chunk không hợp lệ
              }
            }
          }

          const variant = parseVariantQuestionJson(fullText);
          if (!variant) {
            sendEvent({
              type: "error",
              message: "AI không trả về câu hỏi biến thể hợp lệ. Bạn hãy bấm Sinh câu khác để thử lại.",
            });
            return;
          }

          sendEvent({ type: "variant", data: variant });
          sendEvent({ type: "done" });
        } catch (err) {
          if (!request.signal?.aborted) {
            sendEvent({
              type: "error",
              message: err?.message || "Mất kết nối khi AI sinh câu hỏi biến thể.",
            });
          }
        } finally {
          try {
            reader.releaseLock();
          } catch {
            // Bỏ qua nếu reader đã đóng
          }
          controller.close();
        }
      },
      cancel() {
        reader.cancel().catch(() => {});
      },
    });

    return new Response(wrappedStream, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    const status = Number(error?.statusCode) || 500;
    console.error("[API POST /api/ai/variant Error]:", error?.message || error);
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Chưa cấu hình khóa AI trên máy chủ (AI_BASE_URL / AI_API_KEY)."
            : error?.message || "Không thể yêu cầu AI sinh câu hỏi biến thể.",
      },
      { status }
    );
  }
}
