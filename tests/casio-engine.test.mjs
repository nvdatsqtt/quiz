/**
 * Unit test Tier 1 cho engine máy tính khoa học Casio fx-580VN X (src/lib/casioEngine.js).
 * Đảm bảo tính đúng đắn cho COMP, nhân ẩn, S⇔D phân số, LaTeX MathIO, BASE-N và an toàn lỗi.
 */

import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateCasioExpression,
  evaluateBaseN,
  toExactFraction,
  expressionToLatex,
} from "../src/lib/casioEngine.js";

test("số học cơ bản, nhân ẩn và lũy thừa kết hợp phải", () => {
  assert.equal(evaluateCasioExpression("2+3*4").value, 14);
  assert.equal(evaluateCasioExpression("(2+3)*4").value, 20);
  assert.equal(evaluateCasioExpression("2(3+4)").value, 14);
  assert.equal(evaluateCasioExpression("(1+2)(3+4)").value, 21);
  assert.equal(evaluateCasioExpression("2^3^2").value, 512);
  assert.ok(Math.abs(evaluateCasioExpression("2π").value - 2 * Math.PI) < 1e-9);
  assert.equal(evaluateCasioExpression("50%").value, 0.5);
});

test("lượng giác đúng ở cả chế độ DEG và RAD", () => {
  assert.equal(evaluateCasioExpression("sin(30)", { angleMode: "DEG" }).value, 0.5);
  assert.equal(evaluateCasioExpression("cos(60)", { angleMode: "DEG" }).value, 0.5);
  assert.equal(evaluateCasioExpression("tan(45)", { angleMode: "DEG" }).value, 1);
  assert.equal(evaluateCasioExpression("asin(0.5)", { angleMode: "DEG" }).value, 30);
  assert.equal(evaluateCasioExpression("sin(pi/2)", { angleMode: "RAD" }).value, 1);
  assert.equal(evaluateCasioExpression("cos(pi)", { angleMode: "RAD" }).value, -1);
});

test("logarit, căn, giai thừa, tổ hợp và biến Ans/M", () => {
  assert.equal(evaluateCasioExpression("log(1000)").value, 3);
  assert.equal(evaluateCasioExpression("ln(e)").value, 1);
  assert.equal(evaluateCasioExpression("logbase(2,256)").value, 8);
  assert.equal(evaluateCasioExpression("sqrt(81)").value, 9);
  assert.equal(evaluateCasioExpression("cbrt(27)").value, 3);
  assert.equal(evaluateCasioExpression("root(4,16)").value, 2);
  assert.equal(evaluateCasioExpression("abs(-12.5)").value, 12.5);
  assert.equal(evaluateCasioExpression("5!").value, 120);
  assert.equal(evaluateCasioExpression("5C2").value, 10);
  assert.equal(evaluateCasioExpression("5P2").value, 20);
  assert.equal(evaluateCasioExpression("Ans*2+M", { ans: 15, memory: 5 }).value, 35);
});

test("chuyển đổi phân số tối giản S⇔D (toExactFraction)", () => {
  assert.deepEqual(toExactFraction(0.5), {
    num: 1,
    den: 2,
    latex: "\\frac{1}{2}",
    text: "1/2",
  });
  assert.deepEqual(toExactFraction(-0.75), {
    num: -3,
    den: 4,
    latex: "-\\frac{3}{4}",
    text: "-3/4",
  });
  const sum = evaluateCasioExpression("frac(1,3)+frac(1,6)");
  assert.equal(sum.ok, true);
  assert.equal(sum.fraction.text, "1/2");
});

test("chuyển đổi biểu thức sang LaTeX MathIO", () => {
  assert.equal(expressionToLatex("sqrt(25)+logbase(2,32)"), "\\sqrt{25}+\\log_{2}\\left(32\\right)");
  assert.equal(expressionToLatex("frac(1,2)*2^5"), "\\frac{1}{2} \\times 2^{5}");
});

test("chế độ BASE-N chuyển đổi 4 hệ và phép toán bit", () => {
  const dec = evaluateBaseN("255", "DEC");
  assert.equal(dec.ok, true);
  assert.deepEqual(dec.bases, {
    dec: "255",
    bin: "11111111",
    oct: "377",
    hex: "FF",
  });

  const binAnd = evaluateBaseN("1100 AND 1010", "BIN");
  assert.equal(binAnd.ok, true);
  assert.equal(binAnd.formatted, "1000");

  const hexAnd = evaluateBaseN("FF AND 0F", "HEX");
  assert.equal(hexAnd.ok, true);
  assert.equal(hexAnd.formatted, "F");

  const xorRes = evaluateBaseN("1010 XOR 1100", "BIN");
  assert.equal(xorRes.ok, true);
  assert.equal(xorRes.formatted, "110");
});

test("bắt lỗi an toàn khi biểu thức sai hoặc có mã độc", () => {
  assert.equal(evaluateCasioExpression("").ok, false);
  assert.equal(evaluateCasioExpression("1/0").ok, false);
  assert.equal(evaluateCasioExpression("(2+3").ok, false);
  assert.equal(evaluateCasioExpression("sqrt(-4)").ok, false);
  assert.equal(evaluateCasioExpression("tan(90)", { angleMode: "DEG" }).ok, false);
  assert.equal(evaluateCasioExpression("process.exit(1)").ok, false);
});
