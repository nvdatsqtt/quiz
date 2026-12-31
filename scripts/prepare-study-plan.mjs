import {createClient} from "@libsql/client";
import {studySchema} from "../src/lib/studySchema.js";
import {createPlan,planView,defaultSlots,adminSchedule} from "../src/lib/studyPlan.js";
import {studyFacts,savePlan} from "../src/lib/studyPlanServer.js";
import assert from "node:assert/strict";

// Mặc định chỉ chạy trên bản sao SQLite. Đợt đầu có mã cố định để chạy lại không tạo trùng.
const apply=process.argv.includes("--apply");
const db=createClient({url:process.env.TURSO_DATABASE_URL,authToken:process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN});
const username="Admin",subject="Mạng Máy tính",id="mmt-admin-20270103";
try {
  if(!apply&&!process.env.TURSO_DATABASE_URL.startsWith("file:")) throw Error("Cần DB thử cho bước kiểm tra trước.");
  await db.batch(studySchema,"write");
  const facts=await studyFacts(db,username,subject);
  const input={name:"Ôn thi Mạng Máy tính · 03/01",start:"2027-01-01",end:"2027-01-03",inherit:true,
    slots:defaultSlots,goals:{rep:100,variant:80,theory:100,mastery:80}};
  const existing=await db.execute({sql:"SELECT plan_json FROM study_plans WHERE id=? AND username=?",args:[id,username]});
  const plan=existing.rows.length?JSON.parse(existing.rows[0].plan_json):createPlan(input,facts,Date.now(),adminSchedule);
  const view=planView(plan,facts);
  assert.deepEqual(view.total,{rep:791,variant:1059,theory:38,mastery:791});
  assert.equal(view.schedule.length,12);
  if(!existing.rows.length)await savePlan(db,{id,username,subject,plan});
  const verify=await db.execute({sql:"SELECT plan_json FROM study_plans WHERE id=? AND username=?",args:[id,username]});
  assert.equal(verify.rows.length,1);
  assert.equal(JSON.parse(verify.rows[0].plan_json).questions.length,1850);
  console.log({apply,done:view.done,remaining:view.remaining,first:view.next?.quota,minutes:view.minutes,
    needed:view.needed,fullNeeded:view.fullNeeded,review:view.review});
}finally{db.close();}
