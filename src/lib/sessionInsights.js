import {masteryEvidence} from "./learningMastery.js";
import {learningDay} from "./learningTime.js";

/** Đối chiếu từng câu trước và sau phiên đã lưu, bỏ lượt nhắc ngay và phiên đến sau. */
export function sessionInsights(evidence,ref,stats,now=Date.now()) {
  const tomorrow=learningDay(now+86400000);
  const result={fixed:0,relapsed:0,uncertain:0,newlyMastered:0,
    tomorrow:stats.filter(s=>s.nextReviewAt && learningDay(s.nextReviewAt)===tomorrow).length};
  for (const {attempts} of evidence.values()) {
    const list=attempts.filter(a=>!a.instantRepeat);
    const index=list.findIndex(a=>a.sourceRef===ref);
    if(index<0)continue;
    const current=list[index],prev=list[index-1];
    const certain=a=>a?.isCorrect&&!a.guessed&&!a.assisted;
    if(prev&&!prev.isCorrect&&certain(current))result.fixed++;
    if(certain(prev)&&!current.isCorrect)result.relapsed++;
    if(current.guessed||current.assisted||current.quality===3)result.uncertain++;
    if(!masteryEvidence(list.slice(0,index)).mastered&&masteryEvidence(list.slice(0,index+1)).mastered)result.newlyMastered++;
  }
  return result;
}
