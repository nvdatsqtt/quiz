import test from "node:test";
import assert from "node:assert/strict";

import {
  safeEvalMathExpression,
  calculateBottleneckPipeline,
  calculateSubnetSteps,
} from "../src/lib/miniLabs.js";
import {
  buildHintV3Messages,
  parseHintV3Json,
  buildFeynmanEvalMessages,
  parseFeynmanEvalJson,
} from "../src/lib/aiPrompts.js";

test("safeEvalMathExpression tính chính xác biểu thức an toàn và chặn ký tự nguy hiểm", () => {
  assert.equal(safeEvalMathExpression("(1000*8)/(10*10^6)").value, 0.0008);
  assert.equal(safeEvalMathExpression("2^5 - 2").value, 30);
  assert.equal(safeEvalMathExpression("(256 - 224) * 3").value, 96);
  assert.equal(safeEvalMathExpression("((2+3)*4)/5").value, 4);
  assert.equal(safeEvalMathExpression("-5 + 12").value, 7);

  assert.equal(safeEvalMathExpression("process.exit(1)").ok, false);
  assert.equal(safeEvalMathExpression("10 / 0").ok, false);
  assert.equal(safeEvalMathExpression("2 + (3").ok, false);
  assert.equal(safeEvalMathExpression("").ok, false);
});

test("calculateBottleneckPipeline xác định đúng nút cổ chai và tốc độ pipeline", () => {
  const sim = calculateBottleneckPipeline({
    packetBytes: 1000,
    packetCount: 5,
    link1Mbps: 10,
    link2Mbps: 2,
    distanceKm: 100,
  });

  assert.equal(sim.packetBits, 8000);
  assert.equal(sim.bottleneckLink, 2);
  assert.equal(sim.bottleneckMbps, 2);
  assert.equal(sim.dTrans1Ms, 0.8);
  assert.equal(sim.dTrans2Ms, 4);
  assert.equal(sim.dPropMs, 0.5);
  assert.ok(sim.pipelineTotalMs < sim.sequentialTotalMs);
  assert.ok(sim.speedupRatio > 1);
});

test("calculateSubnetSteps giải đúng IPv4 CIDR /27, /30 và báo lỗi định dạng sai", () => {
  const s27 = calculateSubnetSteps("192.168.10.75/27");
  assert.equal(s27.ok, true);
  assert.equal(s27.subnetMask, "255.255.255.224");
  assert.equal(s27.blockSize, 32);
  assert.equal(s27.networkAddress, "192.168.10.64");
  assert.equal(s27.broadcastAddress, "192.168.10.95");
  assert.equal(s27.firstHost, "192.168.10.65");
  assert.equal(s27.lastHost, "192.168.10.94");
  assert.equal(s27.usableHosts, 30);
  assert.equal(s27.steps.length, 4);

  const s30 = calculateSubnetSteps("10.1.5.9/30");
  assert.equal(s30.ok, true);
  assert.equal(s30.usableHosts, 2);
  assert.equal(s30.networkAddress, "10.1.5.8");
  assert.equal(s30.broadcastAddress, "10.1.5.11");

  assert.equal(calculateSubnetSteps("999.1.1.1/24").ok, false);
  assert.equal(calculateSubnetSteps("192.168.1.1").ok, false);
});

test("buildHintV3Messages và parseHintV3Json kiểm tra đủ số lượng phương án", () => {
  const msgs = buildHintV3Messages({
    subject: "Mạng máy tính",
    question: "TCP chạy ở tầng nào?",
    options: ["Vật lý", "Liên kết", "Mạng", "Giao vận"],
    correctAnswer: "Giao vận",
  });
  assert.ok(msgs[0].content.includes("optionHints"));
  assert.ok(msgs[1].content.includes("Giao vận"));

  const okRaw = JSON.stringify({ optionHints: ["Sai 1", "Sai 2", "Sai 3", "Đúng ở tầng 4"] });
  assert.deepEqual(parseHintV3Json(okRaw, 4), {
    optionHints: ["Sai 1", "Sai 2", "Sai 3", "Đúng ở tầng 4"],
  });
  assert.equal(parseHintV3Json(JSON.stringify({ optionHints: ["A", "B"] }), 4), null);
});

test("buildFeynmanEvalMessages và parseFeynmanEvalJson chuẩn hóa điểm 0-100", () => {
  const msgs = buildFeynmanEvalMessages({
    subject: "Mạng máy tính",
    title: "ARP",
    referenceContent: "ARP ánh xạ IP sang MAC bằng Broadcast Request và Unicast Reply.",
    userExplanation: "ARP giúp tìm địa chỉ MAC từ IP trong cùng mạng LAN.",
  });
  assert.ok(msgs[0].content.includes("Feynman"));

  const raw = "```json\n" + JSON.stringify({
    score: 108,
    verdict: "Hiểu tốt ý chính.",
    strengths: ["Nêu đúng ánh xạ IP sang MAC"],
    missingPoints: ["Chưa nhắc Broadcast Request / Unicast Reply"],
    conciseSummary: "ARP ánh xạ IP -> MAC trong LAN.",
  }) + "\n```";
  const parsed = parseFeynmanEvalJson(raw);
  assert.ok(parsed);
  assert.equal(parsed.score, 100);
  assert.equal(parsed.strengths.length, 1);
  assert.equal(parsed.missingPoints.length, 1);
  assert.equal(parseFeynmanEvalJson("not json"), null);
});
