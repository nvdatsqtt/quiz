import {studyRecap} from "./studyRecap.js";
import { createHash } from "node:crypto";
import { readEvidence } from "./studyEvidence.js";
import { isQuestionDueToday } from "./spacedRepetition.js";
import { studyFlow } from "./studyFlow.js";
import { planView } from "./studyPlan.js";

const fingerprint = values => createHash("sha256").update(JSON.stringify(values)).digest("hex").slice(0,16);

/** Ghép đúng cặp chương và chuyên đề, không suy ra liên kết theo số chương. */
export async function studyFacts(db,username,subject) {
  const query=async(sql,...args)=>(await db.execute({sql,args})).rows;
  const [bank, topics, checks, history, users, evidence]=await Promise.all([
    query(`SELECT q.id,q.chapter,q.topic,q.question_role,q.parent_question_id,q.q_type,q.question,q.options,q.answer
           FROM question_current q JOIN subjects s ON q.subject_id=s.id WHERE lower(s.name)=lower(?) ORDER BY q.id`,subject),
    query(`SELECT t.id,t.topic,c.chapter,t.quick_checks_json,k.completed_at,
           (SELECT group_concat(content) FROM (SELECT content FROM theory_blocks WHERE topic_id=t.id AND is_archived=0 ORDER BY sort_order,id)) content
           FROM theory_topics t JOIN theory_chapters c ON c.id=t.chapter_id
           LEFT JOIN study_topic_checks k ON k.topic_id=t.id AND k.username=?
           WHERE lower(c.subject)=lower(?) AND t.is_archived=0 ORDER BY c.sort_order,c.stage,t.topic_order,t.id`,username,subject),
    query("SELECT read_topics_json,quick_checks_json FROM user_theory_progress WHERE lower(username)=lower(?) AND lower(subject)=lower(?)",username,subject),
    query("SELECT timeSpent t, correctAnswers+wrongAnswers n FROM quiz_history WHERE lower(username)=lower(?) AND lower(subject)=lower(?) AND timeSpent>0 AND correctAnswers+wrongAnswers>0 ORDER BY date DESC LIMIT 20",username,subject),
    query("SELECT question_stats FROM users WHERE lower(username)=lower(?)",username),
    readEvidence(db,username,subject),
  ]);
  if(!users.length) throw Error("Không tìm thấy tài khoản.");
  const stats=new Map(JSON.parse(users[0].question_stats||"[]").map(x=>[x.id,x]));
  const read=JSON.parse(checks[0]?.read_topics_json||"{}"), selected=JSON.parse(checks[0]?.quick_checks_json||"{}");
  const lookup=new Map();
  const curriculum=topics.map((t,i)=>{
    const key=t.chapter.trim()+"|||"+t.topic.trim();
    lookup.set(key,{id:t.id,index:i});
    const qs=JSON.parse(t.quick_checks_json||"[]");
    const passed=qs.length?qs.every((q,j)=>Number(selected[key]?.[j])===Number(q.answerIndex)):!!read[key];
    return {id:t.id,topic:t.topic,chapter:t.chapter,read:!!read[key],passed,
      fingerprint:fingerprint([t.topic,t.content,t.quick_checks_json])};
  });
  const questions=bank.map(q=>{
    const topic=lookup.get((q.chapter||"").trim()+"|||"+(q.topic||"").trim());
    return {id:q.id,chapter:q.chapter,variant:q.question_role==="variant",parent:q.parent_question_id,topicId:topic?.id,
      order:topic?.index??9999,type:q.q_type,nextReviewAt:stats.get(q.id)?.nextReviewAt,due:isQuestionDueToday(stats.get(q.id)),
      fingerprint:fingerprint([q.question,q.options,q.answer,q.question_role,q.parent_question_id])};
  }).sort((a,b)=>a.order-b.order);
  const seconds=history.length?history.reduce((n,x)=>n+x.t,0)/history.reduce((n,x)=>n+x.n,0):40;
  return {questions, topics:curriculum, evidence, seconds, checks:Object.fromEntries(topics.map(t=>[t.id,t.completed_at]))};
}

/** Chỉ trả các số tổng hợp và ID cần cho lượt học, không đưa lịch sử chi tiết lên trang chủ. */
export function publicPlan(plan,facts,now=Date.now(),minutes=0,preferred="") {
  const {pool,...view}=planView(plan,facts,now);
  const size=minutes?Math.min(60,Math.max(1,Math.floor(minutes*60/view.seconds))):20;
  const {items,...flow}=studyFlow(plan,{...view,pool},now,preferred);
  const ids=view.next?items.slice(0,size).map(q=>q.id):[];
  const reasons={};
  for(const item of pool)if(item.reason)reasons[item.reason]=(reasons[item.reason]||0)+1;
  return {...view,flow,recap:studyRecap(plan,facts,now),ids, reasons,name:plan.name,status:plan.status,goals:plan.goals,inherit:plan.inherit,
    initial:plan.initial,created:plan.created};
}

/** Chỉ thay bản kế hoạch đúng phiên bản, tránh ghi đè khi hai thiết bị cùng chỉnh lịch. */
export async function savePlan(db,{id,username,subject,plan,version=0}) {
  const stamp=new Date().toISOString();
  const result=await db.execute(version?{
    sql:"UPDATE study_plans SET plan_json=?,version=version+1,updated_at=? WHERE id=? AND username=? AND version=?",
    args:[JSON.stringify(plan),stamp,id,username,version],
  }:{
    sql:"INSERT OR IGNORE INTO study_plans(id,username,subject,plan_json,updated_at) VALUES(?,?,?,?,?)",
    args:[id,username,subject,JSON.stringify(plan),stamp],
  });
  if(!result.rowsAffected) throw Error("Lịch đã thay đổi. Hãy tải lại trước khi chỉnh.");
  return version+1;
}
