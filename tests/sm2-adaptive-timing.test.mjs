import assert from "node:assert/strict";
import test from "node:test";
import {
  applyAdaptiveSm2Feedback,
  DEFAULT_SM2_TIMING_CONFIG,
  getEffectiveTimingMultipliers,
  MAX_ADAPTIVE_SCALE,
  MIN_ADAPTIVE_SCALE,
  normalizeSm2TimingConfig,
  resetAdaptiveCalibration,
} from "../src/lib/sm2AdaptiveTiming.js";
import {
  computeDynamicTimeThresholds,
  evaluateAutoSm2Quality,
} from "../src/lib/spacedRepetition.js";

const THEORY_Q = {
  q_type: "theory",
  difficulty: "medium",
  question: "Giao thức nào hoạt động ở tầng giao vận TCP/IP?",
  options: ["TCP", "IP", "ARP", "Ethernet"],
};

const PACKET_Q = {
  q_type: "packet_analysis",
  difficulty: "medium",
  question: "Quan sát gói tin TCP thu được trên đường truyền mạng nội bộ có các cờ SYN và ACK được bật hãy cho biết bước tiếp theo của bắt tay ba bước là gì?",
  options: ["Gửi ACK", "Gửi FIN", "Gửi RST", "Gửi SYN"],
};

const CALC_Q = {
  q_type: "calculation",
  difficulty: "hard",
  question: "Một liên kết mạng tốc độ 10 Mbps truyền gói tin 1500 byte qua khoảng cách 1000 km với vận tốc lan truyền 2e8 m/s. Tính tổng độ trễ truyền và độ trễ lan truyền?",
  options: ["6.2 ms", "5.0 ms", "1.2 ms", "7.5 ms"],
};

test("tương thích ngược: computeDynamicTimeThresholds không đổi khi không có timingConfig", () => {
  const thDefault = computeDynamicTimeThresholds(THEORY_Q);
  const thNull = computeDynamicTimeThresholds(THEORY_Q, null);
  const thBase = computeDynamicTimeThresholds(THEORY_Q, DEFAULT_SM2_TIMING_CONFIG);

  assert.equal(thDefault.fastMax, 12);
  assert.equal(thDefault.mediumMax, 30);
  assert.deepEqual(thNull, thDefault);
  assert.deepEqual(thBase, thDefault);
});

test("baseScale nhân tương đối đều lên các dạng bài tập và độ khó", () => {
  const scaleConfig = { ...DEFAULT_SM2_TIMING_CONFIG, baseScale: 1.5 };

  const theoryBase = computeDynamicTimeThresholds(THEORY_Q);
  const theoryScaled = computeDynamicTimeThresholds(THEORY_Q, scaleConfig);
  assert.equal(theoryScaled.fastMax, Math.round(theoryBase.fastMax * 1.5));
  assert.equal(theoryScaled.mediumMax, Math.round(theoryBase.mediumMax * 1.5));

  const packetBase = computeDynamicTimeThresholds(PACKET_Q);
  const packetScaled = computeDynamicTimeThresholds(PACKET_Q, scaleConfig);
  assert.ok(Math.abs(packetScaled.fastMax - Math.round(packetBase.fastMax * 1.5)) <= 1);
  assert.ok(Math.abs(packetScaled.mediumMax - Math.round(packetBase.mediumMax * 1.5)) <= 1);

  const calcBase = computeDynamicTimeThresholds(CALC_Q);
  const calcScaled = computeDynamicTimeThresholds(CALC_Q, scaleConfig);
  assert.ok(Math.abs(calcScaled.fastMax - Math.round(calcBase.fastMax * 1.5)) <= 1);
  assert.ok(Math.abs(calcScaled.mediumMax - Math.round(calcBase.mediumMax * 1.5)) <= 1);
});

test("tự giãn ngưỡng Dễ khi người dùng thường xuyên đổi Khó/Ổn sang Dễ", () => {
  let cfg = normalizeSm2TimingConfig(DEFAULT_SM2_TIMING_CONFIG);

  const r1 = applyAdaptiveSm2Feedback(cfg, {
    autoQuality: 4,
    manualQuality: 5,
    thinkingSeconds: 15,
    thresholds: { fastMax: 12, mediumMax: 30 },
  });
  assert.equal(r1.adjusted, true);
  assert.equal(r1.direction, "expand");
  assert.ok(r1.config.adaptiveEasyScale > 1.0 && r1.config.adaptiveEasyScale <= 1.04);

  cfg = r1.config;
  const r2 = applyAdaptiveSm2Feedback(cfg, {
    autoQuality: 3,
    manualQuality: 5,
    thinkingSeconds: 32,
    thresholds: { fastMax: 12, mediumMax: 30 },
  });
  assert.equal(r2.adjusted, true);
  assert.ok(r2.config.adaptiveEasyScale > r1.config.adaptiveEasyScale);
  assert.ok(r2.config.adaptiveEasyScale - r1.config.adaptiveEasyScale > r1.config.adaptiveEasyScale - 1.0);
  assert.match(r2.summary, /Tự giãn ngưỡng Dễ/);
});

