import {NextResponse} from "next/server";
import client,{initDb} from "@/lib/turso";
import {resolveSessionConflict,autoAdvanceSessionConflict} from "@/lib/quizSessionConflictServer";
export async function POST(request){
  try{
    await initDb();
    const body=await request.json();
    const result=await (body.action==="auto"?autoAdvanceSessionConflict:resolveSessionConflict)(client,body);
    return NextResponse.json(result,{status:result.ok?200:result.status??409});
  }catch(error){
    console.error("[Quiz conflict]",error);
    return NextResponse.json({ok:false,error:"Không xác nhận được lựa chọn. Các bản lưu chưa được thay thế; tải lại để đối chiếu."},{status:500});
  }
}
