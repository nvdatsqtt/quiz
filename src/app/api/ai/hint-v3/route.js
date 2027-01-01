import { NextResponse } from "next/server";
import { buildAiUserIdentity, streamChatCompletion } from "@/lib/aiClient";
import { buildHintV3Messages, parseHintV3Json } from "@/lib/aiPrompts";
import { normalizeQuestionWriteChoices, questionApiError } from "@/lib/questionApiUtils";

export const dynamic = "force-dynamic";

/**
 * API POST /api/ai/hint-v3
 * Sinh gợi ý giải thích chuẩn Hint v3 cho đủ các phương án thông qua luồng SSE.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const subject = String(body?.subject || "").trim();
    const question = String(body?.question || "").trim();
    const { options, answer: correctAnswer } = normalizeQuestionWriteChoices(body);
    const username = String(body?.username || "").trim();
    const identity = buildAiUserIdentity(username);

    if (!question || options.length < 2 || options.some((o) => !o)) {
      return NextResponse.json(
        { error: "Cần đầy đủ nội dung câu hỏi và các phương án trước khi nhờ AI tạo Hint v3." },
        { status: 400 }
      );
    }

    const messages = buildHintV3Messages({ subject, question, options, correctAnswer });
    const upstreamStream = await streamChatCompletion({
      messages,
      sessionId: `quiz-hintv3-${identity.userId || "anon"}-${Date.now()}`,
      userId: identity.userId,
      temperature: 0.3,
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
                  sendEvent({ type: "error", message: evt.message || "Lỗi khi AI tạo Hint v3." });
                  return;
                }
              } catch {
                // Bỏ qua chunk không hợp lệ
              }
            }
          }

          const parsed = parseHintV3Json(fullText, options.length);
          if (!parsed) {
            sendEvent({
              type: "error",
              message: "AI không trả về đủ gợi ý hợp lệ cho các phương án. Bạn hãy thử bấm lại.",
            });
            return;
          }

          sendEvent({ type: "hints", data: parsed });
          sendEvent({ type: "done" });
        } catch (err) {
          if (!request.signal?.aborted) {
            sendEvent({
              type: "error",
              message: err?.message || "Mất kết nối khi AI tạo Hint v3.",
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
    if (error?.code?.startsWith("QUESTION_")) return questionApiError(error, "Lỗi định dạng phương án Hint v3:");
    const status = Number(error?.statusCode) || 500;
    console.error("[API POST /api/ai/hint-v3 Error]:", error?.message || error);
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Chưa cấu hình khóa AI trên máy chủ (AI_BASE_URL / AI_API_KEY)."
            : error?.message || "Không thể yêu cầu AI tạo Hint v3.",
      },
      { status }
    );
  }
}
