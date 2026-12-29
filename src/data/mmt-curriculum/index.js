/**
 * Bộ tổng hợp Module Nền tảng Lý thuyết & Lộ trình Học Cuốn Chiếu cho môn Mạng Máy tính.
 * Chuẩn hóa theo đề cương ôn thi chính thức gồm đúng 5 Chương · 35 Chuyên đề (Top-Down).
 */

import { MMT_ROADMAP_STAGES } from "./roadmapConfig.js";
import { CH1_TOPICS } from "./chapters/ch1.js";
import { CH2_TOPICS } from "./chapters/ch2.js";
import { CH3_TOPICS } from "./chapters/ch3.js";
import { CH4_TOPICS } from "./chapters/ch4.js";
import { CH5_TOPICS } from "./chapters/ch5.js";

// Ánh xạ đúng khóa slug của từng chương trong đề cương 5 chương thi chính thức
const TOPICS_BY_SLUG = {
  ch1: CH1_TOPICS,
  ch5: CH5_TOPICS,
  ch4: CH4_TOPICS,
  ch3: CH3_TOPICS,
  ch2: CH2_TOPICS,
};

// Gắn danh sách chuyên đề lý thuyết đã sắp xếp thứ tự kế thừa vào từng chương
export const MMT_CURRICULUM = MMT_ROADMAP_STAGES.map((stageMeta) => {
  const topics = [...(TOPICS_BY_SLUG[stageMeta.slug] || [])].sort(
    (a, b) => a.order - b.order
  );
  return {
    ...stageMeta,
    topics,
  };
});

/**
 * Chuẩn hóa chuỗi để đối chiếu tên môn học/chương/chuyên đề không phân biệt hoa thường.
 * @param {string} text Chuỗi đầu vào.
 * @returns {string} Chuỗi chuẩn hóa.
 */
function normalizeKey(text) {
  return String(text || "").trim().toLowerCase();
}

/**
 * Kiểm tra và trả về giáo trình lộ trình cho môn học tương ứng.
 * Hỗ trợ đầy đủ 5 Chương · 35 Chuyên đề cho môn Mạng Máy tính.
 * @param {string} subjectName Tên môn học hiện tại.
 * @returns {Array|null} Danh sách 5 chặng kèm lý thuyết hoặc null nếu môn học chưa có giáo trình.
 */
export function getCurriculumForSubject(subjectName) {
  const norm = normalizeKey(subjectName);
  if (!norm) return null;
  if (norm.includes("mạng máy tính") || norm.includes("mang may tinh")) {
    return MMT_CURRICULUM;
  }
  return null;
}

/**
 * Tìm thông tin một chặng (chương) theo tên chương chính xác hoặc gần đúng.
 * @param {Array} curriculum Danh sách chặng của môn học.
 * @param {string} chapterName Tên chương.
 * @returns {Object|null} Thông tin chặng.
 */
export function getChapterTheory(curriculum, chapterName) {
  if (!Array.isArray(curriculum) || !chapterName) return null;
  const target = normalizeKey(chapterName);
  return curriculum.find((c) => normalizeKey(c.chapter) === target) || null;
}

/**
 * Tra cứu thẻ lý thuyết chi tiết của một cặp (chương, chuyên đề).
 * @param {Array} curriculum Danh sách chặng của môn học.
 * @param {string} chapterName Tên chương.
 * @param {string} topicName Tên chuyên đề con.
 * @returns {{stage: Object, topicData: Object}|null} Dữ liệu chặng và chuyên đề.
 */
export function getTopicTheory(curriculum, chapterName, topicName) {
  if (!Array.isArray(curriculum)) return null;
  const targetTopic = normalizeKey(topicName);
  const stage = getChapterTheory(curriculum, chapterName);
  if (stage) {
    const found = stage.topics.find((t) => normalizeKey(t.topic) === targetTopic);
    if (found) return { stage, topicData: found };
    return stage.topics[0] ? { stage, topicData: stage.topics[0] } : null;
  }
  // Fallback tìm trên toàn giáo trình theo tên topic nếu không truyền tên chương
  for (const st of curriculum) {
    const found = st.topics.find((t) => normalizeKey(t.topic) === targetTopic);
    if (found) return { stage: st, topicData: found };
  }
  return null;
}
