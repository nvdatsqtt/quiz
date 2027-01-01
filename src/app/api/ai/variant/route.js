import crypto from "node:crypto";
import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { buildAiUserIdentity, streamChatCompletion } from "@/lib/aiClient";
import {
  buildVariantQuestionMessages,
  parseVariantQuestionJson,
} from "@/lib/aiPrompts";
import { buildHintV3FromVariant } from "@/lib/questionGroupUtils";
import { createQuestionRevision } from "@/lib/questionRevisionStore";
import { questionIdentityFields } from "@/lib/questionApiUtils";

export const dynamic = "force-dynamic";

/**
 * API POST /api/ai/variant
 * Sinh 1 câu hỏi trắc nghiệm biến thể qua luồng SSE (tránh timeout 10s của Vercel Hobby).
 * Ngay khi AI trả về câu hỏi hợp lệ, tự động lưu vào Turso DB cùng nhóm (`parent_question_id`)
 * với câu đại diện gốc để học viên luyện lại nhiều lần và phục vụ thống kê hiểu thực chất.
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
    const questionId = String(body?.questionId || "").trim();
    const parentQuestionId = String(body?.parentQuestionId || "").trim();
    const existingStems = Array.isArray(body?.existingStems) ? body.existingStems : [];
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
      existingStems,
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
              message: "AI không trả về câu hỏi biến thể hợp lệ. Bạn hãy bấm Tạo thêm để thử lại.",
            });
            return;
          }

          // Tự động lưu câu biến thể mới vào Turso DB cùng nhóm với câu đại diện gốc
          let savedQuestion = null;
          let saved = false;
          const rootCandidateId = parentQuestionId || questionId;
          if (rootCandidateId) {
            try {
              await initDb();
              const rootRes = await client.execute({
                sql: `SELECT id, subject_id, chapter, topic, difficulty, source_tier, q_type, concept_tag, theory_refs, parent_question_id
                      FROM questions
                      WHERE id = ?
                      LIMIT 1`,
                args: [rootCandidateId],
              });
              const rootRow = rootRes.rows[0];
              if (rootRow) {
                const trueRootId = rootRow.parent_question_id
                  ? String(rootRow.parent_question_id)
                  : String(rootRow.id);
                const newId = crypto.randomUUID();
                const hintJson = buildHintV3FromVariant(variant);
                const answerText = variant.options[variant.answerIndex];
                const externalKey = `mmt-var-live-${trueRootId.slice(0, 8)}-${Date.now().toString(36)}`;
                const theoryRefsStr = String(rootRow.theory_refs || "[]");
                let parsedTheoryRefs = [];
                try {
                  parsedTheoryRefs = JSON.parse(theoryRefsStr);
                  if (!Array.isArray(parsedTheoryRefs)) parsedTheoryRefs = [];
                } catch {
                  parsedTheoryRefs = [];
                }

                const created = await createQuestionRevision(client, {
                  id: newId,
                  patch: {
                    subject_id: String(rootRow.subject_id),
                    question: variant.question,
                    options: variant.options,
                    answer: answerText,
                    hint_text: hintJson,
                    hint_status: "done",
                    hint_updated_by: "muse-variant-ai",
                    chapter: String(rootRow.chapter || chapter),
                    topic: String(rootRow.topic || topic),
                    difficulty: String(rootRow.difficulty || "medium"),
                    source_tier: String(rootRow.source_tier || "tier1"),
                    q_type: String(rootRow.q_type || qType),
                    external_key: externalKey,
                    images: [],
                    theory_refs: parsedTheoryRefs,
                    question_role: "variant",
                    parent_question_id: trueRootId,
                    concept_tag: String(rootRow.concept_tag || ""),
                  },
                });

                savedQuestion = {
                  id: newId,
                  question: variant.question,
                  options: variant.options,
                  answer: answerText,
                  hint_text: hintJson,
                  hint_status: "done",
                  hint_pending_text: null,
                  hint_updated_by: "muse-variant-ai",
                  chapter: String(rootRow.chapter || chapter),
                  topic: String(rootRow.topic || topic),
                  difficulty: String(rootRow.difficulty || "medium"),
                  source_tier: String(rootRow.source_tier || "tier1"),
                  q_type: String(rootRow.q_type || qType),
                  external_key: externalKey,
                  images: [],
                  theory_refs: parsedTheoryRefs,
                  question_role: "variant",
                  parent_question_id: trueRootId,
                  concept_tag: String(rootRow.concept_tag || ""),
                  ...questionIdentityFields(created),
                };
                saved = true;
              }
            } catch (dbErr) {
              console.error("[API POST /api/ai/variant Save Error]:", dbErr?.message || dbErr);
            }
          }

          sendEvent({ type: "variant", data: { ...variant, saved, savedQuestion } });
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
