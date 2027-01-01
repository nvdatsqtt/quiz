import test from "node:test";
import assert from "node:assert/strict";
import {createSessionWriter} from "../src/lib/sessionWriter.js";

test("Đồng hồ không đẩy lùi lần lưu, chọn đáp án ưu tiên bản mới nhất",async()=>{
  const sent=[];
  let delay,fire;
  const writer=createSessionWriter(async data=>sent.push(data), (fn,ms)=>{fire=fn;delay=ms;return 1},()=>{});
  writer.schedule(1,false);
  const first=fire;
  writer.schedule(2,false);
  assert.equal(first,fire);
  assert.equal(delay,15000);
  await fire();
  writer.schedule(3,false);
  writer.schedule(4,true);
  assert.equal(delay,600);
  writer.schedule(5,false);
  await fire();
  assert.deepEqual(sent,[2,5]);
});

test("Xóa phiên đợi ghi xong và hủy bản đang chờ",async()=>{
  const sent=[];
  let release;
  const gate=new Promise(resolve=>{release=resolve});
  const writer=createSessionWriter(async data=>{await gate;sent.push(data)});
  writer.schedule(1,true);
  const saving=writer.flush();
  writer.schedule(2,true);
  const clearing=writer.clear(()=>sent.push("xóa"));
  assert.deepEqual(sent,[]);
  release();
  await Promise.all([saving,clearing]);
  await writer.flush();
  assert.deepEqual(sent,[1,"xóa"]);
});

test("Mất phản hồi sau commit: retry đúng snapshot trước khi gửi bản tiếp hoặc xóa", async()=>{
  let remote=null, lose=true;
  const calls=[];
  const writer=createSessionWriter(async data=>{
    const base=data.getExpectedVersion();
    calls.push([data.session.updatedAt,base]);
    if(remote && base!==remote.sessionVersion){
      if(base+1===remote.sessionVersion && remote.updatedAt===data.session.updatedAt) {
        data.onResult({status:"saved",sessionVersion:remote.sessionVersion});return true;
      }
      data.onResult({status:"conflict"});return false;
    }
    remote={...data.session,sessionVersion:base+1};
    if(lose){lose=false;data.onResult({status:"unavailable"});return false;}
    data.onResult({status:"saved",sessionVersion:remote.sessionVersion});return true;
  });
  const payload=updatedAt=>({key:"key",session:{sessionId:"id",sessionVersion:0,updatedAt}});
  writer.schedule(payload(1),true);await writer.flush();
  writer.schedule(payload(2),true);await writer.flush();
  assert.deepEqual(calls,[[1,0],[1,0],[2,1]]);
  assert.equal(remote.sessionVersion,2);
  lose=true;writer.schedule(payload(3),true);await writer.flush();
  const cleared=await writer.clear(version=>version===remote.sessionVersion,{key:"key",sessionId:"id",sessionVersion:2});
  assert.equal(cleared,true);
  assert.deepEqual(calls.slice(-2),[[3,2],[3,2]]);
});

test("DELETE mất ACK retry cùng tham số, không retry CAS xung đột",async()=>{
 const {deleteSession}=await import("../src/lib/sessionWriter.js");
 const calls=[];
 const first=await deleteSession("key=k&sessionId=s&sessionVersion=1",async(url,options)=>{
   calls.push([url,options.method]);
   if(calls.length===1)throw Error("mất ACK");
   return {ok:true,json:async()=>({success:true})};
 });
 assert.equal(first.ok,true);
 assert.deepEqual(calls[0],calls[1]);
 let count=0;
 const clash=await deleteSession("key=k",async()=>{count++;return {ok:false,status:409,json:async()=>({error:"CAS khác"})}});
 assert.deepEqual(clash,{ok:false,reason:"CAS khác"});
 assert.equal(count,1);
});

test("Writer mới sau reload retry journal đúng payload, giữ CAS khác thiết bị",async()=>{
  const {createQuizSessionSnapshot,quizSessionStorageKey}=await import("../src/lib/quizSessionStorage.js");
  const {randomUUID}=await import("node:crypto");
  const original=Object.getOwnPropertyDescriptor(globalThis,"localStorage"),cache=new Map();
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)}});
  try{
    const scope={username:"fixture",subject:"mmt",studyMode:"practice",practiceMode:"normal"},key=quizSessionStorageKey(scope);
    const ids=[randomUUID(),randomUUID()];
    const session=createQuizSessionSnapshot({...scope,sessionId:"sid",sessionVersion:0,
      questions:[{id:"q1",question:"A?",options:[{id:ids[0],text:"A"},{id:ids[1],text:"B"}],correct_option_id:ids[0],content_revision:1}]},100);
    const data={key,username:scope.username,subject:scope.subject,session};
    let first=createSessionWriter(async req=>req.onResult({status:"unavailable"}));
    first.schedule(data,true);await first.flush();
    const calls=[];
    let second=createSessionWriter(async req=>{
      calls.push(req.session.updatedAt);
      req.onResult({status:"conflict",reason:"Máy chủ có payload khác"});
    });
    second.schedule({...data,session:{...session,updatedAt:101}},true);
    assert.equal(await second.flush(),false);
    assert.deepEqual(calls,[100]); // không gửi snapshot mới qua CAS đã xung đột
    assert.equal(cache.size,1);
    second=createSessionWriter(async req=>{
      calls.push(req.session.updatedAt);
      req.onResult({status:"saved",sessionVersion:req.getExpectedVersion()+1});
    });
    second.schedule({...data,session:{...session,updatedAt:102}},true);
    assert.equal(await second.flush(),true);
    assert.deepEqual(calls,[100,100,102]);
    assert.equal(cache.size,0);
  }finally{
    if(original)Object.defineProperty(globalThis,"localStorage",original);
    else delete globalThis.localStorage;
  }
});

test("Đóng phiên generation mới chỉ dùng ACK watermark của cùng generation",async()=>{
 const seen=[];
 const writer=createSessionWriter(async data=>{data.onResult({status:"saved",sessionVersion:data.getExpectedVersion()+1})});
 const data=generation=>({key:"key-gen",session:{sessionId:"sid-gen",sessionGeneration:generation,sessionVersion:0}});
 writer.schedule(data("old"),true);await writer.flush();
 writer.schedule(data("new"),true);await writer.flush();
 await writer.clear(version=>{seen.push(version);return true;},{key:"key-gen",sessionId:"sid-gen",sessionVersion:0,sessionGeneration:"new"});
 assert.deepEqual(seen,[1]);
});
