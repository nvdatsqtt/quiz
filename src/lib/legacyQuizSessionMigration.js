// Migration một lần trên bản sao dữ liệu gốc; runtime không gọi module này.
import {readOptionIdentity} from "./questionOptionIds.js";
import {inspectSessionRestore,sanitizeQuizSession,captureSessionQuestion} from "./quizSessionStorage.js";

/** Quy đổi phiên v1 khi đối chiếu được nội dung lưu và đúng revision nguồn gốc. */
export function migrateLegacyQuizSession(value, originalQuestions) {
  const unresolved=reason=>({status:"unresolved",reason});
  if(value?.version===2){
    return inspectSessionRestore(value).status==="ready" ? {status:"migrated",session:value} : unresolved("Phiên v2 lỗi.");
  }
  if(value?.version!==1||!Array.isArray(value.questionKeys)||!Array.isArray(value.optionOrders)||
      value.questionKeys.length!==value.optionOrders.length||!value.questionKeys.length) return unresolved("Thiếu bằng chứng thứ tự cũ.");
  if(!value.sessionId) return unresolved("Thiếu ID phiên gốc; không tạo ID thay thế tự động.");
  const bank=new Map();
  for(const q of originalQuestions||[]){
    const key=`id:${q.id}`;
    bank.set(key,bank.has(key)?null:q);
  }
  const snapshots=[], ids=[], revisions=[];
  for(let i=0;i<value.questionKeys.length;i++){
    const key=value.questionKeys[i], oldOrder=value.optionOrders[i], orig=bank.get(key);
    const identity=readOptionIdentity(orig);
    if(!identity||!Array.isArray(oldOrder)||new Set(oldOrder).size!==oldOrder.length||
       oldOrder.length!==identity.options.length||!oldOrder.every(t=>identity.options.filter(x=>x===t).length===1)) {
      return unresolved(`Câu ${i+1} không có đối chiếu text duy nhất từ phiên bản gốc.`);
    }
    const old=value.questionSnapshots?.[i];
    const order=oldOrder.map(t=>identity.optionIds[identity.options.indexOf(t)]);
    if(value.questionRevisions?.[i]!=null&&value.questionRevisions[i]!==identity.revision ||
       value.optionIdOrders?.[i]!=null&&JSON.stringify(value.optionIdOrders[i])!==JSON.stringify(order)) return unresolved(`Metadata cũ không khớp câu ${i+1}.`);
    if(old){
      if(old.id!==orig.id||old.question!==orig.question||
         JSON.stringify(old.options)!==JSON.stringify(oldOrder)||old.answer!==identity.options[identity.optionIds.indexOf(identity.correctOptionId)]) return unresolved(`Snapshot cũ không khớp nội dung gốc câu ${i+1}.`);
    } else if(identity.revision!==1){
      return unresolved(`Không chứng minh được revision câu ${i+1}.`);
    }
    // Nội dung cũ có thể dùng hint/image tại thời điểm làm; giữ nguyên snapshot nếu có.
    const snapshot=captureSessionQuestion({...orig,...(old||{}),options:oldOrder.map((text,i)=>({id:order[i],text})),
      correct_option_id:identity.correctOptionId,content_revision:identity.revision});
    if(!snapshot) return unresolved(`Không dựng được snapshot câu ${i+1}.`);
    snapshots.push(snapshot);ids.push(order);revisions.push(identity.revision);
  }
  function migrateChoice(item,i){
    const text=item?.selectedOption??null;
    const id=text===null?null:ids[i][value.optionOrders[i].indexOf(text)];
    if(id===undefined||item?.selectedOptionId!=null&&item.selectedOptionId!==id) throw Error("Lựa chọn cũ mâu thuẫn.");
    const correct=readOptionIdentity(snapshots[i]).correctOptionId;
    if(typeof item?.isCorrect==="boolean"&&id!==null&&item.isCorrect!==(id===correct)) throw Error("Kết quả cũ mâu thuẫn.");
    if(id===null&&item?.isCorrect===true) throw Error("Không có lựa chọn cho kết quả đúng.");
    const rest={...(item||{})};
    delete rest.selectedOption;
    return {...rest,selectedOptionId:id};
  }
  try{
    const progress={};
    for(const[i,x]of Object.entries(value.quizProgress||{})){
      if(!ids[Number(i)]) return unresolved("Chỉ số tiến độ cũ không hợp lệ.");
      progress[i]=migrateChoice(x,Number(i));
    }
    const current=migrateChoice({selectedOption:value.selectedOption,selectedOptionId:value.selectedOptionId},value.currentQuestionIndex??0);
    const rest={...value};
    delete rest.selectedOption;
    delete rest.optionOrders;
    const session=sanitizeQuizSession({...rest,version:2,sessionVersion:0,optionIdOrders:ids,
      questionRevisions:revisions,questionSnapshots:snapshots,quizProgress:progress,selectedOptionId:current.selectedOptionId});
    return inspectSessionRestore(session).status==="ready"?{status:"migrated",session}:unresolved("Không xác minh được phiên sau chuyển đổi.");
  } catch(error){return unresolved(error.message);}
}