test("tự co ngưỡng Dễ khi người dùng thường xuyên đổi Dễ sang Ổn/Khó", () => {
  let cfg = normalizeSm2TimingConfig(DEFAULT_SM2_TIMING_CONFIG);

  const r1 = applyAdaptiveSm2Feedback(cfg, {
    autoQuality: 5,
    manualQuality: 4,
    thinkingSeconds: 10,
    thresholds: { fastMax: 12, mediumMax: 30 },
  });
  assert.equal(r1.adjusted, true);
  assert.equal(r1.direction, "shrink");
  assert.ok(r1.config.adaptiveEasyScale < 1.0 && r1.config.adaptiveEasyScale >= 0.96);

  cfg = r1.config;
  const r2 = applyAdaptiveSm2Feedback(cfg, {
    autoQuality: 5,
    manualQuality: 3,
    thinkingSeconds: 8,
    thresholds: { fastMax: 12, mediumMax: 30 },
  });
  assert.equal(r2.adjusted, true);
  assert.ok(r2.config.adaptiveEasyScale < r1.config.adaptiveEasyScale);
  assert.match(r2.summary, /Tự co ngưỡng Dễ/);
});

test("kẹp biên an toàn MAX_ADAPTIVE_SCALE và MIN_ADAPTIVE_SCALE khi lặp nhiều lần", () => {
  let cfgUp = normalizeSm2TimingConfig(DEFAULT_SM2_TIMING_CONFIG);
  for (let i = 0; i < 50; i += 1) {
    cfgUp = applyAdaptiveSm2Feedback(cfgUp, {
      autoQuality: 3,
      manualQuality: 5,
      thinkingSeconds: 60,
      thresholds: { fastMax: 12, mediumMax: 30 },
    }).config;
  }
  assert.equal(cfgUp.adaptiveEasyScale, MAX_ADAPTIVE_SCALE);

  let cfgDown = normalizeSm2TimingConfig(DEFAULT_SM2_TIMING_CONFIG);
  for (let i = 0; i < 50; i += 1) {
    cfgDown = applyAdaptiveSm2Feedback(cfgDown, {
      autoQuality: 5,
      manualQuality: 3,
      thinkingSeconds: 4,
      thresholds: { fastMax: 12, mediumMax: 30 },
    }).config;
  }
  assert.equal(cfgDown.adaptiveEasyScale, MIN_ADAPTIVE_SCALE);
});

test("bỏ qua hiệu chỉnh khi tắt thích nghi, khi câu sai (0/1) hoặc khi không đổi mức", () => {
  const disabledCfg = { ...DEFAULT_SM2_TIMING_CONFIG, adaptiveEnabled: false, baseScale: 1.4 };
  const rDisabled = applyAdaptiveSm2Feedback(disabledCfg, {
    autoQuality: 4,
    manualQuality: 5,
    thinkingSeconds: 18,
  });
  assert.equal(rDisabled.adjusted, false);
  assert.deepEqual(getEffectiveTimingMultipliers(disabledCfg), {
    easyMultiplier: 1.4,
    mediumMultiplier: 1.4,
  });

  const rWrong = applyAdaptiveSm2Feedback(DEFAULT_SM2_TIMING_CONFIG, {
    autoQuality: 1,
    manualQuality: 5,
    thinkingSeconds: 10,
  });
  assert.equal(rWrong.adjusted, false);

  const rSame = applyAdaptiveSm2Feedback(DEFAULT_SM2_TIMING_CONFIG, {
    autoQuality: 4,
    manualQuality: 4,
    thinkingSeconds: 15,
  });
  assert.equal(rSame.adjusted, false);
});

test("tín hiệu ngoài thời gian giảm trọng số điều chỉnh và resetAdaptiveCalibration giữ nguyên baseScale", () => {
  const rTimeOnly = applyAdaptiveSm2Feedback(DEFAULT_SM2_TIMING_CONFIG, {
    autoQuality: 4,
    manualQuality: 5,
    thinkingSeconds: 15,
    hasNonTimeSignal: false,
  });
  const rNonTime = applyAdaptiveSm2Feedback(DEFAULT_SM2_TIMING_CONFIG, {
    autoQuality: 4,
    manualQuality: 5,
    thinkingSeconds: 15,
    hasNonTimeSignal: true,
  });
  assert.ok(rNonTime.config.adaptiveEasyScale - 1.0 < rTimeOnly.config.adaptiveEasyScale - 1.0);

  const modified = {
    ...rTimeOnly.config,
    baseScale: 1.6,
  };
  const reset = resetAdaptiveCalibration(modified);
  assert.equal(reset.baseScale, 1.6);
  assert.equal(reset.adaptiveEasyScale, 1.0);
  assert.equal(reset.adaptiveMediumScale, 1.0);
  assert.equal(reset.totalCalibrations, 0);
  assert.equal(reset.lastAdjustment, null);
});

test("tích hợp evaluateAutoSm2Quality dùng timingConfig để đổi kết quả chấm Ổn -> Dễ", () => {
  const resDefault = evaluateAutoSm2Quality({
    isCorrect: true,
    thinkingSeconds: 16,
    question: THEORY_Q,
  });
  assert.equal(resDefault.quality, 4);

  const resExpanded = evaluateAutoSm2Quality({
    isCorrect: true,
    thinkingSeconds: 16,
    question: THEORY_Q,
    timingConfig: {
      ...DEFAULT_SM2_TIMING_CONFIG,
      baseScale: 1.5,
    },
  });
  assert.equal(resExpanded.quality, 5);
  assert.equal(resExpanded.thresholds.fastMax, 18);
});
