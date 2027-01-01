import test from "node:test";
import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {useTheoryNavigation} from "../src/hooks/useTheoryNavigation.js";

const curriculum=[{stage:1,chapter:"Chương 1",topics:[{topic:"A"},{topic:"B"}]}];

/** Đọc dữ liệu điều hướng như cửa sổ lý thuyết, kể cả khi chưa mở. */
function renderNavigation(options) {
  let result;
  function Probe() {
    result=useTheoryNavigation({curriculum,activeStageNum:1,activeTopicName:"B",
      readTopicsMap:{},searchQuery:"",...options});
    return null;
  }
  renderToStaticMarkup(createElement(Probe));
  return result;
}

test("Cửa sổ đóng vẫn trả dữ liệu điều hướng cho trang quiz",()=>{
  assert.equal(renderNavigation({isOpen:false}).activeTopicData.topic,"B");
  assert.equal(renderNavigation({isOpen:false,curriculum:[]}).activeStage,null);
});

test("Mở đúng chuyên đề từ kế hoạch và cho quay lại chuyên đề trước",()=>{
  const nav=renderNavigation({isOpen:true,searchQuery:"B"});
  assert.equal(nav.activeTopicData.topic,"B");
  assert.equal(nav.prevStep.topic,"A");
  assert.equal(nav.canGoPrev,true);
  assert.equal(nav.canGoNext,false);
  assert.equal(nav.filteredTopics.length,1);
});
