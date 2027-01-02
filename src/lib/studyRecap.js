import {masteryEvidence} from "./learningMastery.js";
import {learningDay} from "./learningTime.js";

const certain=a=>a?.isCorrect && !a.guessed && !a.assisted && a.quality!==3;
const empty=()=>({answered:0,correct:0,fixed:0,relapsed:0,uncertain:0,newlyMastered:0,reasons:{},retry:[]});

/**
 * Nhận kế hoạch và nhật ký theo ID. Mỗi câu chỉ đóng góp một kết quả cuối trong buổi.
 * Trả về các buổi đã học cùng chênh lệch so với buổi gần nhất có số câu lệch tối đa 20%.
 */
export function studyRecap(plan,facts,now=Date.now()){
  const slots=plan.slots.filter(s=>!s.busy && s.start<=now).map(s=>({start:s.start,end:s.end,...empty()}));
  const tomorrow=learningDay(now+86400000);
  const due=new Set(facts.questions.filter(q=>q.nextReviewAt && learningDay(q.nextReviewAt)===tomorrow).map(q=>q.id));
  let dueTomorrow=0;
  for(const {id} of plan.questions){
    if(due.has(id))dueTomorrow++;
    const list=(facts.evidence.get(id)?.attempts||[]).filter(a=>!a.instantRepeat && a.sourceMode!=="flashcard" &&
      (plan.inherit || Date.parse(a.answeredAt)>=plan.created) && Date.parse(a.answeredAt)<=now);
    const ranges=new Map();
    list.forEach((a,i)=>{
      const t=Date.parse(a.answeredAt);
      if(t<plan.created)return;
      const slot=slots.find(s=>s.start<=t&&t<s.end);
      if(slot)ranges.set(slot,[ranges.get(slot)?.[0]??i,i]);
    });
    for(const [slot,[first,last]] of ranges){
      const answer=list[last], before=list[first-1];
      slot.answered++;
      if(answer.isCorrect)slot.correct++;
      if(certain(answer) && (before?.isCorrect===false || list.slice(first,last).some(a=>!a.isCorrect)))slot.fixed++;
      if(!answer.isCorrect && (certain(before)||list.slice(first,last).some(certain)))slot.relapsed++;
      if(answer.isCorrect&&!certain(answer))slot.uncertain++;
      if(!masteryEvidence(list.slice(0,first)).mastered && masteryEvidence(list.slice(0,last+1)).mastered)slot.newlyMastered++;
      if(!certain(answer)){
        slot.retry.push(id);
        const reason=answer.guessed?"Đoán đáp án":answer.reason || (answer.assisted?"Dùng trợ giúp":answer.isCorrect?"Khó":"Chưa phân loại");
        slot.reasons[reason]=(Object.hasOwn(slot.reasons,reason)?slot.reasons[reason]:0)+1;
      }
    }
  }
  const sessions=slots.filter(s=>s.answered);
  sessions.forEach((s,i)=>{
    s.accuracy=Math.round(100*s.correct/s.answered);
    const prior=sessions.slice(0,i).reverse().find(p=>Math.abs(p.answered-s.answered)<=s.answered*.2);
    s.delta=prior?s.accuracy-prior.accuracy:null;
    s.retry=s.retry.slice(0,20);
  });
  return {sessions,dueTomorrow};
}
