import { NextResponse } from "next/server";
import { buildAiUserIdentity, streamChatCompletion } from "@/lib/aiClient";
import { buildGlobalCoachMessages } from "@/lib/aiPrompts";
import { loadUserLearningReport } from "@/lib/learningAnalyticsServer";

export const dynamic = "force-dynamic";

/**
 * API POST /api/ai/coach
 * Chatbot Tổng (AI Coach) không gắn với câu hỏi cụ thể.
 * Tự nạp hồ sơ năng lực thực tế của tài khoản từ Turso DB (chuỗi đúng/sai/tái sai + lịch sử hỏi AI)
 * và trả về luồng SSE streaming.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const username = String(body?.username || "").trim();
    const fullName = String(body?.fullName || "").trim();
    const subject = String(body?.subject || "all").trim() || "all";
    const userMessage = String(body?.userMessage || "").trim();
    const history = Array.isArray(body?.history) ? body.history : [];

    if (!username || !userMessage) {
      return NextResponse.json(
        { error: "Thiếu username hoặc nội dung câu hỏi." },
        { status: 400 }
      );
    }

    const identity = buildAiUserIdentity(username, fullName);
    const { report } = await loadUserLearningReport({ username, subject });

    const messages = buildGlobalCoachMessages({
      subject,
      username: identity.username || username,
      fullName: identity.fullName,
      learningSummaryMarkdown: report.markdownSummary,
      history,
      userMessage,
    });

    const subjSlug = subject
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 32) || "all";
    const sessionId = `quiz-coach-${identity.userId || "anon"}-${subjSlug}`;

    const stream = await streamChatCompletion({
      messages,
      sessionId,
      userId: identity.userId,
      temperature: 0.35,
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
    console.error("[API POST /api/ai/coach Error]:", error?.message || error);
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Chưa cấu hình khóa AI trên máy chủ (AI_BASE_URL / AI_API_KEY)."
            : error?.message || "Không thể kết nối AI Coach lúc này.",
      },
      { status }
    );
  }
}
