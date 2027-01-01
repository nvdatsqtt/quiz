import client,{initDb} from "@/lib/turso";
import { createPlan, snapshot } from "@/lib/studyPlan";
import { studyFacts, publicPlan, savePlan } from "@/lib/studyPlanServer";
import { randomUUID } from "node:crypto";

export const dynamic="force-dynamic";

async function find(username,id) {
  const row=(await client.execute({
    sql:"SELECT * FROM study_plans WHERE username=? AND id=?",args:[username,id],
  })).rows[0];
  if(!row)throw Error("Không tìm thấy kế hoạch.");
  return {...row,plan:JSON.parse(row.plan_json)};
}

export async function GET(request) {
  try {
    await initDb();
    const p=new URL(request.url).searchParams;
    const username=p.get("username"),id=p.get("id");
    if(!username)return Response.json({error:"Thiếu tài khoản."},{status:400});
    if(!id){
      const {rows}=await client.execute({
        sql:`SELECT id,subject,version,json_extract(plan_json,'$.name') name,json_extract(plan_json,'$.status') status
          FROM study_plans WHERE username=? ORDER BY updated_at DESC`,args:[username],
      });
      return Response.json({plans:rows});
    }
    const row=await find(username,id);
    const facts=await studyFacts(client,username,row.subject);
    return Response.json({id,subject:row.subject,version:row.version,
      ...publicPlan(row.plan,facts,Date.now(),Number(p.get("minutes"))||0,p.get("topic")||"")});
  }catch{return Response.json({error:"Không tải được kế hoạch. Thử lại sau."},{status:500});}
}

export async function POST(request) {
  try {
    await initDb();
    const {username,subject,input,preview}=await request.json();
    if(!username||!subject||!input)throw Error("Thiếu tài khoản, môn hoặc thông tin lịch.");
    const facts=await studyFacts(client,username,subject);
    const plan=createPlan(input,facts);
    if(preview)return Response.json(publicPlan(plan,facts));
    const id=randomUUID();
    await savePlan(client,{id,username,subject,plan});
    return Response.json({id});
  }catch(e){return Response.json({error:e.message},{status:400});}
}

export async function PATCH(request) {
  try {
    await initDb();
    const {username,id,version,action,index,input,preview}=await request.json();
    const row=await find(username,id);
    if(!version||version!==row.version)throw Error("Lịch đã thay đổi trên thiết bị khác. Tải lại trước khi sửa.");
    const {plan,subject}=row;
    if(action==="busy") {
      const slot=plan.slots[index];
      if(!slot||slot.end<=Date.now())throw Error("Buổi đã qua.");
      slot.busy=!slot.busy;
    }else if(action==="status") {
      plan.status=plan.status==="paused"?"active":"paused";
    }else if(action==="refresh"||action==="adjust"){
      const facts=await studyFacts(client,username,subject);
      if(action==="refresh"){
        const {questions,topics}=snapshot(facts);
        Object.assign(plan,{questions,topics});
      }else{
        const updated=createPlan({...input,inherit:plan.inherit},facts);
        const past=plan.slots.filter(s=>s.end<=Date.now());
        plan.slots=[...past,...updated.slots.filter(s=>s.end>Date.now())];
        plan.goals=updated.goals;
        plan.name=updated.name;
        if(preview)return Response.json(publicPlan(plan,facts));
      }
    }else throw Error("Thao tác chưa được hỗ trợ.");
    return Response.json({version:await savePlan(client,{id,username,subject,plan,version})});
  }catch(e){return Response.json({error:e.message},{status:409});}
}
