/**
 * Module Server-side tải giáo trình Lý thuyết trực tiếp từ Turso DB (SSOT duy nhất theo Phương án 3).
 * Tự động fallback về `getCurriculumForSubject` nếu môn học chưa được seed trên DB.
 */

import client, { initDb } from "@/lib/turso";
import { getCurriculumForSubject } from "@/data/mmt-curriculum";
import { assembleCurriculumFromDbRows } from "@/lib/theoryDb";

/**
 * Tải danh sách chương, chuyên đề và block lý thuyết của một môn học từ Turso DB.
 * @param {string} subject Tên môn học (vd: "Mạng Máy tính").
 * @param {{ includeArchived?: boolean, withLinkCounts?: boolean }} options
 * @returns {Promise<{ curriculum: Array|null, source: 'db'|'static', stats: Object }>}
 */
export async function loadCurriculumFromDb(subject, options = {}) {
  const cleanSubject = String(subject || "").trim();
  const includeArchived = Boolean(options?.includeArchived);
  const withLinkCounts = Boolean(options?.withLinkCounts);

  if (!cleanSubject) {
    return { curriculum: null, source: "static", stats: { chapters: 0, topics: 0, blocks: 0, links: 0 } };
  }

  try {
    await initDb();
    const chRes = await client.execute({
      sql: `SELECT * FROM theory_chapters WHERE LOWER(subject) = LOWER(?) ORDER BY sort_order ASC, stage ASC`,
      args: [cleanSubject],
    });

    if (!chRes.rows || chRes.rows.length === 0) {
      const staticCurriculum = getCurriculumForSubject(cleanSubject);
      return {
        curriculum: staticCurriculum,
        source: "static",
        stats: computeCurriculumStats(staticCurriculum),
      };
    }

    const topicRes = await client.execute({
      sql: `SELECT * FROM theory_topics WHERE LOWER(subject) = LOWER(?) ORDER BY topic_order ASC, id ASC`,
      args: [cleanSubject],
    });

    const chapterIds = chRes.rows.map((r) => String(r.id));
    const topicIds = (topicRes.rows || []).map((r) => String(r.id));

    let blockRows = [];
    if (topicIds.length > 0) {
      const placeholders = topicIds.map(() => "?").join(", ");
      const blockRes = await client.execute({
        sql: `SELECT * FROM theory_blocks WHERE topic_id IN (${placeholders}) ORDER BY sort_order ASC, id ASC`,
        args: topicIds,
      });
      blockRows = blockRes.rows || [];
    }

    let linkCountsMap = null;
    if (withLinkCounts && blockRows.length > 0) {
      linkCountsMap = new Map();
      const cntRes = await client.execute({
        sql: `SELECT qtl.block_id, COUNT(*) AS cnt
              FROM question_theory_links qtl
              INNER JOIN theory_blocks tb ON tb.id = qtl.block_id
              INNER JOIN theory_topics tt ON tt.id = tb.topic_id
              WHERE LOWER(tt.subject) = LOWER(?)
              GROUP BY qtl.block_id`,
        args: [cleanSubject],
      });
      for (const row of cntRes.rows || []) {
        linkCountsMap.set(String(row.block_id), Number(row.cnt || 0));
      }
    }

    const curriculum = assembleCurriculumFromDbRows(chRes.rows, topicRes.rows || [], blockRows, {
      includeArchived,
      linkCountsMap,
    });

    return {
      curriculum,
      source: "db",
      stats: {
        chapters: chapterIds.length,
        topics: curriculum.reduce((acc, ch) => acc + (ch.topics?.length || 0), 0),
        blocks: curriculum.reduce(
          (acc, ch) => acc + (ch.topics || []).reduce((tAcc, t) => tAcc + (t.blocks?.length || 0), 0),
          0
        ),
        links: linkCountsMap
          ? [...linkCountsMap.values()].reduce((acc, n) => acc + Number(n || 0), 0)
          : 0,
      },
    };
  } catch (err) {
    console.error("[loadCurriculumFromDb Fallback Static]:", err);
    const staticCurriculum = getCurriculumForSubject(cleanSubject);
    return {
      curriculum: staticCurriculum,
      source: "static",
      stats: computeCurriculumStats(staticCurriculum),
    };
  }
}

/**
 * Thống kê nhanh số lượng chương/chuyên đề/block của giáo trình.
 * @param {Array|null} curriculum
 * @returns {{ chapters: number, topics: number, blocks: number, links: number }}
 */
function computeCurriculumStats(curriculum) {
  if (!Array.isArray(curriculum)) {
    return { chapters: 0, topics: 0, blocks: 0, links: 0 };
  }
  let topics = 0;
  let blocks = 0;
  for (const ch of curriculum) {
    const chTopics = ch.topics || [];
    topics += chTopics.length;
    for (const tp of chTopics) {
      blocks += Array.isArray(tp.corePrinciples) ? tp.corePrinciples.length : 0;
      blocks += tp.quickFormulas ? 1 : 0;
      blocks += Array.isArray(tp.examTraps) ? tp.examTraps.length : 0;
    }
  }
  return { chapters: curriculum.length, topics, blocks, links: 0 };
}
