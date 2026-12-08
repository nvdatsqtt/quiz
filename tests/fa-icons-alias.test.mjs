import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

/**
 * Quét đệ quy tất cả tệp mã nguồn .js/.jsx/.ts/.tsx trong thư mục chỉ định.
 */
function walkSourceFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkSourceFiles(full, out);
    else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

test("Mọi biểu tượng import từ react-icons/fa trong src/ đều được export tại src/lib/faIcons.js", () => {
  const srcDir = path.resolve(process.cwd(), "src");
  const faIconsPath = path.resolve(process.cwd(), "src/lib/faIcons.js");
  assert.ok(fs.existsSync(faIconsPath), "Thiếu tệp src/lib/faIcons.js");

  const faIconsSource = fs.readFileSync(faIconsPath, "utf8");
  const exported = new Set();
  const exportRegex = /export\s+function\s+(Fa[A-Za-z0-9_]+)\s*\(/g;
  let m;
  while ((m = exportRegex.exec(faIconsSource)) !== null) {
    exported.add(m[1]);
  }
  assert.ok(exported.size >= 50, `Số lượng icon trong src/lib/faIcons.js quá ít (${exported.size})`);

  const importRegex = /import\s*\{([^}]+)\}\s*from\s*["']react-icons\/fa["']/g;
  const missing = [];
  for (const file of walkSourceFiles(srcDir)) {
    const content = fs.readFileSync(file, "utf8");
    let im;
    while ((im = importRegex.exec(content)) !== null) {
      for (const part of im[1].split(",")) {
        const iconName = part.trim().split(/\s+as\s+/)[0].trim();
        if (iconName && !exported.has(iconName)) {
          missing.push(`${path.relative(process.cwd(), file)}: ${iconName}`);
        }
      }
    }
  }

  assert.deepEqual(
    missing,
    [],
    `Phát hiện icon import từ react-icons/fa nhưng chưa có trong src/lib/faIcons.js:\n${missing.join("\n")}`
  );
});

test("next.config.mjs đã cấu hình webpack alias cho react-icons/fa$", () => {
  const configSource = fs.readFileSync(path.resolve(process.cwd(), "next.config.mjs"), "utf8");
  assert.match(configSource, /"react-icons\/fa\$"/, "Thiếu alias react-icons/fa$ trong next.config.mjs");
  assert.match(configSource, /src\/lib\/faIcons\.js/, "Alias chưa trỏ về src/lib/faIcons.js");
});
