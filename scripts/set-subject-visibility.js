/**
 * Script bật/tắt trạng thái ẩn (is_hidden) của các chủ đề (subjects) trong Turso DB.
 * Ví dụ sử dụng:
 *   node scripts/set-subject-visibility.js --hide "Kiểm tra chính trị 2026" --hide "Hội thi ĐTN"
 *   node scripts/set-subject-visibility.js --show "Hội thi ĐTN"
 */

const fs = require('fs');
const path = require('path');
const { createClient } = require('@libsql/client');

/**
 * Đọc biến môi trường kết nối Turso từ tệp .env.local.
 * @returns {{url: string, authToken: string}} Thông tin kết nối Turso DB.
 */
function loadTursoEnv() {
  const envPath = path.resolve(__dirname, '../.env.local');
  let envContent = '';
  try {
    envContent = fs.readFileSync(envPath, 'utf-8');
  } catch (e) {
    console.error('Không tìm thấy file .env.local');
    process.exit(1);
  }

  const envVars = {};
  envContent.split('\n').forEach((line) => {
    const match = line.match(/^\s*([\w.\-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      envVars[match[1]] = (match[2] || '').replace(/^['"]|['"]$/g, '').trim();
    }
  });

  const url = envVars.TURSO_DATABASE_URL;
  const authToken = envVars.TURSO_DATABASE_TURSO_AUTH_TOKEN;

  if (!url || !authToken) {
    console.error('Thiếu TURSO_DATABASE_URL hoặc TURSO_DATABASE_TURSO_AUTH_TOKEN');
    process.exit(1);
  }

  return { url, authToken };
}

/**
 * Phân tích các cờ --hide và --show từ dòng lệnh.
 * @param {string[]} argv Danh sách tham số CLI.
 * @returns {{hide: string[], show: string[]}} Danh sách tên môn cần ẩn/hiện.
 */
function parseArgs(argv) {
  const hide = [];
  const show = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--hide' && argv[i + 1]) {
      hide.push(argv[++i].trim());
    } else if (argv[i] === '--show' && argv[i + 1]) {
      show.push(argv[++i].trim());
    }
  }
  return { hide, show };
}

async function main() {
  const { hide, show } = parseArgs(process.argv.slice(2));
  if (hide.length === 0 && show.length === 0) {
    console.error('Vui lòng truyền ít nhất một tham số --hide "<tên môn>" hoặc --show "<tên môn>".');
    process.exit(1);
  }

  const { url, authToken } = loadTursoEnv();
  const client = createClient({ url, authToken });

  // Đảm bảo cột is_hidden đã tồn tại trước khi cập nhật
  try {
    await client.execute('ALTER TABLE subjects ADD COLUMN is_hidden INTEGER NOT NULL DEFAULT 0;');
  } catch (e) {
    // Bỏ qua nếu cột đã có sẵn
  }

  // Sao lưu nhanh bảng subjects vào thư mục backups/ trước khi thay đổi
  const backupDir = path.resolve(__dirname, '../backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }
  const currentSubs = await client.execute('SELECT id, name, image, COALESCE(is_hidden, 0) AS is_hidden FROM subjects');
  const backupPath = path.join(backupDir, `subjects_visibility_backup_${Date.now()}.json`);
  fs.writeFileSync(backupPath, JSON.stringify(currentSubs.rows, null, 2), 'utf-8');
  console.log(`Đã sao lưu bảng subjects -> ${backupPath}`);

  for (const name of hide) {
    const res = await client.execute({
      sql: 'UPDATE subjects SET is_hidden = 1 WHERE name = ?',
      args: [name],
    });
    console.log(`Ẩn môn '${name}': ${res.rowsAffected} dòng cập nhật.`);
  }

  for (const name of show) {
    const res = await client.execute({
      sql: 'UPDATE subjects SET is_hidden = 0 WHERE name = ?',
      args: [name],
    });
    console.log(`Hiện môn '${name}': ${res.rowsAffected} dòng cập nhật.`);
  }

  const after = await client.execute(
    `SELECT s.name, COALESCE(s.is_hidden, 0) AS is_hidden, COUNT(q.id) AS total
     FROM subjects s
     LEFT JOIN questions q ON q.subject_id = s.id
     GROUP BY s.id
     ORDER BY is_hidden ASC, s.name ASC`
  );
  console.log('\nTrạng thái bảng subjects hiện tại:');
  for (const row of after.rows) {
    console.log(`- ${row.name}: is_hidden=${row.is_hidden}, total_questions=${row.total}`);
  }
}

main().catch((err) => {
  console.error('Lỗi cập nhật trạng thái ẩn/hiện:', err);
  process.exit(1);
});
