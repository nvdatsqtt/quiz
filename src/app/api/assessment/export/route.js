import { NextResponse } from "next/server";
import client, { initDb } from "@/lib/turso";

export const dynamic = "force-dynamic";

/**
 * Làm sạch thẻ HTML khỏi nội dung câu hỏi/đáp án để đưa vào báo cáo Markdown,
 * đồng thời giữ nguyên công thức KaTeX ($...$) và nội dung bên trong thẻ <code>/<pre>.
 * @param {string} html Chuỗi nội dung gốc.
 * @returns {string} Văn bản sạch dùng cho báo cáo đánh giá.
 */
function toReportPlainText(html) {
  if (!html) return "";
  return String(html)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/?(pre|code)\b[^>]*>/gi, "`")
    .replace(/<[^>]*>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Xếp loại trạng thái thành thạo của một nhóm (Chủ đề / Dạng câu / Độ khó).
 * @param {number} encountered Số câu đã gặp.
 * @param {number} weak Số câu đang yếu (countCorrect < 0).
 * @param {number} masteryPct Tỷ lệ thành thạo trên số câu đã gặp.
 * @param {number} coveragePct Tỷ lệ độ phủ.
 * @returns {string} Nhãn trạng thái tiếng Việt.
 */
function classifyStatus(encountered, weak, masteryPct, coveragePct) {
  if (encountered === 0) return "CHƯA HỌC";
  if (weak / encountered >= 0.35 || masteryPct < 50) return "KHẨN CẤP";
  if (masteryPct < 75 || coveragePct < 50) return "CẦN CỦNG CỐ";
  return "ĐẠT";
}

/**
 * API GET /api/assessment/export
 * Tổng hợp hồ sơ năng lực học tập của học viên theo môn học để xuất file .md / .json cho AI Tutor.
 */
export async function GET(request) {
  try {
    await initDb();

    const { searchParams } = new URL(request.url);
    const username = (searchParams.get("username") || "").trim();
    const subjectName = (searchParams.get("subject") || "").trim();
    const format = (searchParams.get("format") || "json").toLowerCase();
    const topWeakLimit = Math.min(50, Math.max(5, Number(searchParams.get("topWeak") || 20)));

    if (!username || !subjectName) {
      return NextResponse.json(
        { error: "Thiếu tham số bắt buộc username hoặc subject." },
        { status: 400 }
      );
    }

    // 1. Lấy thông tin thống kê câu hỏi và danh sách gắn nhãn "Cần tìm hiểu thêm" của người dùng
    let userRes;
    try {
      userRes = await client.execute({
        sql: "SELECT question_stats, deep_dive_questions FROM users WHERE username = ?",
        args: [username],
      });
    } catch (e) {
      userRes = await client.execute({
        sql: "SELECT question_stats FROM users WHERE username = ?",
        args: [username],
      });
    }
    let userStatsList = [];
    let deepDiveRawList = [];
    if (userRes.rows.length > 0) {
      try {
        const parsed = JSON.parse(userRes.rows[0].question_stats || "[]");
        if (Array.isArray(parsed)) userStatsList = parsed;
      } catch (e) {
        userStatsList = [];
      }
      try {
        const parsedDD = JSON.parse(userRes.rows[0].deep_dive_questions || "[]");
        if (Array.isArray(parsedDD)) deepDiveRawList = parsedDD;
      } catch (e) {
        deepDiveRawList = [];
      }
    }
    const statsById = new Map();
    for (const item of userStatsList) {
      if (item && item.id) statsById.set(item.id, item);
    }
    const deepDiveById = new Map();
    for (const item of deepDiveRawList) {
      if (typeof item === "string") {
        deepDiveById.set(item, { id: item, note: "", markedAt: null });
      } else if (item && item.id) {
        deepDiveById.set(item.id, item);
      }
    }

    // 2. Lấy toàn bộ câu hỏi kèm metadata của môn học
    const subRes = await client.execute({
      sql: "SELECT id, name FROM subjects WHERE LOWER(name) = LOWER(?) LIMIT 1",
      args: [subjectName],
    });
    if (subRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy môn học yêu cầu." }, { status: 404 });
    }
    const subRow = subRes.rows[0];

    const qRes = await client.execute({
      sql: `SELECT id, external_key, chapter, topic, difficulty, source_tier, q_type, question, answer AS answer_display
            FROM question_current
            WHERE subject_id = ?`,
      args: [subRow.id],
    });
    const allQuestions = qRes.rows;

    // 3. Lấy 10 lượt thi gần nhất của học viên ở môn học này
    const histRes = await client.execute({
      sql: `SELECT id, date, score, totalQuestions, correctAnswers, wrongAnswers, unattemptedQuestions, timeSpent
            FROM quiz_history
            WHERE username = ? AND LOWER(subject) = LOWER(?)
            ORDER BY date DESC
            LIMIT 10`,
      args: [username, subRow.name],
    });
    const recentSessions = histRes.rows.map((r) => {
      const totalQ = Number(r.totalQuestions || 0);
      const corrQ = Number(r.correctAnswers || 0);
      return {
        date: r.date,
        score: Number(r.score || 0),
        correct: corrQ,
        wrong: Number(r.wrongAnswers || 0),
        unattempted: Number(r.unattemptedQuestions || 0),
        total: totalQ,
        timeSpent: Math.round(Number(r.timeSpent || 0)),
        accuracy_pct: totalQ > 0 ? Math.round((corrQ / totalQ) * 100) : 0,
      };
    });

    // 4. Tổng hợp chỉ số tổng quan & theo từng chiều (chapter, q_type, difficulty)
    let encountered = 0;
    let mastered = 0;
    let borderline = 0;
    let weak = 0;

    const chapterMap = new Map();
    const qTypeMap = new Map();
    const diffMap = new Map();
    const weakDetails = [];
    const deepDiveDetails = [];
    const deepDiveGroupMap = new Map();

    const ensureBucket = (map, key) => {
      if (!map.has(key)) {
        map.set(key, { key, total: 0, encountered: 0, mastered: 0, borderline: 0, weak: 0 });
      }
      return map.get(key);
    };

    for (const q of allQuestions) {
      const st = statsById.get(q.id);
      const meet = Number(st?.countMeet || 0);
      const corr = Number(st?.countCorrect || 0);
      const isSeen = meet > 0;
      const isMastered = isSeen && corr >= 1;
      const isWeak = isSeen && corr < 0;
      const isBorder = isSeen && corr === 0;

      if (isSeen) encountered += 1;
      if (isMastered) mastered += 1;
      if (isWeak) weak += 1;
      if (isBorder) borderline += 1;

      const ch = (q.chapter || "Chủ đề chung").trim();
      const qt = (q.q_type || "theory").trim();
      const df = (q.difficulty || "medium").trim();

      for (const [m, k] of [[chapterMap, ch], [qTypeMap, qt], [diffMap, df]]) {
        const b = ensureBucket(m, k);
        b.total += 1;
        if (isSeen) b.encountered += 1;
        if (isMastered) b.mastered += 1;
        if (isWeak) b.weak += 1;
        if (isBorder) b.borderline += 1;
      }

      if (isWeak) {
        weakDetails.push({
          external_key: q.external_key || q.id.slice(0, 8),
          chapter: ch,
          topic: q.topic || "",
          q_type: qt,
          difficulty: df,
          source_tier: q.source_tier || "tier1",
          countMeet: meet,
          countCorrect: corr,
          question_plain: toReportPlainText(q.question),
          answer_plain: toReportPlainText(q.answer_display),
        });
      }

      const ddItem = deepDiveById.get(q.id);
      if (ddItem) {
        const tp = (q.topic || "Chủ đề chung").trim();
        const groupKey = `${ch}|||${tp}|||${qt}`;
        if (!deepDiveGroupMap.has(groupKey)) {
          deepDiveGroupMap.set(groupKey, { chapter: ch, topic: tp, q_type: qt, count: 0 });
        }
        deepDiveGroupMap.get(groupKey).count += 1;

        deepDiveDetails.push({
          external_key: q.external_key || q.id.slice(0, 8),
          chapter: ch,
          topic: tp,
          q_type: qt,
          difficulty: df,
          note: ddItem.note || "",
          markedAt: ddItem.markedAt || null,
          question_plain: toReportPlainText(q.question),
          answer_plain: toReportPlainText(q.answer_display),
        });
      }
    }

    const totalQuestions = allQuestions.length;
    const unseen = Math.max(0, totalQuestions - encountered);
    const coveragePct = totalQuestions > 0 ? Number(((encountered / totalQuestions) * 100).toFixed(1)) : 0;
    const masteryPctOnSeen = encountered > 0 ? Number(((mastered / encountered) * 100).toFixed(1)) : 0;

    const finalizeBuckets = (map, labelField) =>
      Array.from(map.values())
        .map((b) => {
          const cov = b.total > 0 ? Number(((b.encountered / b.total) * 100).toFixed(1)) : 0;
          const mast = b.encountered > 0 ? Number(((b.mastered / b.encountered) * 100).toFixed(1)) : 0;
          return {
            [labelField]: b.key,
            total: b.total,
            encountered: b.encountered,
            unseen: b.total - b.encountered,
            mastered: b.mastered,
            borderline: b.borderline,
            weak: b.weak,
            coverage_pct: cov,
            mastery_pct: mast,
            status: classifyStatus(b.encountered, b.weak, mast, cov),
          };
        })
        .sort((a, b) => {
          if (a.encountered === 0 && b.encountered > 0) return 1;
          if (b.encountered === 0 && a.encountered > 0) return -1;
          return a.mastery_pct - b.mastery_pct;
        });

    const byChapter = finalizeBuckets(chapterMap, "chapter");
    const byQType = finalizeBuckets(qTypeMap, "q_type");
    const byDifficulty = finalizeBuckets(diffMap, "difficulty");

    weakDetails.sort((a, b) => a.countCorrect - b.countCorrect || b.countMeet - a.countMeet);
    const topWeakQuestions = weakDetails.slice(0, topWeakLimit);
    const deepDiveSummary = Array.from(deepDiveGroupMap.values()).sort((a, b) => b.count - a.count);

    // 5. Sinh Prompt ngắn gọn (khung riêng để người dùng copy gửi kèm file .md/.json)
    const shortPrompt = [
      `Đây là tệp trạng thái ôn tập môn ${subRow.name} của tôi (xuất từ ứng dụng Quiz).`,
      `Hãy phân tích dữ liệu trong tệp đính kèm để: (1) Chỉ ra 3 lỗ hổng kiến thức trọng tâm nhất tôi đang yếu, (2) Chuẩn bị tài liệu lý thuyết cô đọng và bộ câu hỏi luyện tập bổ sung cho các chủ đề/câu hỏi tôi đã gắn nhãn "Cần tìm hiểu thêm" (nếu có), và (3) Đề xuất lộ trình ôn tập cụ thể (Chủ đề, Dạng câu hỏi, số lượng câu) cho buổi học tiếp theo.`,
    ].join(" ");

    // 6. Sinh báo cáo Markdown hoàn chỉnh (đặt kèm khối Prompt ngắn ở cuối file)
    const generatedAt = new Date().toISOString();
    const mdLines = [
      `# BÁO CÁO ĐÁNH GIÁ NĂNG LỰC HỌC TẬP: ${subRow.name.toUpperCase()}`,
      ``,
      `- **Học viên:** ${username}`,
      `- **Thời điểm xuất:** ${generatedAt}`,
      `- **Độ phủ ngân hàng:** ${encountered}/${totalQuestions} câu (${coveragePct}%) — Còn chưa gặp: ${unseen} câu`,
      `- **Thành thạo trên số câu đã gặp:** ${masteryPctOnSeen}% (Vững: ${mastered} | Lưng chừng: ${borderline} | Hay sai: ${weak})`,
      ``,
      `## 1. Hiệu suất theo Chủ đề (Sắp xếp từ yếu nhất đến mạnh nhất)`,
      `| Chủ đề | Đã gặp / Tổng | Vững | Hay sai | Độ phủ | Thành thạo | Trạng thái |`,
      `| :--- | :---: | :---: | :---: | :---: | :---: | :---: |`,
      ...byChapter.map(
        (c) =>
          `| ${c.chapter} | ${c.encountered}/${c.total} | ${c.mastered} | ${c.weak} | ${c.coverage_pct}% | ${c.mastery_pct}% | **${c.status}** |`
      ),
      ``,
      `## 2. Hiệu suất theo Dạng câu hỏi & Độ khó`,
      `### Theo Dạng câu hỏi`,
      `| Dạng câu hỏi | Đã gặp / Tổng | Vững | Hay sai | Thành thạo |`,
      `| :--- | :---: | :---: | :---: | :---: |`,
      ...byQType.map(
        (t) => `| ${t.q_type} | ${t.encountered}/${t.total} | ${t.mastered} | ${t.weak} | ${t.mastery_pct}% |`
      ),
      ``,
      `### Theo Độ khó`,
      `| Độ khó | Đã gặp / Tổng | Vững | Hay sai | Thành thạo |`,
      `| :--- | :---: | :---: | :---: | :---: |`,
      ...byDifficulty.map(
        (d) => `| ${d.difficulty} | ${d.encountered}/${d.total} | ${d.mastered} | ${d.weak} | ${d.mastery_pct}% |`
      ),
      ``,
      `## 3. Top ${topWeakQuestions.length} Câu Hay Sai Nhất (Ưu tiên củng cố)`,
      ...(topWeakQuestions.length > 0
        ? topWeakQuestions.map(
            (w, idx) =>
              `${idx + 1}. **\`[${w.external_key} | ${w.q_type} | ${w.difficulty} | sai ròng ${w.countCorrect}, gặp ${w.countMeet} lần]\`** *(${w.chapter}${w.topic ? ` — ${w.topic}` : ""})*\n   - **Câu hỏi:** ${w.question_plain}\n   - **Đáp án đúng:** ${w.answer_plain}`
          )
        : [`- Hiện chưa có câu hỏi nào có chỉ số sai ròng âm (\`countCorrect < 0\`).`]),
      ``,
      `## 4. Chủ đề & Câu hỏi gắn nhãn "Cần tìm hiểu thêm" (${deepDiveDetails.length} câu)`,
      ...(deepDiveDetails.length > 0
        ? [
            `### Tổng hợp theo Chủ đề & Dạng câu hỏi`,
            `| Chủ đề | Chuyên mục | Dạng câu hỏi | Số câu gắn nhãn |`,
            `| :--- | :--- | :---: | :---: |`,
            ...deepDiveSummary.map(
              (g) => `| ${g.chapter} | ${g.topic} | ${g.q_type} | **${g.count}** |`
            ),
            ``,
            `### Danh sách câu hỏi cần chuẩn bị lý thuyết & bài tập mở rộng`,
            ...deepDiveDetails.map(
              (d, idx) =>
                `${idx + 1}. **\`[${d.external_key} | ${d.q_type} | ${d.difficulty}]\`** *(${d.chapter} — ${d.topic})*\n   - **Câu hỏi:** ${d.question_plain}\n   - **Đáp án đúng:** ${d.answer_plain}${d.note ? `\n   - **Ghi chú:** ${d.note}` : ""}`
            ),
          ]
        : [`- Hiện chưa có câu hỏi nào được gắn nhãn "Cần tìm hiểu thêm".`]),
      ``,
      `## 5. Lịch sử 10 Lượt Thi Gần Nhất`,
      ...(recentSessions.length > 0
        ? [
            `| Thời gian | Đúng / Tổng | Tỷ lệ | Thời gian làm | Điểm |`,
            `| :--- | :---: | :---: | :---: | :---: |`,
            ...recentSessions.map(
              (s) =>
                `| ${s.date.slice(0, 16).replace("T", " ")} | ${s.correct}/${s.total} | ${s.accuracy_pct}% | ${s.timeSpent}s | +${s.score} |`
            ),
          ]
        : [`- Chưa có lượt thi nào được lưu trong lịch sử.`]),
      ``,
      `---`,
      ``,
      `## 6. Prompt Ngắn Gọn Gửi AI Tutor (Copy gửi kèm tệp này)`,
      "```text",
      shortPrompt,
      "```",
    ];

    const markdownReport = mdLines.join("\n");

    if (format === "markdown" || format === "md") {
      return new Response(markdownReport, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
        },
      });
    }

    const payload = {
      generated_at: generatedAt,
      username,
      subject: subRow.name,
      overall: {
        total_questions: totalQuestions,
        encountered,
        unseen,
        coverage_pct: coveragePct,
        mastered,
        borderline,
        weak,
        mastery_pct_on_seen: masteryPctOnSeen,
        deep_dive_count: deepDiveDetails.length,
      },
      by_chapter: byChapter,
      by_q_type: byQType,
      by_difficulty: byDifficulty,
      top_weak_questions: topWeakQuestions,
      deep_dive_summary: deepDiveSummary,
      deep_dive_questions: deepDiveDetails,
      recent_sessions: recentSessions,
      short_prompt: shortPrompt,
      markdown_report: markdownReport,
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("[API Assessment Export Error]:", error);
    return NextResponse.json(
      { error: "Lỗi máy chủ khi tổng hợp báo cáo đánh giá." },
      { status: 500 }
    );
  }
}
