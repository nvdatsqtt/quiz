import { NextResponse } from "next/server";
import { streamChatCompletion } from "@/lib/aiClient";
import { buildTutorMessages, summarizeTheoryForPrompt } from "@/lib/aiPrompts";
import { getCurriculumForSubject, getTopicTheory } from "@/data/mmt-curriculum";

export const dynamic = "force-dynamic";

/**
 * API POST /api/ai/tutor
 * Trả về luồng SSE từ AI Gia sư gắn ngữ cảnh câu hỏi, gợi ý và lý thuyết chuyên đề.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const subject = String(body?.subject || "").trim();
    const questionId = String(body?.questionId || "").trim();
    const chapter = String(body?.chapter || "").trim();
    const topic = String(body?.topic || "").trim();
    const question = String(body?.question || "").trim();
    const options = Array.isArray(body?.options) ? body.options : [];
    const correctAnswer = String(body?.correctAnswer || "").trim();
    const selectedOption = String(body?.selectedOption || "").trim();
    const isAnswered = Boolean(body?.isAnswered);
    const hintText = String(body?.hintText || "").trim();
    const history = Array.isArray(body?.history) ? body.history : [];
    const userMessage = String(body?.userMessage || "").trim();
    const username = String(body?.username || "anon").trim() || "anon";

    if (!question || !userMessage) {
      return NextResponse.json(
        { error: "Thiếu nội dung câu hỏi hoặc câu hỏi gửi AI." },
        { status: 400 }
      );
    }

    // Tự động tra cứu tóm tắt lý thuyết liên quan nếu môn học có giáo trình tích hợp
    const curriculum = getCurriculumForSubject(subject);
    const theoryEntry = curriculum ? getTopicTheory(curriculum, chapter, topic) : null;
    const theorySummary = summarizeTheoryForPrompt(theoryEntry);

    const messages = buildTutorMessages({
      subject,
      question,
      options,
      correctAnswer: isAnswered ? correctAnswer : "",
      selectedOption,
      isAnswered,
      hintText: isAnswered ? hintText : "",
      theorySummary,
      history,
      userMessage,
    });

    const sessionId = `quiz-tutor-${username}-${questionId || "q"}`;
    const stream = await streamChatCompletion({
      messages,
      sessionId,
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
    console.error("[API POST /api/ai/tutor Error]:", error?.message || error);
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Chưa cấu hình khóa AI trên máy chủ (AI_BASE_URL / AI_API_KEY)."
            : error?.message || "Không thể kết nối AI Gia sư lúc này.",
      },
      { status }
    );
  }
}
