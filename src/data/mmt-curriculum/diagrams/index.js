"use client";

/**
 * Bộ tổng hợp toàn bộ 30 sơ đồ SVG kỹ thuật tiếng Việt của 7 Chương môn Mạng Máy tính.
 */

import { CH1_DIAGRAMS } from "./ch1Diagrams";
import { CH2_DIAGRAMS } from "./ch2Diagrams";
import { CH3_DIAGRAMS } from "./ch3Diagrams";
import { CH4_DIAGRAMS } from "./ch4Diagrams";
import { CH5_DIAGRAMS } from "./ch5Diagrams";
import { CH6_7_DIAGRAMS } from "./ch6_7Diagrams";

export const DIAGRAM_REGISTRY = {
  ...CH1_DIAGRAMS,
  ...CH2_DIAGRAMS,
  ...CH3_DIAGRAMS,
  ...CH4_DIAGRAMS,
  ...CH5_DIAGRAMS,
  ...CH6_7_DIAGRAMS,
};
