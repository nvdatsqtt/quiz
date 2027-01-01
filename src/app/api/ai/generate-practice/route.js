import { randomUUID } from "node:crypto";
import { createCustomQuizQuestions } from "@/lib/customQuizIdentity";
import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { buildAiUserIdentity, streamChatCompletion } from "@/lib/aiClient";
import {
  buildTargetedPracticeMessages,
  parseTargetedPracticeJson,
} from "@/lib/aiPrompts";
import { loadUserLearningReport } from "@/lib/learningAnalyticsServer";

export const dynamic = "force-dynamic";

const FOCUS_LABELS = {
  all_weak: "Tất cả phần chưa tốt (Sai dai dẳng + Nắm chưa chắc)",
  persistent_weak: "Các câu Sai dai dẳng",
  fragile: "Các câu Nắm chưa chắc / Đúng rồi lại sai",
  topics: "Chuyên đề tự chọn",
};

/**
 * API POST /api/ai/generate-practice
 * Sinh bộ câu hỏi trắc nghiệm mới bám sát đúng điểm yếu của người dùng qua luồng SSE,
 * sau đó tự động lưu thành Bộ đề ôn cá nhân vào bảng `user_custom_quizzes`.
 */
export async function POST(request) {
  try {
    await initDb();
    const body = await request.json();
    const username = String(body?.username || "").trim();
    const fullName = String(body?.fullName || "").trim();
    const subject = String(body?.subject || "").trim();
    const focusMode = String(body?.focusMode || "all_weak").trim();
    const selectedTopics = Array.isArray(body?.selectedTopics)
      ? body.selectedTopics.map((t) => String(t || "").trim()).filter(Boolean)
      : [];
    const questionCount = Math.min(12, Math.max(3, Math.round(Number(body?.questionCount) || 5)));
    const style = ["mixed", "calculation", "theory"].includes(body?.style)
      ? body.style
      : "mixed";
    const customNote = String(body?.customNote || "").trim().slice(0, 400);

    if (!username || !subject || subject.toLowerCase() === "all") {
      return NextResponse.json(
        { error: "Vui lòng chọn một môn học cụ thể để tạo bộ đề ôn trọng tâm." },
        { status: 400 }
      );
    }

    const identity = buildAiUserIdentity(username, fullName);
    const { report } = await loadUserLearningReport({ username, subject });

    let weakExamples = report.persistentWeakQuestions || [];
    let fragileExamples = report.fragileQuestions || [];
    let targetTopics = selectedTopics;

    if (focusMode === "persistent_weak") {
      fragileExamples = [];
    } else if (focusMode === "fragile") {
      weakExamples = [];
    } else if (focusMode === "topics" && selectedTopics.length > 0) {
      const topicSet = new Set(selectedTopics.map((t) => t.toLowerCase()));
      weakExamples = weakExamples.filter((q) => topicSet.has(String(q.topic || "").toLowerCase()));
      fragileExamples = fragileExamples.filter((q) => topicSet.has(String(q.topic || "").toLowerCase()));
    }

    if (targetTopics.length === 0) {
      const derived = [
        ...weakExamples.map((q) => q.topic),
        ...fragileExamples.map((q) => q.topic),
      ].filter(Boolean);
      targetTopics = [...new Set(derived)].slice(0, 5);
    }

    const aiQuestions = (report.aiConfusionSummary || [])
      .flatMap((item) => item.recentQuestions || [])
      .slice(0, 6);

    const focusLabel =
      focusMode === "topics" && selectedTopics.length > 0
        ? `Chuyên đề: ${selectedTopics.join(", ")}`
        : FOCUS_LABELS[focusMode] || FOCUS_LABELS.all_weak;

    const messages = buildTargetedPracticeMessages({
      subject,
      username: identity.username || username,
      fullName: identity.fullName,
      focusLabel,
      targetTopics,
      weakExamples,
      fragileExamples,
      aiQuestions,
      questionCount,
      style,
      customNote,
    });

    const upstreamStream = await streamChatCompletion({
      messages,
      sessionId: `quiz-practice-${identity.userId || "anon"}-${Date.now()}`,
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
                  sendEvent({ type: "error", message: evt.message || "Lỗi khi AI sinh bộ đề." });
                  return;
                }
              } catch {
                // Bỏ qua chunk JSON lỗi
              }
            }
          }

          const parsedQuiz = parseTargetedPracticeJson(fullText);
          const questions = parsedQuiz && createCustomQuizQuestions(parsedQuiz.questions, randomUUID);
          if (!questions || questions.length !== questionCount) {
            sendEvent({
              type: "error",
              message: "AI chưa trả về bộ câu hỏi hợp lệ. Bạn hãy thử bấm Tạo bộ đề lại nhé.",
            });
            return;
          }

          const quizId = `cq-${randomUUID()}`;
          const nowIso = new Date().toISOString();
          const criteria = {
            focusMode,
            focusLabel,
            selectedTopics: targetTopics,
            questionCount: questions.length,
            style,
          };

          await client.execute({
            sql: `INSERT INTO user_custom_quizzes
                  (id, username, subject, title, focus_summary, source_criteria_json, questions_json, attempts_count, best_score_pct, last_score_pct, last_practiced_at, created_at, updated_at)
                  VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 0, '', ?, ?);`,
            args: [
              quizId,
              username,
              subject,
              parsedQuiz.title,
              parsedQuiz.focusSummary || focusLabel,
              JSON.stringify(criteria),
              JSON.stringify(questions),
              nowIso,
              nowIso,
            ],
          });

          sendEvent({
            type: "quiz",
            data: {
              id: quizId,
              username,
              subject,
              title: parsedQuiz.title,
              focusSummary: parsedQuiz.focusSummary || focusLabel,
              sourceCriteria: criteria,
              questionCount: questions.length,
              questions,
              identityStatus: "ready",
              attemptsCount: 0,
              bestScorePct: 0,
              lastScorePct: 0,
              lastPracticedAt: "",
              createdAt: nowIso,
              updatedAt: nowIso,
            },
          });
          sendEvent({ type: "done" });
        } catch (err) {
          if (!request.signal?.aborted) {
            sendEvent({
              type: "error",
              message: err?.message || "Mất kết nối trong khi AI tạo bộ đề.",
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
    console.error("[API POST /api/ai/generate-practice Error]:", error?.message || error);
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Chưa cấu hình khóa AI trên máy chủ (AI_BASE_URL / AI_API_KEY)."
            : error?.message || "Không thể tạo bộ đề ôn trọng tâm lúc này.",
      },
      { status }
    );
  }
}
