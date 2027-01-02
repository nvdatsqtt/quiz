import { learningDay } from "./learningTime.js";
import { studyFlow } from "./studyFlow.js";
import { masteryEvidence, needsReview } from "./learningMastery.js";

export const defaultSlots = [["07:00","10:00"],["11:20","12:00"],["14:00","17:00"],["19:00","21:30"]];
// Thứ tự: chuyên đề, đại diện, biến thể, lượt củng cố. Dùng làm trọng số cho đợt đầu.
export const adminSchedule = [
  [3,95,65,15],[0,0,30,20],[3,95,45,15],[3,80,55,35],
  [3,95,45,45],[0,0,30,20],[3,95,45,45],[3,75,75,40],
  [3,80,85,60],[0,0,30,25],[3,59,116,65],[2,0,90,30],
];
const goals = ["theory","rep","variant","mastery"];
const tasks = ["theory","rep","variant","review"];
const blank = () => ({theory:0, rep:0, variant:0, review:0});
const at = (date,time) => Date.parse(date+"T"+time+":00+07:00");
const duration = s => (s.end-s.start)/60000;
const pct = (n,p) => Math.ceil(n*p/100);

/** Tạo các buổi theo giờ Việt Nam, cho phép khung riêng hoặc ngày trống. */
export function dateSlots({start,end,slots,overrides={}}) {
  const from=at(start,"00:00"), to=at(end,"00:00");
  if(!Number.isFinite(from+to)||to<from||to-from>365*86400000) throw Error("Chọn thời gian hợp lệ trong vòng một năm.");
  const result=[];
  for(let day=from;day<=to;day+=86400000) {
    const date=learningDay(day);
    const list=overrides[date]??slots;
    if(!Array.isArray(list)||list.length>12) throw Error("Mỗi ngày tối đa 12 khung giờ.");
    for(const [a,b] of [...list].sort()) {
      const start=at(date,a),end=at(date,b);
      if(!(end>start)||start<result.at(-1)?.end) throw Error("Khung giờ bị trùng hoặc giờ kết thúc chưa hợp lệ.");
      result.push({date,start,end,busy:false,quota:blank()});
    }
  }
  if(!result.length) throw Error("Cần ít nhất một buổi học.");
  return result;
}

/** Chia số nguyên theo phần dư lớn nhất, giữ tổng đúng cả khi chỉ còn một buổi. */
function spread(n, weights) {
  const total=weights.reduce((a,b)=>a+b,0);
  if(!total) return weights.map(()=>0);
  const raw=weights.map(w=>n*w/total);
  const result=raw.map(Math.floor);
  const order=raw.map((x,i)=>({i,frac:x-result[i]})).sort((a,b)=>b.frac-a.frac);
  const rest=n-result.reduce((a,b)=>a+b,0);
  for(const {i} of order.slice(0,rest)) result[i]++;
  return result;
}

export function snapshot(facts) {
  return {
    questions:facts.questions.map(({id,variant,fingerprint,topicId,parent})=>({id,variant,fingerprint,topicId,parent})),
    topics:facts.topics.map(({id,chapter,topic,fingerprint})=>({id,chapter,topic,fingerprint})),
  };
}

/** Chốt tập ID, mục tiêu và lịch gốc. Không sao chép nội dung đề. */
export function createPlan(input,facts,now=Date.now(),template=null) {
  const slots=dateSlots(input);
  if(slots.at(-1).end<=now) throw Error("Hạn học đã qua.");
  const name=String(input.name||"").trim().slice(0,100);
  if(!name||!facts.questions.length) throw Error("Cần tên kế hoạch và ngân hàng câu hỏi.");
  const rates={};
  for(const key of goals) {
    const value=Number(input.goals?.[key]);
    if(!Number.isInteger(value)||value<0||value>100) throw Error("Mục tiêu phải từ 0 đến 100%.");
    rates[key]=value;
  }
  if(rates.mastery>rates.rep) throw Error("Tỷ lệ vững không thể lớn hơn tỷ lệ đại diện cần làm.");
  const plan={ name, created:now, inherit:input.inherit!==false, goals:rates, slots,
    ...snapshot(facts), status:"active", baselinePassed:facts.topics.filter(t=>t.passed).map(t=>t.id),
    reviewBudget:template?415:0, criteria:1 };
  const first=planView(plan,facts,now);
  if(!template) plan.reviewBudget=Math.ceil((first.remaining.rep+first.remaining.variant)*0.3);
  const quotas={...first.remaining,review:plan.reviewBudget};
  tasks.forEach((key,j)=>{
    const weights=slots.map((s,i)=>s.end<=now?0:template?.[i]?.[j]??duration(s));
    const parts=spread(quotas[key],weights.some(Boolean)?weights:slots.map(duration));
    slots.forEach((s,i)=>{ s.quota[key]=parts[i]; });
  });
  plan.initial={...first.done};
  return plan;
}

