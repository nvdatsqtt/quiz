import { resolveStageSmartTargetCount, topicProgress, stageCandidates } from "./learningMastery.js";

/**
 * @param {string} href Địa chỉ của môn đang học.
 * @param {object} view Kế hoạch và danh sách chuyên đề của buổi ôn.
 * @param {string} chapter Chương đang đọc.
 * @param {string} topic Chuyên đề muốn luyện tiếp.
 * @returns {URL} Địa chỉ lấy lượt mới theo tiến độ vừa lưu.
 */
export function nextPlanUrl(href, view, chapter, topic) {
  const url = new URL(href);
  const params = url.searchParams;
  params.set("plan", view.id);
  for (const key of ["theory", "recap", "topic"]) params.delete(key);
  const preferred = view.flow?.topics?.find(t => t.chapter === chapter && t.topic === topic);
  if (preferred?.id != null) params.set("topic", preferred.id);
  return url;
}

/**
 * Gom kết quả theo mã chuyên đề, kể cả khi một phiên có nhiều chương.
 * @param {object} plan Phạm vi đã chốt.
 * @param {object} view Tiến độ từng câu trong phạm vi.
 * @param {number} now Thời điểm xếp lượt ôn.
 * @param {string} preferred Mã chuyên đề muốn luyện nếu còn thiếu.
 * @returns {object} Các mốc, chuyên đề ưu tiên và ứng viên của một lượt.
 */
export function studyFlow(plan,view,now,preferred="") {
  const pending=new Map(view.pendingTopics.map(t=>[t.id,t]));
  const groups=new Map(plan.topics.map(({id,chapter,topic})=>[id,{id,chapter,topic,pool:[]}]));
  const reps=view.pool.filter(q=>!q.variant);
  for(const q of view.pool){
    const key=groups.has(q.topicId)?q.topicId:"other:"+q.chapter;
    if(!groups.has(key))groups.set(key,{id:key,chapter:q.chapter||"Khác",topic:"Câu chưa gắn chuyên đề",pool:[]});
    groups.get(key).pool.push(q);
  }
  const threshold=Math.min(80,plan.goals.rep);
  const topics=Array.from(groups.values(),({pool,...t})=>({
    ...t,...topicProgress(pool,threshold),pending:pending.has(t.id)
  }));
  const step=(phase,items=[],current=null)=>({
    phase,topics,threshold,current,items,lesson:current?.pending?pending.get(current.id):null,
    provisional:reps.filter(q=>q.provisional).length
  });
  const choose=list=>list.find(t=>String(t.id)===preferred)||list[0];
  const practice=(phase,t,n)=>{
    const items=stageCandidates(groups.get(t.id).pool,phase);
    return step(phase,t.pending?[]:items.slice(0,n),t);
  };
  // Khi chủ động chọn chuyên đề đã đạt mốc, giữ đúng phạm vi thay vì mở bài khác.
  const selected=topics.find(t=>String(t.id)===preferred);
  if(selected && !selected.pending && selected.correct>=selected.minimum &&
    view.remaining.variant && selected.variantsSeen<selected.variants){
    return practice("variants",selected,view.remaining.variant);
  }
  const first=choose(topics.filter(t=>t.pending||(view.remaining.rep&&t.correct<t.minimum)));
  if(first){
    const missingCount=Math.max(0,first.total-first.correct);
    const needToGoal=Math.max(0,first.minimum-first.correct);
    const target=resolveStageSmartTargetCount({missingCount,needToGoal});
    return practice("coverage",first,Math.min(view.remaining.rep,target));
  }
  const variants=stageCandidates(view.pool,"variants");
  if(view.remaining.variant&&variants.length){
    // Xáo trộn trên toàn bộ ngân hàng trước khi giới hạn số câu.
    for(let i=variants.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [variants[i],variants[j]]=[variants[j],variants[i]];
    }
    return step("variants",variants.slice(0,view.remaining.variant));
  }
  const rest=choose(topics.filter(t=>t.correct<t.total));
  if(view.remaining.rep&&rest)return practice("representatives",rest,view.remaining.rep);
  if(view.completed)return step("complete");
  return step("review",stageCandidates(view.pool,"review"));
}
