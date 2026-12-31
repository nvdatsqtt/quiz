import { NextResponse } from "next/server";
import { buildAiUserIdentity, sanitizeAsciiHeaderId, streamChatCompletion } from "@/lib/aiClient";
import { buildTheoryTutorMessages } from "@/lib/aiPrompts";

export const dynamic = "force-dynamic";

/**
 * API POST /api/ai/theory-tutor
 * Hỏi đáp AI Gia sư ngay trong màn hình Lý thuyết & Công thức (SSE Streaming).
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const subject = String(body?.subject || "").trim();
    const chapter = String(body?.chapter || "").trim();
    const topicData = body?.topicData && typeof body.topicData === "object" ? body.topicData : null;
    const history = Array.isArray(body?.history) ? body.history : [];
    const userMessage = String(body?.userMessage || "").trim();
    const username = String(body?.username || "anon").trim() || "anon";
    const fullName = String(body?.fullName || "").trim();
    const sessionEpoch = String(body?.sessionEpoch || "0").trim().slice(0, 32) || "0";
    const identity = buildAiUserIdentity(username, fullName);

    if (!topicData?.topic || !userMessage) {
      return NextResponse.json(
        { error: "Thiếu thông tin chuyên đề lý thuyết hoặc câu hỏi gửi AI." },
        { status: 400 }
      );
    }

    const messages = buildTheoryTutorMessages({
      subject,
      username: identity.username,
      fullName: identity.fullName,
      chapter,
      topicData,
      history,
      userMessage,
    });

    // Chuẩn hóa ASCII từng đoạn và đặt giới hạn độ dài để không lỗi ByteString và không cắt mất sessionEpoch
    const safeUser = identity.userId || sanitizeAsciiHeaderId(username, 32) || "anon";
    const safeChapter = sanitizeAsciiHeaderId(chapter, 36) || "ch";
    const safeTopic = sanitizeAsciiHeaderId(topicData.topic, 40) || "topic";
    const sessionId = `quiz-theory-${safeUser}-${safeChapter}-${safeTopic}-${sessionEpoch}`;
    const stream = await streamChatCompletion({
      messages,
      sessionId,
      userId: identity.userId,
      temperature: 0.4,
      signal: request.signal,
    });

    return new Response(stream, {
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
    console.error("[API POST /api/ai/theory-tutor Error]:", error?.message || error);
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Chưa cấu hình khóa AI trên máy chủ (AI_BASE_URL / AI_API_KEY)."
            : error?.message || "Không thể kết nối AI trong phần Lý thuyết.",
      },
      { status }
    );
  }
}