/** Rà độ phủ theo mã, tách lượt đầu khỏi lượt ôn, không cộng câu mới ngoài phạm vi. */
function progress(plan,facts,now,schedule) {
  const actual=new Map(facts.questions.map(q=>[q.id,q]));
  const topics=new Map(facts.topics.map(t=>[t.id,t]));
  const done={rep:0,variant:0,theory:0,mastery:0};
  const drift={added:0,removed:0,changed:0};
  const pendingTopics=[],pool=[],events=[];
  const before=new Set(plan.baselinePassed);
  const record=(time,key)=>{
    const slot=schedule.find(s=>!s.busy && s.start<=time && time<s.end);
    if(slot)slot.actual[key]++;
  };
  for(const t of plan.topics) {
    const current=topics.get(t.id);
    if(!current){drift.removed++;continue;}
    topics.delete(t.id);
    if(current.fingerprint!==t.fingerprint) drift.changed++;
    const stamp=Number(facts.checks?.[t.id]||0);
    if(current.passed && (plan.inherit || stamp>=plan.created)) {
      done.theory++;
      if(stamp && stamp>=plan.created && (!before.has(t.id)||!plan.inherit)) record(stamp,"theory");
    } else pendingTopics.push({...t,read:current.read && plan.inherit});
  }
  for(const q of plan.questions) {
    const current=actual.get(q.id);
    if(!current){drift.removed++;continue;}
    actual.delete(q.id);
    if(current.fingerprint!==q.fingerprint) drift.changed++;
    const key=q.variant?"variant":"rep";
    const attempts=(facts.evidence.get(q.id)?.attempts||[]).filter(a=>!a.instantRepeat && (plan.inherit||Date.parse(a.answeredAt)>=plan.created));
    const proof=masteryEvidence(attempts);
    const last=attempts.at(-1);
    const correct=!!last?.isCorrect;
    // Sang ngày học mới cần xác nhận lại chuỗi đúng chỉ diễn ra trong một ngày.
    proof.provisional=proof.provisional && learningDay(last.answeredAt)===learningDay(now);
    if(q.variant?attempts.length:correct) done[key]++;
    if(!q.variant && (proof.mastered||proof.provisional)) done.mastery++;
    attempts.forEach((a,i)=>{
      const time=Date.parse(a.answeredAt);
      if(time>=plan.created && time<=now) {
        // Một lần sửa sai thành đúng cũng đóng góp vào mục tiêu đại diện.
        const advances=q.variant?i===0:a.isCorrect&&!attempts[i-1]?.isCorrect;
        const category=advances?key:"review";
        record(time,category);
        events.push({...a,time,key:category});
      }
    });
    const weak=needsReview({...last,recentOutcomes:attempts.slice(-15).map(a=>a.isCorrect?"C":"W")});
    pool.push({...q,chapter:current.chapter,key,correct,seen:!!last,weak,...proof,last:Date.parse(last?.answeredAt)||0,
      due:!!current.due, reason:last?.reason, quality:last?.quality, type:current.type});
  }
  drift.added=actual.size+topics.size;
  return {done,drift,pendingTopics,pool,events};
}

