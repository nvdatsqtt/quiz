import { NextResponse } from "next/server";
import { buildAiUserIdentity, streamChatCompletion } from "@/lib/aiClient";
import { buildAssessmentAnalysisMessages } from "@/lib/aiPrompts";

export const dynamic = "force-dynamic";

/**
 * API POST /api/ai/assessment
 * Phân tích trực tiếp báo cáo đánh giá năng lực học tập và trả về luồng SSE.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const subject = String(body?.subject || "").trim();
    const username = String(body?.username || "").trim();
    const fullName = String(body?.fullName || "").trim();
    const identity = buildAiUserIdentity(username, fullName);
    const markdownReport = String(body?.markdownReport || "").trim();
    const shortPrompt = String(body?.shortPrompt || "").trim();

    if (!markdownReport) {
      return NextResponse.json(
        { error: "Thiếu dữ liệu báo cáo đánh giá để phân tích." },
        { status: 400 }
      );
    }

    const messages = buildAssessmentAnalysisMessages({
      subject,
      username: identity.username,
      fullName: identity.fullName,
      markdownReport,
      shortPrompt,
    });

    const sessionId = `quiz-assessment-${identity.userId || "anon"}`;
    const stream = await streamChatCompletion({
      messages,
      sessionId,
      userId: identity.userId,
      temperature: 0.3,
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
    console.error("[API POST /api/ai/assessment Error]:", error?.message || error);
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Chưa cấu hình khóa AI trên máy chủ (AI_BASE_URL / AI_API_KEY)."
            : error?.message || "Không thể phân tích báo cáo bằng AI lúc này.",
      },
      { status }
    );
  }
}
