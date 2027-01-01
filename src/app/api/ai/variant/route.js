import crypto from "node:crypto";
import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";
import { buildAiUserIdentity, streamChatCompletion } from "@/lib/aiClient";
import {
  buildVariantQuestionMessages,
  parseVariantQuestionJson,
} from "@/lib/aiPrompts";
import { buildHintV3FromVariant } from "@/lib/questionGroupUtils";
import { createQuestionRevision, readQuestionRevision } from "@/lib/questionRevisionStore";
import { formatQuestionApiRow } from "@/lib/questionApiUtils";
import { readOptionIdentity } from "@/lib/questionOptionIds";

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
    const questionId = typeof body?.questionId === "string" ? body.questionId.trim() : "";
    const questionRevision = body?.questionRevision;
    const username = String(body?.username || "guest").trim();
    const fullName = String(body?.fullName || "").trim();
    const identity = buildAiUserIdentity(username, fullName);
    if (!questionId || !Number.isSafeInteger(questionRevision) || questionRevision < 1) {
      return NextResponse.json({ error: "Thiếu ID và phiên bản câu gốc. Hãy tải lại ngân hàng câu hỏi." }, { status: 409 });
    }

    await initDb();
    const source = await readQuestionRevision(client, questionId, questionRevision);
    const sourceIdentity = readOptionIdentity(source);
    if (!source || !sourceIdentity || source.id !== questionId) {
      return NextResponse.json({ error: "Không xác minh được phiên bản câu gốc." }, { status: 409 });
    }
    // Không nhận nội dung/answer từ client để chọn câu gốc; prompt chỉ dùng bản bất biến đã xác minh.
    const parentQuestionId = source.parent_question_id || source.id;
    if (body.parentQuestionId && body.parentQuestionId !== parentQuestionId) {
      return NextResponse.json({ error: "Nhóm câu gốc không khớp phiên bản đã xác minh." }, { status: 409 });
    }
    const subjectResult = await client.execute({
      sql: "SELECT name FROM subjects WHERE id=? LIMIT 1", args: [source.subject_id || ""],
    });
    const subject = String(subjectResult.rows[0]?.name || "").trim();
    if (!subject) return NextResponse.json({ error: "Không xác minh được môn của câu gốc." }, { status: 409 });
    const chapter = String(source.chapter || "");
    const topic = String(source.topic || "");
    const question = source.question;
    const options = sourceIdentity.options;
    const correctAnswer = options[sourceIdentity.optionIds.indexOf(sourceIdentity.correctOptionId)];
    const hintText = String(source.hint_text || "");
    const qType = String(source.q_type || "theory");
    const existingStems = Array.isArray(body?.existingStems) ? body.existingStems : [];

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
          const rootCandidateId = parentQuestionId;
          if (rootCandidateId) {
            try {
              await initDb();
              const rootRes = await client.execute({
                sql: `SELECT id, subject_id, chapter, topic, difficulty, source_tier, q_type, concept_tag, theory_refs, parent_question_id
                      FROM question_current
                      WHERE id = ?
                      LIMIT 1`,
                args: [rootCandidateId],
              });
              const rootRow = rootRes.rows[0];
              if (rootRow?.subject_id === source.subject_id) {
                const trueRootId = rootRow.parent_question_id
                  ? String(rootRow.parent_question_id)
                  : String(rootRow.id);
                const newId = crypto.randomUUID();
                const hintJson = buildHintV3FromVariant(variant);
                const answerText = variant.options[variant.answerIndex];
                const externalKey = `mmt-var-live-${trueRootId.slice(0, 8)}-${newId.slice(0, 12)}`;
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

                // API công khai chỉ có cặp UUID/text và khóa đúng UUID; câu chưa lưu không được giả ID ngân hàng.
                savedQuestion = formatQuestionApiRow(created);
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
