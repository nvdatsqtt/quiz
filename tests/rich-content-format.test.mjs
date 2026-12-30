import test from "node:test";
import assert from "node:assert/strict";
import {
  stripHintDecorations,
  formatInlineMarkdown,
} from "../src/lib/hintUtils.js";

test("stripHintDecorations gỡ sạch HTML và Markdown nhấn mạnh nhưng giữ nguyên LaTeX và code", () => {
  const raw =
    'So với **Hub**, điểm nâng cấp của **Switch tầng 2** (__MAC__) *unicast* ~~broadcast~~ <strong>VLAN</strong> <span style="color:red">ARP</span>, lệnh `arp -a`, công thức $a * b$, khối $$\\sum_{i=1}^n x_i$$ và <pre><code>**keep**</code></pre>.';

  const result = stripHintDecorations(raw);

  assert.equal(result.includes("**Hub**"), false);
  assert.equal(result.includes("**Switch tầng 2**"), false);
  assert.equal(result.includes("__MAC__"), false);
  assert.equal(result.includes("*unicast*"), false);
  assert.equal(result.includes("~~broadcast~~"), false);
  assert.equal(result.includes("<strong>"), false);
  assert.equal(result.includes("<span"), false);

  // Văn bản thuần và cấu trúc kỹ thuật vẫn được bảo toàn nguyên vẹn
  assert.ok(result.includes("So với Hub, điểm nâng cấp của Switch tầng 2 (MAC) unicast broadcast VLAN ARP"));
  assert.ok(result.includes("<code>arp -a</code>"));
  assert.ok(result.includes("$a * b$"));
  assert.ok(result.includes("$$\\sum_{i=1}^n x_i$$"));
  assert.ok(result.includes("<pre><code>**keep**</code></pre>"));
});

test("formatInlineMarkdown chuyển cú pháp Markdown sang HTML sau khi trả lời mà không hỏng code/LaTeX/phép nhân", () => {
  const raw =
    "So với **Hub**, **Switch tầng 2** dùng *unicast* với __MAC__ và bỏ ~~hub~~; dùng `TCP`, tính 2 * 3 = 6, công thức $a * b$ và <code>**raw**</code>.";

  const result = formatInlineMarkdown(raw);

  assert.ok(result.includes("<strong>Hub</strong>"));
  assert.ok(result.includes("<strong>Switch tầng 2</strong>"));
  assert.ok(result.includes("<em>unicast</em>"));
  assert.ok(result.includes("<strong>MAC</strong>"));
  assert.ok(result.includes("<del>hub</del>"));
  assert.ok(result.includes("<code>TCP</code>"));

  // Không phá hỏng phép nhân có khoảng trắng, LaTeX và thẻ <code> sẵn có
  assert.ok(result.includes("2 * 3 = 6"));
  assert.ok(result.includes("$a * b$"));
  assert.ok(result.includes("<code>**raw**</code>"));
});

test("stripHintDecorations và formatInlineMarkdown an toàn với chuỗi rỗng/null", () => {
  assert.equal(stripHintDecorations(""), "");
  assert.equal(stripHintDecorations(null), "");
  assert.equal(formatInlineMarkdown(""), "");
  assert.equal(formatInlineMarkdown(undefined), "");
});
