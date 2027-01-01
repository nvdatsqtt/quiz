import client, { initDb } from "@/lib/turso";
import crypto from "node:crypto";
import { createQuestionRevision, deleteQuestionsWithRevisions } from "@/lib/questionRevisionStore";
import {
  formatQuestionApiRow,
  normalizeQuestionWriteChoices,
  rejectLegacyChoiceFields,
  requireQuestionRevision,
  parseExpectedQuestionRevision,
  parseExpectedQuestionContentHash,
  questionApiError,
  questionJson,
  savedQuestionResponse,
} from "@/lib/questionApiUtils";

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await initDb();
    const url = new URL(request.url);
    const role = url.searchParams.get("role");

    if (role !== 'Admin') {
      return new Response(JSON.stringify({ error: "Không có quyền thực hiện." }), { 
        status: 403, headers: { "Content-Type": "application/json" } 
      });
    }

    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "25", 10);
    const search = url.searchParams.get("search") || "";
    const subjectId = url.searchParams.get("subject_id") || "";

    // Lấy danh sách môn học để hiển thị filter & form dropdown
    const subjectsResult = await client.execute("SELECT * FROM subjects");
    const subjects = subjectsResult.rows;

    let query = "SELECT q.*, s.name as subject_name FROM question_current q JOIN subjects s ON q.subject_id = s.id WHERE 1=1";
    let countQuery = "SELECT COUNT(*) as count FROM question_current q JOIN subjects s ON q.subject_id = s.id WHERE 1=1";
    const args = [];
    const countArgs = [];

    if (search) {
      query += " AND (q.question LIKE ? OR q.id LIKE ?)";
      countQuery += " AND (q.question LIKE ? OR q.id LIKE ?)";
      const searchPattern = `%${search}%`;
      args.push(searchPattern, searchPattern);
      countArgs.push(searchPattern, searchPattern);
    }

    if (subjectId) {
      query += " AND q.subject_id = ?";
      countQuery += " AND q.subject_id = ?";
      args.push(subjectId);
      countArgs.push(subjectId);
    }

    // Tính tổng số câu
    const totalResult = await client.execute({ sql: countQuery, args: countArgs });
    const total = totalResult.rows[0]?.count || 0;

    // Phân trang
    const offset = (page - 1) * limit;
    query += " ORDER BY q.id DESC LIMIT ? OFFSET ?";
    args.push(limit, offset);

    const questionsResult = await client.execute({ sql: query, args });
    const questions = questionsResult.rows.map((q) => {
      const formatted = formatQuestionApiRow(q);
      return formatted;
    });

    return new Response(JSON.stringify({ 
      questions, 
      subjects, 
      total, 
      page, 
      limit 
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("Lỗi khi tải câu hỏi quản trị:", error);
    return new Response(JSON.stringify({ error: "Lỗi máy chủ nội bộ." }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (body?.role !== "Admin") {
      return questionJson({ error: "Không có quyền thực hiện." }, 403);
    }
    const {
      subject_id,
      question,
      options,
      hint_text,
      chapter,
      topic,
      difficulty,
      source_tier,
      q_type,
      external_key,
      images,
    } = body.data || {};

    if (!subject_id || !question || !Array.isArray(options)) {
      return questionJson({ error: "Thiếu dữ liệu bắt buộc hoặc danh sách phương án không hợp lệ." }, 400);
    }
    rejectLegacyChoiceFields(body);
    const choices = normalizeQuestionWriteChoices(body.data);
    if (choices.optionIdMapping.some((id) => id !== null)) {
      return questionJson({ error: "Câu mới phải để server cấp toàn bộ ID phương án." }, 400);
    }
    await initDb();
    const newId = crypto.randomUUID();
    // UUID phương án do writer tạo; không nhận lại identity từ request tạo mới.
    const created = await createQuestionRevision(client, {
      id: newId,
      patch: {
        subject_id,
        question,
        options: choices.options,
        answer: choices.answer,
        hint_text: hint_text || "",
        hint_status: "approved",
        chapter: chapter || "",
        topic: topic || "",
        difficulty: difficulty || "medium",
        source_tier: source_tier || "tier1",
        q_type: q_type || "theory",
        external_key: external_key || null,
        images: Array.isArray(images) ? images : [],
      },
    });
    return savedQuestionResponse(created, { id: newId });
  } catch (error) {
    return questionApiError(error, "Lỗi khi thêm mới câu hỏi:");
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();
    if (body?.role !== "Admin") {
      return questionJson({ error: "Không có quyền thực hiện." }, 403);
    }
    const { ids, expectedRevisions, expectedContentHashes } = body;
    if (!Array.isArray(ids) || ids.length === 0 || ids.some((id) => typeof id !== "string" || !id.trim())) {
      return questionJson({ error: "Danh sách ID không hợp lệ." }, 400);
    }
    let revisions;
    if (expectedRevisions === undefined) requireQuestionRevision(undefined);
    if (expectedRevisions !== undefined) {
      if (!expectedRevisions || typeof expectedRevisions !== "object" || Array.isArray(expectedRevisions)) {
        return questionJson({ error: "Danh sách phiên bản nội dung không hợp lệ." }, 400);
      }
      const entries = Object.entries(expectedRevisions);
      if (entries.some(([id]) => !ids.includes(id))) {
        return questionJson({ error: "Phiên bản nội dung không thuộc danh sách câu hỏi được chọn." }, 400);
      }
      revisions = Object.fromEntries(entries.map(([id, revision]) => [id, requireQuestionRevision(parseExpectedQuestionRevision(revision))]));
    }
    if (ids.some((id) => !Object.hasOwn(revisions, id))) requireQuestionRevision(undefined);
    let hashes;
    if (expectedContentHashes !== undefined) {
      if (!expectedContentHashes || typeof expectedContentHashes !== "object" || Array.isArray(expectedContentHashes)) {
        return questionJson({ error: "Danh sách dấu vân tay nội dung không hợp lệ." }, 400);
      }
      const entries = Object.entries(expectedContentHashes);
      if (entries.some(([id]) => !ids.includes(id))) {
        return questionJson({ error: "Dấu vân tay không thuộc danh sách câu hỏi được chọn." }, 400);
      }
      hashes = Object.fromEntries(entries.map(([id, hash]) => [id, parseExpectedQuestionContentHash(hash)]));
    }
    await initDb();
    // Một giao dịch cho cả lô: phải chụp revision cuối trước khi xóa câu khỏi ngân hàng.
    const result = await deleteQuestionsWithRevisions(client, { ids, expectedRevisions: revisions, expectedContentHashes: hashes });
    return questionJson({ success: true, deletedIds: result.deletedIds });
  } catch (error) {
    return questionApiError(error, "Lỗi xóa câu hỏi hàng loạt:");
  }
}
