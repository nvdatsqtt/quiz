import { learningDay } from "./learningTime.js";

/**
 * Xếp lượt theo giáo trình, dừng ở chuyên đề cần kiểm tra tiếp theo.
 * @param {object} plan Phạm vi đã chốt.
 * @param {object} view Tiến độ và các câu còn tồn tại.
 * @param {number} now Thời điểm dùng để ưu tiên ôn khác ngày.
 * @returns {object} Giai đoạn, tiến độ chương và danh sách ứng viên theo thứ tự.
 */
export function studyFlow(plan,view,now) {
  const groups=new Map();
  function group(name="Khác") {
    if(!groups.has(name))groups.set(name,{chapter:name,topics:[],reps:[]});
    return groups.get(name);
  }
  const byTopic=new Map();
  for(const t of plan.topics){
    const g=group(t.chapter);
    g.topics.push(t);
    byTopic.set(t.id,g);
  }
  const reps=view.pool.filter(q=>!q.variant);
  for(const q of reps)(byTopic.get(q.topicId)??group(q.chapter)).reps.push(q);
  const pending=new Map(view.pendingTopics.map(t=>[t.id,t]));
  const chapters=Array.from(groups.values(),g=>({
    chapter:g.chapter,total:g.reps.length,seen:g.reps.filter(q=>q.seen).length,
    minimum:Math.ceil(g.reps.length*Math.min(80,plan.goals.rep)/100),
    pending:g.topics.filter(t=>pending.has(t.id)).length
  }));
  const step=(phase,items=[],lesson=null)=>({phase,chapters,lesson,items});
  for(const c of chapters){
    const g=groups.get(c.chapter);
    let need=Math.min(view.remaining.rep,Math.max(0,c.minimum-c.seen));
    const batch=[];
    // Chia đều lượt đầu giữa các chuyên đề, luôn giới hạn theo phần thiếu của chương.
    const unseen=g.reps.filter(q=>!q.seen);
    for(const t of g.topics){
      if(pending.has(t.id))return step("coverage",batch,batch.length?null:pending.get(t.id));
      if(!need)continue;
      const topic=g.reps.filter(q=>q.topicId===t.id);
      const fresh=topic.filter(q=>!q.seen);
      const take=Math.min(need,Math.max(0,Math.ceil(topic.length*.8)-(topic.length-fresh.length)));
      batch.push(...fresh.slice(0,take));
      need-=take;
    }
    if(need)batch.push(...unseen.filter(q=>!batch.includes(q)).slice(0,need));
    if(batch.length)return step("coverage",batch);
  }
  const rest=reps.filter(q=>!q.seen).slice(0,view.remaining.rep);
  if(rest.length)return step("representatives",rest);
  const used=new Set(view.pool.filter(q=>q.variant&&q.seen).map(q=>q.parent));
  const variants=view.pool.filter(q=>q.variant&&!q.seen)
    .sort((a,b)=>Number(used.has(a.parent))-Number(used.has(b.parent))).slice(0,view.remaining.variant);
  if(variants.length)return step("variants",variants);
  if(view.completed)return step("complete");
  const weight=q=>Number(q.weak||(q.quality!=null&&q.quality<=3))*8+Number(q.due)*4+Number(learningDay(q.last)!==learningDay(now));
  return step("review",reps.filter(q=>q.seen&&!q.mastered).sort((a,b)=>weight(b)-weight(a)||a.last-b.last));
}
