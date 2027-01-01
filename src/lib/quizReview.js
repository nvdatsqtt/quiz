import {getQuestionGroupRootId,isVariantQuestion} from "./questionGroupUtils.js";
import { needsReview } from "./learningMastery.js";
import { shuffleQuestionOptions } from "./questionOptionIds.js";

/** Nhận danh sách, tiến độ, vị trí và mức SM-2. Chỉ chèn vào phần chưa đi qua. */
export function scheduleReview(items, progress, index, quality) {
  const item = items[index];
  if (!item || quality == null || quality > 3 || !progress[index]?.isAnswered) return items;
  const tail = items.slice(index + 1);
  if (tail.some(q => q.id === item.id) || items.filter(q => q.id === item.id && q.instantRepeat).length >= 2) return items;
  const gap = quality === 3 ? tail.length : Math.min(5, tail.length);
  if (new Set(tail.slice(0,gap).map(q => q.id)).size < 4 ||
      Object.keys(progress).some(key => Number(key) > index)) return items;
  const pos = index + gap + 1;
  const repeated = shuffleQuestionOptions(item, (choices) => {
    const shuffled = [...choices];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  });
  return [...items.slice(0,pos), {...repeated, instantRepeat:true}, ...items.slice(pos)];
}

/** Nhận lượt học đầy đủ, trả về các câu tính điểm cùng chỉ số tiến độ tương ứng. */
export function scoredRound(items, progress) {
  const questions = [], answers = {};
  items.forEach((q,i) => {
    if (q.instantRepeat) return;
    if (progress[i]) answers[questions.length] = progress[i];
    questions.push(q);
  });
  return {questions, answers};
}

/** Học tự do theo nhóm đại diện mới, biến thể mới rồi mới ôn. */
export function quickRound(items, stats, minutes, now = Date.now()) {
  const unique=[...new Map(items.map(q=>[q.id,q])).values()];
  const fresh=unique.filter(q=>{
    const s=stats[q.id];
    return !(s?.answered||s?.countMeet||s?.recentOutcomes?.length||s?.lastAnswer||s?.lastQuality!=null);
  });
  const reps=fresh.filter(q=>!isVariantQuestion(q));
  if(fresh.length)return (reps.length?reps:fresh).slice(0,minutes*2);
  function rank(q) {
    const s = stats[q.id] || {};
    if (needsReview(s) || (s.lastQuality!=null && s.lastQuality<=3)) return 0;
    if (Date.parse(s.nextReviewAt) <= now) return 1;
    return s.answered || s.countMeet ? 3 : 2;
  }
  return unique.sort((a,b) => rank(a)-rank(b)).slice(0,minutes*2);
}

/** Chỉ nhận thao tác trên nền, bỏ qua phần điều khiển và nội dung đang đọc. */
export function isQuizBackground(target) {
  return !target.closest("button,textarea,input,select,label,details,summary,a,[contenteditable],[data-image-gallery],[data-image-lightbox],[data-shortcut-popover],[data-option-hint-panel],[data-sm2-bar],[data-quiz-toast],[data-reflection]");
}

/** Ghép mỗi nhóm đang lọc với một biến thể mới để kiểm tra khả năng vận dụng ở ngữ cảnh khác. */
export function transferRound(bank,selected,stats,limit=20) {
  const groups=new Set(selected.map(getQuestionGroupRootId));
  const excluded=new Set(selected.map(q=>q.id));
  const result=[];
  for(const q of bank) {
    const root=getQuestionGroupRootId(q);
    if(!groups.has(root)||!isVariantQuestion(q)||excluded.has(q.id))continue;
    const stat=stats[q.id];
    if(stat?.answered || stat?.countMeet>0)continue;
    groups.delete(root);
    result.push(q);
    if(result.length>=limit)break;
  }
  return result;
}
