import test from "node:test";
import assert from "node:assert/strict";
import {historyDisplayPolicy,resolveHistoryDetail} from "../src/lib/historyUtils.js";

const baseline={id:"q1",question:"Câu tham chiếu",options:["A","B"],answer:"B",option_ids:["a","b"],correct_option_id:"b",content_revision:1,images:[]};
test("UI: tham chiếu migration có nhãn riêng, key không thành đáp án của lượt cũ",()=>{
  const reference={id:"q1",provenance:"legacy_baseline_reference",referenceSelectedOptionId:"b",referenceQuestionRevision:1,questionRevision:null,selectedOptionId:null,isCorrect:null};
  const detail=resolveHistoryDetail(reference,null,baseline);
  const policy=historyDisplayPolicy(detail);
  assert.match(policy.notice,/Bản tham chiếu lúc chuyển đổi, không xác minh phiên bản gốc/);
  assert.equal(policy.referenceKeyIndex,1);
  assert.equal(policy.explanationLabel,"giải thích tham chiếu");
  assert.equal(policy.showExplanation,true);
  assert.equal(detail.historical_correct_index,-1);
  assert.equal(detail.user_selected,1);
  assert.equal(detail.user_selected_option_id,null);
  assert.equal(detail.answer_status,"unknown");
});
test("UI: bản gốc có giải thích gốc, deleted unresolved chỉ lưu bằng chứng",()=>{
  const exact=resolveHistoryDetail({id:"q1",provenance:"exact_revision",questionRevision:1,selectedOptionId:"b",isCorrect:true},null,baseline);
  assert.equal(historyDisplayPolicy(exact).notice,null);
  assert.equal(historyDisplayPolicy(exact).referenceKeyIndex,-1);
  const deleted=resolveHistoryDetail({id:"deleted",provenance:"legacy_unresolved",isCorrect:false,legacyEvidence:{selectedText:"Cũ"}},null,null);
  const policy=historyDisplayPolicy(deleted);
  assert.match(policy.notice,/đã bị xóa/);
  assert.equal(policy.showExplanation,false);
  assert.equal(policy.referenceKeyIndex,-1);
  assert.equal(deleted.answer_status,"wrong");
  assert.equal(deleted.user_selected_text,"Cũ");
});