/** Tổng hợp lịch theo dữ liệu hiện tại. Không ghi lại chỉ tiêu của những buổi đã kết thúc. */
export function planView(plan,facts,now=Date.now()) {
  const schedule=plan.slots.map(s=>({...s,actual:blank(),quota:{...s.quota}}));
  const {done,drift,pendingTopics,pool,events}=progress(plan,facts,now,schedule);
  const rep=plan.questions.filter(q=>!q.variant).length;
  const total={rep,variant:plan.questions.length-rep,theory:plan.topics.length,mastery:rep};
  const target={},remaining={};
  for(const key of goals) {
    target[key]=pct(total[key],plan.goals[key]);
    remaining[key]=Math.max(0,target[key]-done[key]);
  }
  const available=schedule.filter(s=>!s.busy && s.end>now);
  const minutes=available.reduce((n,s)=>n+(s.end-Math.max(now,s.start))/60000,0);
  const review=Math.max(0,plan.reviewBudget-events.filter(x=>x.key==="review").length);
  for(const s of schedule)if(s.busy&&s.end>now)s.quota=blank();
  const next=available[0]||null;
  const samples=events.filter(e=>e.seconds>0 && e.seconds<=600);
  const calibrated=samples.length>=15 && now-Math.min(...samples.map(e=>e.time))>=1200000;
  const mean=rows=>rows.slice(-100).reduce((v,e)=>v+e.seconds,0)/Math.min(rows.length,100);
  // Giữ cả thời gian đọc lời giải đã ghi trong lịch sử khi mẫu chỉ đo thời gian chọn.
  const seconds=calibrated?Math.max(mean(samples),facts.seconds||0):facts.seconds||40;
  const pace=key=>{
    const rows=samples.filter(e=>e.key===key);
    return calibrated && rows.length>=5?Math.max(mean(rows),facts.seconds||0):seconds;
  };
  const theoryMinutes=pendingTopics.slice(0,remaining.theory).reduce((n,t)=>n+(t.read?5:10),0);
  // Phân bổ thời gian theo thứ tự học. Chỉ buổi giao giữa hai giai đoạn mới có cả hai nhóm.
  const weights=available.map(s=>s.end-Math.max(now,s.start));
  const stages=[
    {seconds:theoryMinutes*60+remaining.rep*pace("rep"),counts:{theory:remaining.theory,rep:remaining.rep}},
    {seconds:remaining.variant*pace("variant"),counts:{variant:remaining.variant}},
    {seconds:review*pace("review"),counts:{review}}
  ];
  const capacity=spread(Math.ceil(stages.reduce((n,x)=>n+x.seconds,0)),weights);
  for(const stage of stages){
    let left=stage.seconds;
    const shares=capacity.map((space,i)=>{
      const take=Math.min(left,space);
      left-=take;
      capacity[i]-=take;
      return take;
    });
    for(const [key,n] of Object.entries(stage.counts)){
      const parts=spread(n,shares.some(Boolean)?shares:weights);
      available.forEach((s,i)=>{s.quota[key]=s.actual[key]+parts[i];});
    }
  }
  const reserve=available.reduce((n,s)=>n+Math.min((s.end-Math.max(s.start,now))/60000*.2,duration(s)>=120?30:0),0);
  const workload=remaining.rep*pace("rep")+remaining.variant*pace("variant");
  const costs=pool.filter(x=>!x.variant&&!x.mastered&&!x.provisional).map(x=>Math.max(1,3-x.independentCorrect-(x.correct?0:1))).sort((a,b)=>a-b);
  const confirmations=costs.slice(0,remaining.mastery).reduce((a,b)=>a+b,0);
  const estimate=extra=>Math.ceil(theoryMinutes+reserve+(workload+extra*pace("review"))/60);
  // Lượt ngoài giờ vẫn góp vào độ phủ và giảm phần còn học, không trừ chỉ tiêu lần hai.
  const scheduledAttempts=schedule.reduce((n,{actual})=>n+actual.rep+actual.variant+actual.review,0);
  return {done,total,target,remaining,drift,schedule,next,outsideAttempts:events.length-scheduledAttempts,minutes:Math.floor(minutes),seconds,
    needed:estimate(review), fullNeeded:estimate(Math.max(review,confirmations)), review, pool,
    pendingTopics:pendingTopics.slice(0,remaining.theory),
    completed:goals.every(k=>!remaining[k]), attempts:events.length};
}

/** Chỉ lấy câu cùng giai đoạn, không bù lượt ngắn bằng câu đã làm. */
export function selectRound(plan,facts,now=Date.now(),size=20) {
  const view=planView(plan,facts,now);
  return view.next ? studyFlow(plan,view,now).items.slice(0,size).map(q=>q.id) : [];
}
