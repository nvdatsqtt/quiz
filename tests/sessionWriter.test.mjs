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
