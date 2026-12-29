import { NextResponse } from "next/server";
import { buildAiUserIdentity, streamChatCompletion } from "@/lib/aiClient";
import { buildFeynmanEvalMessages, parseFeynmanEvalJson } from "@/lib/aiPrompts";

export const dynamic = "force-dynamic";

/**
 * API POST /api/ai/feynman
 * Chấm độ hiểu sâu khi học viên tự diễn đạt lại kiến thức bằng lời của mình (SSE streaming).
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const subject = String(body?.subject || "").trim();
    const title = String(body?.title || "").trim();
    const referenceContent = String(body?.referenceContent || "").trim();
    const userExplanation = String(body?.userExplanation || "").trim();
    const username = String(body?.username || "guest").trim();
    const fullName = String(body?.fullName || "").trim();
    const identity = buildAiUserIdentity(username, fullName);

    if (userExplanation.length < 10) {
      return NextResponse.json(
        { error: "Hãy nhập lời giải thích ít nhất 10 ký tự để AI chấm độ hiểu sâu." },
        { status: 400 }
      );
    }

    const messages = buildFeynmanEvalMessages({
      subject,
      username: identity.username,
      fullName: identity.fullName,
      title,
      referenceContent,
      userExplanation,
    });

    const upstreamStream = await streamChatCompletion({
      messages,
      sessionId: `quiz-feynman-${identity.userId || username}-${Date.now()}`,
      userId: identity.userId,
      temperature: 0.25,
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
                  sendEvent({ type: "error", message: evt.message || "Lỗi khi chấm bài Feynman." });
                  return;
                }
              } catch {
                // Bỏ qua chunk không hợp lệ
              }
            }
          }

          const evaluation = parseFeynmanEvalJson(fullText);
          if (!evaluation) {
            sendEvent({
              type: "error",
              message: "AI không trả về kết quả chấm hợp lệ. Bạn hãy thử bấm chấm lại.",
            });
            return;
          }

          sendEvent({ type: "evaluation", data: evaluation });
          sendEvent({ type: "done" });
        } catch (err) {
          if (!request.signal?.aborted) {
            sendEvent({
              type: "error",
              message: err?.message || "Mất kết nối khi chấm hiểu sâu Feynman.",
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
    console.error("[API POST /api/ai/feynman Error]:", error?.message || error);
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Chưa cấu hình khóa AI trên máy chủ (AI_BASE_URL / AI_API_KEY)."
            : error?.message || "Không thể gọi AI chấm hiểu sâu.",
      },
      { status }
    );
  }
}
