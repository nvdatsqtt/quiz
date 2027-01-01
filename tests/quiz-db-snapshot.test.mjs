import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createClient } from '@libsql/client';
import { snapshotDatabase, manifest, saveSnapshot, loadSnapshot, restoreLocal } from '../scripts/quiz-db-snapshot.mjs';

test('Sao lưu toàn schema, dữ liệu và khôi phục file mới, không chạy trigger khi restore', async () => {
 const dir=await mkdtemp(path.join(os.tmpdir(),'quiz-snap-'));
 const db=createClient({url:':memory:',intMode:'bigint'});
 try {
  await db.execute('CREATE TABLE parent(id INTEGER PRIMARY KEY AUTOINCREMENT,n TEXT,b BLOB)');
  await db.execute('CREATE TABLE child(id TEXT PRIMARY KEY,parent_id INTEGER REFERENCES parent(id))');
  await db.execute('CREATE TABLE changelog(n TEXT)');
  await db.execute("CREATE TRIGGER p_log AFTER INSERT ON parent BEGIN INSERT INTO changelog VALUES(NEW.n); END");
  await db.execute('CREATE VIEW display AS SELECT id,n FROM parent');
  await db.execute({sql:'INSERT INTO parent(n,b) VALUES(?,?)',args:['đáp án',Buffer.from([0,128,255])]});
  await db.execute("INSERT INTO child VALUES('c',1)");
  const snap=await snapshotDatabase(db), backup=path.join(dir,'b.json'), target=path.join(dir,'r.db');
  await saveSnapshot(snap,backup);
  assert.equal((await stat(backup)).mode&0o777,0o600);
  const loaded=await loadSnapshot(backup); assert.deepEqual(manifest(loaded),manifest(snap));
  const restored=await restoreLocal(loaded,target); assert.deepEqual(restored,manifest(snap));
  await assert.rejects(restoreLocal(loaded,target),/EEXIST/);
  await writeFile(backup,Buffer.concat([await readFile(backup),Buffer.from(' ')]));
  await assert.rejects(loadSnapshot(backup),/Checksum/);
 }finally{db.close();await rm(dir,{recursive:true,force:true});}
});
