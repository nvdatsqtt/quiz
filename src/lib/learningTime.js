/** Ngày học YYYY-MM-DD theo GMT+7, độc lập múi giờ trình duyệt và máy chủ. */
export function learningDay(value = Date.now()) {
  const ms = new Date(value).getTime();
  return Number.isFinite(ms) ? new Date(ms + 7 * 3600000).toISOString().slice(0, 10) : "";
}

/** Mốc cuối của ngày học chứa thời điểm truyền vào, đơn vị mili giây. */
export function endOfLearningDay(value) {
  return Date.parse(learningDay(value) + "T23:59:59.999+07:00");
}
