import { createClient } from '@libsql/client';
import { createHash } from 'node:crypto';
import { mkdir, open, readFile, stat, chmod } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const quote = name => '"' + name.replaceAll('"', '""') + '"';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const encode = value => typeof value === 'bigint' ? { int64: value.toString() } : value instanceof ArrayBuffer || ArrayBuffer.isView(value) ? { blob: Buffer.from(value instanceof ArrayBuffer ? value : new Uint8Array(value.buffer, value.byteOffset, value.byteLength)).toString('base64') } : value;
const decode = value => value && typeof value === 'object' ? ('int64' in value ? BigInt(value.int64) : 'blob' in value ? Buffer.from(value.blob, 'base64') : (() => { throw new Error('Giá trị sao lưu không hợp lệ'); })()) : value;
const digestRows = rows => sha(JSON.stringify(rows.map(row => JSON.stringify(row)).sort()));
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj,key);

/** Chụp toàn bộ schema & dữ liệu trong cùng transaction đọc; không lấy biến môi trường/bí mật ngoài dữ liệu DB. */
export async function snapshotDatabase(client) {
  const tx = await client.transaction('read');
  try {
    const schema = (await tx.execute("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY type,name")).rows.map(row => Object.fromEntries(['type','name','tbl_name','sql'].map(key => [key,row[key]])));
    const tables = [];
    const names = schema.filter(s => s.type === 'table').map(s => s.name);
    if ((await tx.execute("SELECT count(*) n FROM sqlite_master WHERE name='sqlite_sequence'")).rows[0].n > 0) names.push('sqlite_sequence');
    for (const name of names) {
      const info = (await tx.execute(`PRAGMA table_xinfo(${quote(name)})`)).rows;
      const columns = info.filter(c => Number(c.hidden) === 0).sort((a,b) => Number(a.cid)-Number(b.cid)).map(c => c.name);
      if (!columns.length) throw new Error(`Không tìm được cột ghi được: ${name}`);
      const rows = (await tx.execute(`SELECT ${columns.map(quote).join(',')} FROM ${quote(name)}`)).rows.map(row => columns.map(c => { if (!hasOwn(row,c)) throw new Error('Cột dữ liệu không có trong kết quả'); return encode(row[c]); }));
      tables.push({ name, columns, rows, sha256:digestRows(rows) });
    }
    await tx.commit();
    return { format:1, capturedAt:new Date().toISOString(), schema, tables };
  } finally { tx.close(); }
}

/** Kiểm chứng dữ liệu từng bảng, số hàng và schema bằng SHA-256; không in nội dung bản ghi. */
export function manifest(snapshot) {
  if (snapshot.format !== 1 || !Array.isArray(snapshot.schema) || !Array.isArray(snapshot.tables)) throw new Error('Định dạng backup không được hỗ trợ');
  const tables = snapshot.tables.map(table => {
    if (!Array.isArray(table.columns) || !Array.isArray(table.rows) || table.rows.some(row => row.length !== table.columns.length) || digestRows(table.rows) !== table.sha256) throw new Error(`Checksum không khớp: ${table.name}`);
    return { name:table.name, count:table.rows.length, sha256:table.sha256 };
  }).sort((a,b)=>a.name.localeCompare(b.name));
  return { schemaSha256:sha(JSON.stringify(snapshot.schema)), tables };
}

export async function saveSnapshot(snapshot, filename) {
  manifest(snapshot);
  await mkdir(path.dirname(filename),{recursive:true,mode:0o700});
  const bytes=Buffer.from(JSON.stringify(snapshot));
  const file=await open(filename,'wx',0o600);
  try { await file.writeFile(bytes); await file.sync(); } finally { await file.close(); }
  const digest=sha(bytes), side=await open(`${filename}.sha256`,'wx',0o600);
  try { await side.writeFile(digest+'\n'); await side.sync(); } finally { await side.close(); }
  return digest;
}

export async function loadSnapshot(filename) {
  const bytes=await readFile(filename), digest=(await readFile(`${filename}.sha256`,'utf8')).trim();
  if (sha(bytes)!==digest) throw new Error('Checksum toàn bộ backup không khớp');
  const data=JSON.parse(bytes); manifest(data); return data;
}

/** Khôi phục vào SQLite file MỚI, không cho ghi đè hay nhận URL cloud. Tạo index/view/trigger sau khi insert để tránh side effect. */
export async function restoreLocal(snapshot, filename) {
  manifest(snapshot);
  const absolute=path.resolve(filename);
  if (!absolute.endsWith('.db')) throw new Error('Chỉ cho phép file .db cục bộ mới');
  await mkdir(path.dirname(absolute),{recursive:true,mode:0o700});
  const f=await open(absolute,'wx',0o600); await f.close();
  const client=createClient({url:pathToFileURL(absolute).href,intMode:'bigint'});
  try {
    await client.execute('PRAGMA foreign_keys=OFF');
    const tx=await client.transaction('write');
    try {
      for(const s of snapshot.schema.filter(s=>s.type==='table')) await tx.execute(s.sql);
      for(const table of snapshot.tables) {
        if(table.name==='sqlite_sequence') await tx.execute('DELETE FROM sqlite_sequence');
        const sql=`INSERT INTO ${quote(table.name)} (${table.columns.map(quote).join(',')}) VALUES (${table.columns.map(()=>'?').join(',')})`;
        for(let start=0;start<table.rows.length;start+=100) await tx.batch(table.rows.slice(start,start+100).map(row=>({sql,args:row.map(decode)})));
      }
      for(const type of ['index','view','trigger']) for(const s of snapshot.schema.filter(s=>s.type===type)) await tx.execute(s.sql);
      await tx.commit();
    } finally { tx.close(); }
    await client.execute('PRAGMA foreign_keys=ON');
    const checks=await client.execute('PRAGMA quick_check');
    if(checks.rows.some(row=>Object.values(row)[0]!=='ok') || (await client.execute('PRAGMA foreign_key_check')).rows.length) throw new Error('File khôi phục không qua kiểm tra toàn vẹn');
    const restored=await snapshotDatabase(client);
    const old=manifest(snapshot), neo=manifest(restored);
    if(JSON.stringify(old)!==JSON.stringify(neo)) throw new Error('Schema hoặc checksum dữ liệu khôi phục khác bản gốc');
    return neo;
  } finally { client.close(); await chmod(absolute,0o600); }
}

async function main(){
 const [mode,filename,dest]=process.argv.slice(2);
 if(!filename) throw new Error('Cách dùng: capture <backup.json> | restore-local <backup.json> <file.db>');
 if(mode==='capture') {
  const url=process.env.TURSO_DATABASE_URL;
  if(!url) throw new Error('Thiếu TURSO_DATABASE_URL; chỉ truyền env qua kênh bảo mật');
  const client=createClient({url,authToken:process.env.TURSO_DATABASE_TURSO_AUTH_TOKEN,intMode:'bigint'});
  try { const snapshot=await snapshotDatabase(client), digest=await saveSnapshot(snapshot,filename); console.log(JSON.stringify({digest,...manifest(snapshot)},null,2)); } finally {client.close();}
 } else if(mode==='restore-local') {
  if(!dest) throw new Error('Thiếu file .db mới');
  console.log(JSON.stringify(await restoreLocal(await loadSnapshot(filename),dest),null,2));
 } else throw new Error('Chế độ không được phép');
}
if(process.argv[1] && import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href) main().catch(e=>{console.error('Sao lưu/khôi phục thất bại:',e.message?.replace(/(?:libsql|https?):\/\/[^\s]+/g,'[database]'));process.exitCode=1;});
