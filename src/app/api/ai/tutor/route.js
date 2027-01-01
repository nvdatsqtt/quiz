import { NextResponse } from "next/server";
import { buildAiUserIdentity, streamChatCompletion } from "@/lib/aiClient";
import { buildTutorMessages, summarizeTheoryForPrompt } from "@/lib/aiPrompts";
import { getTopicTheory } from "@/data/mmt-curriculum";
import { loadCurriculumFromDb } from "@/lib/theoryServer";
import { normalizeQuestionWriteChoices, invalidQuestionRequest, questionApiError } from "@/lib/questionApiUtils";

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
    const isAnswered = Boolean(body?.isAnswered);
    const { options, answer: correctAnswer, optionIdMapping } = normalizeQuestionWriteChoices(body, {
      allowEmpty: true, allowMissingCorrect: !isAnswered, allowNewIds: false,
    });
    if (Object.hasOwn(body || {}, "selectedOption")) {
      throw invalidQuestionRequest("Ứng dụng cũ chưa gửi ID lựa chọn. Hãy tải lại.", "QUESTION_API_VERSION_REQUIRED");
    }
    const selectedId = body?.selected_option_id;
    const selectedIndex = selectedId == null ? -1 : optionIdMapping.indexOf(selectedId);
    if (selectedId != null && selectedIndex < 0) throw invalidQuestionRequest("ID lựa chọn không tồn tại trong câu hỏi.");
    const selectedOption = isAnswered && selectedIndex >= 0 ? options[selectedIndex] : "";
    const hintText = String(body?.hintText || "").trim();
    const history = Array.isArray(body?.history) ? body.history : [];
    const userMessage = String(body?.userMessage || "").trim();
    const username = String(body?.username || "anon").trim() || "anon";
    const fullName = String(body?.fullName || "").trim();
    const sessionEpoch = String(body?.sessionEpoch || "0").trim().slice(0, 32) || "0";
    const identity = buildAiUserIdentity(username, fullName);

    if (!question || !userMessage) {
      return NextResponse.json(
        { error: "Thiếu nội dung câu hỏi hoặc câu hỏi gửi AI." },
        { status: 400 }
      );
    }

    // Ưu tiên nạp giáo trình chuẩn hóa từ Turso DB (fallback về tĩnh nếu chưa seed)
    const { curriculum } = await loadCurriculumFromDb(subject);
    const theoryEntry = curriculum ? getTopicTheory(curriculum, chapter, topic) : null;
    const theorySummary = summarizeTheoryForPrompt(theoryEntry);

    const messages = buildTutorMessages({
      subject,
      username: identity.username,
      fullName: identity.fullName,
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

    // Gắn sessionEpoch để khi xóa lịch sử chat thì upstream AI cũng mở phiên ngữ cảnh mới sạch hoàn toàn
    const sessionId = `quiz-tutor-${identity.userId || username}-${questionId || "q"}-${sessionEpoch}`;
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
    if (error?.code?.startsWith("QUESTION_")) return questionApiError(error, "Lỗi định dạng phương án AI Gia sư:");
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
