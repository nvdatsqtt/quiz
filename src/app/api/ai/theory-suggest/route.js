import { NextResponse } from "next/server";
import { verifyAdminActor } from "@/lib/adminAuth";
import { buildAiUserIdentity, streamChatCompletion } from "@/lib/aiClient";
import {
  buildTheoryEditSuggestionMessages,
  parseTheorySuggestionJson,
} from "@/lib/aiPrompts";
import { applyTheoryPatch } from "@/lib/theorySync";

export const dynamic = "force-dynamic";

/**
 * API POST /api/ai/theory-suggest
 * Chỉ Admin được gọi. Sử dụng luồng SSE từ LLM để tránh timeout 10s của Vercel Hobby,
 * gom token và phát sự kiện `suggestion` chứa JSON đã kiểm tra ở cuối luồng.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const actorUsername = String(body?.actorUsername || "").trim();
    const actorRole = String(body?.actorRole || "").trim();

    const auth = await verifyAdminActor(actorUsername, actorRole);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const subject = String(body?.subject || "").trim();
    const chapter = String(body?.chapter || "").trim();
    const topicData = body?.topicData && typeof body.topicData === "object" ? body.topicData : null;
    const instruction = String(body?.instruction || "").trim();
    const chatContext = String(body?.chatContext || "").trim();

    if (!topicData?.topic) {
      return NextResponse.json(
        { error: "Thiếu dữ liệu chuyên đề lý thuyết để AI đề xuất chỉnh sửa." },
        { status: 400 }
      );
    }

    const messages = buildTheoryEditSuggestionMessages({
      subject,
      chapter,
      topicData,
      instruction,
      chatContext,
    });

    const identity = buildAiUserIdentity(auth.actor.username);
    const upstreamStream = await streamChatCompletion({
      messages,
      sessionId: `quiz-theory-edit-${identity.userId || auth.actor.username}-${Date.now()}`,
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
                  sendEvent({ type: "error", message: evt.message || "Lỗi khi AI tạo bản nháp." });
                  return;
                }
              } catch {
                // Bỏ qua chunk không hợp lệ
              }
            }
          }

          const parsed = parseTheorySuggestionJson(fullText);
          if (!parsed) {
            sendEvent({
              type: "error",
              message: "AI không trả về định dạng JSON hợp lệ. Bạn hãy thử yêu cầu cụ thể hơn.",
            });
            return;
          }

          const patched = applyTheoryPatch(topicData, parsed);
          if (!patched.diffs || patched.diffs.length === 0) {
            sendEvent({
              type: "error",
              message: "AI không đề xuất thay đổi nào khác với nội dung hiện tại. Bạn hãy nêu yêu cầu cụ thể hơn.",
            });
            return;
          }

          sendEvent({ type: "suggestion", data: patched });
          sendEvent({ type: "done" });
        } catch (err) {
          if (!request.signal?.aborted) {
            sendEvent({
              type: "error",
              message: err?.message || "Mất kết nối khi AI đề xuất chỉnh sửa.",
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
    console.error("[API POST /api/ai/theory-suggest Error]:", error?.message || error);
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Chưa cấu hình khóa AI trên máy chủ (AI_BASE_URL / AI_API_KEY)."
            : error?.message || "Không thể yêu cầu AI đề xuất sửa lý thuyết.",
      },
      { status }
    );
  }
}
