import client, { initDb } from "@/lib/turso";
import { questionIdentityFields } from "@/lib/questionApiUtils";

export const dynamic = 'force-dynamic'; // Luôn lấy dữ liệu mới nhất từ Turso DB

/**
 * Chuẩn hóa bản ghi câu hỏi từ CSDL sang JSON trả cho client, kèm đầy đủ metadata mới.
 */
function formatQuestionRow(q) {
  let parsedOptions = [];
  try {
    parsedOptions = JSON.parse(q.options);
    if (!Array.isArray(parsedOptions)) parsedOptions = [];
  } catch (e) {
    parsedOptions = [];
  }

  let parsedImages = [];
  try {
    parsedImages = q.images ? JSON.parse(q.images) : [];
    if (!Array.isArray(parsedImages)) parsedImages = [];
  } catch (e) {
    parsedImages = [];
  }

  let parsedTheoryRefs = [];
  try {
    parsedTheoryRefs = q.theory_refs ? JSON.parse(q.theory_refs) : [];
    if (!Array.isArray(parsedTheoryRefs)) parsedTheoryRefs = [];
  } catch (e) {
    parsedTheoryRefs = [];
  }

  return {
    id: q.id,
    question: q.question,
    options: parsedOptions,
    answer: q.answer,
    hint_text: q.hint_text,
    hint_status: q.hint_status,
    hint_pending_text: q.hint_pending_text,
    hint_updated_by: q.hint_updated_by,
    chapter: q.chapter || '',
    topic: q.topic || '',
    difficulty: q.difficulty || 'medium',
    source_tier: q.source_tier || 'tier1',
    q_type: q.q_type || 'theory',
    external_key: q.external_key || null,
    images: parsedImages,
    theory_refs: parsedTheoryRefs,
    question_role: q.question_role || 'representative',
    parent_question_id: q.parent_question_id || null,
    concept_tag: q.concept_tag || '',
    ...questionIdentityFields(q),
  };
}

export async function GET(request) {
  try {
    await initDb();

    const { searchParams } = new URL(request.url);
    const isSummary = searchParams.get('summary') === '1';
    const includeHidden = searchParams.get('includeHidden') === '1';
    const subjectParam = searchParams.get('subject')?.trim();

    // 1. Chế độ tóm tắt cho trang chủ (/): chỉ trả danh sách môn đang hiển thị + số câu & phân bố theo chương
    if (isSummary) {
      const subjectsSql = includeHidden
        ? 'SELECT id, name, image, COALESCE(is_hidden, 0) AS is_hidden FROM subjects'
        : 'SELECT id, name, image, COALESCE(is_hidden, 0) AS is_hidden FROM subjects WHERE COALESCE(is_hidden, 0) = 0';
      const subjectsResult = await client.execute(subjectsSql);
      const statsResult = await client.execute(
        `SELECT subject_id, COALESCE(chapter, '') AS chapter, COUNT(*) AS count
         FROM questions
         GROUP BY subject_id, COALESCE(chapter, '')`
      );

      const summaryMap = new Map();
      for (const row of statsResult.rows) {
        if (!summaryMap.has(row.subject_id)) {
          summaryMap.set(row.subject_id, { total: 0, chapters: [] });
        }
        const entry = summaryMap.get(row.subject_id);
        const count = Number(row.count || 0);
        entry.total += count;
        if (row.chapter) {
          entry.chapters.push({ name: row.chapter, count });
        }
      }

      const subjects = subjectsResult.rows.map((sub) => {
        const meta = summaryMap.get(sub.id) || { total: 0, chapters: [] };
        meta.chapters.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
        return {
          id: sub.id,
          name: sub.name,
          image: sub.image,
          is_hidden: Number(sub.is_hidden || 0),
          questionCount: meta.total,
          chapters: meta.chapters,
        };
      });

      return new Response(JSON.stringify({ subjects }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 2. Lọc theo tên môn học cụ thể để tránh tải dư thừa câu hỏi của các môn khác
    if (subjectParam) {
      const subjectResult = await client.execute({
        sql: 'SELECT * FROM subjects WHERE LOWER(name) = LOWER(?) OR id = ? LIMIT 1',
        args: [subjectParam, subjectParam],
      });

      if (subjectResult.rows.length === 0) {
        return new Response(JSON.stringify({ subjects: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const sub = subjectResult.rows[0];
      const questionsResult = await client.execute({
        sql: 'SELECT * FROM questions WHERE subject_id = ?',
        args: [sub.id],
      });

      const subjects = [
        {
          id: sub.id,
          name: sub.name,
          image: sub.image,
          questions: questionsResult.rows.map(formatQuestionRow),
        },
      ];

      return new Response(JSON.stringify({ subjects }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 3. Fallback mặc định (tương thích ngược cho các script/client gọi không tham số)
    const subjectsResult = await client.execute('SELECT * FROM subjects');
    const questionsResult = await client.execute('SELECT * FROM questions');

    const subjects = subjectsResult.rows.map((sub) => {
      const qs = questionsResult.rows
        .filter((q) => q.subject_id === sub.id)
        .map(formatQuestionRow);

      return {
        id: sub.id,
        name: sub.name,
        image: sub.image,
        questions: qs,
      };
    });

    return new Response(JSON.stringify({ subjects }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Lỗi khi tải danh sách câu hỏi:', error);
    return new Response(JSON.stringify({ error: 'Lỗi máy chủ nội bộ.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
