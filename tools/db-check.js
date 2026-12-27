// เทียบโครงสร้างฐานข้อมูลจริงบน Supabase กับ supabase/schema.sql (ตาราง คอลัมน์ สิทธิ์ policy ฟังก์ชัน constraint trigger index)
// 1. รัน tools/db-check.sql บน Supabase (SQL Editor → Export → JSON) แล้วเก็บเป็นไฟล์ (คำสั่งอ่านอย่างเดียว)
// 2. node tools/db-check.js <ไฟล์.json>  · ไม่ใส่ไฟล์ = ตรวจแค่ว่า schema.sql รันได้ และรันทับซ้ำได้ผลเท่าเดิม
// ใช้ Postgres ในเครื่อง (initdb) สร้างฐานข้อมูลชั่วคราวแล้วลบทิ้ง ไม่ต่อกับ Supabase เอง
// exit 0 = ตรงกัน · 1 = ต่างกัน (บอกชื่อทีละรายการ) · 2 = ตรวจไม่ได้
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
// ฐานข้อมูลเปล่าที่เหมือน Supabase เท่าที่ schema.sql ใช้: role, auth.users, auth.uid(), auth.jwt() และสิทธิ์ตั้งต้นที่ Supabase แจกให้ตารางใหม่
const STUB = `create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; grant usage on schema auth to anon, authenticated;
create table auth.users (id uuid primary key, email varchar(255), created_at timestamptz default now());
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`;

// want = จาก schema.sql · live = จากของจริง · คืนรายการที่ต่าง
function diff(want, live) {
  const a = new Map(want.map(r => [r.k, r.h])), b = new Map(live.map(r => [r.k, r.h]));
  return [...[...a].filter(([k]) => !b.has(k)).map(([k]) => 'ของจริงยังไม่มี: ' + k), ...[...a].filter(([k, h]) => b.has(k) && b.get(k) !== h).map(([k]) => 'ไม่เหมือน schema.sql: ' + k), ...[...b.keys()].filter(k => !a.has(k)).map(k => 'มีแต่ในของจริง: ' + k)];
}

// ฐานข้อมูลชั่วคราวที่รัน schema.sql แล้ว: เรียก fn({ sql, rows }) แล้วลบทิ้ง · sql(คำสั่ง, ชื่อฐานข้อมูล) คืนข้อความที่ psql พิมพ์ · rows(ชื่อฐานข้อมูล) = ลายนิ้วมือโครงสร้างตอนนั้น
function withDb(fn) {
  const base = '/usr/lib/postgresql', bin = fs.existsSync(base) && fs.readdirSync(base).sort((x, y) => y - x).map(v => path.join(base, v, 'bin')).find(d => fs.existsSync(path.join(d, 'initdb')));
  if (!bin) throw new Error('ไม่พบ Postgres ในเครื่อง (' + base + '/<รุ่น>/bin/initdb) ติดตั้งด้วย apt-get install postgresql');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-db-')), data = path.join(dir, 'data'), root = process.getuid() === 0;   // initdb ไม่ยอมรันด้วย root
  if (root) execFileSync('chown', ['postgres', dir]);
  const as = (cmd, args, input) => execFileSync(root ? 'runuser' : path.join(bin, cmd), root ? ['-u', 'postgres', '--', path.join(bin, cmd), ...args] : args, { cwd: dir, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
  const sql = (q, d = 'postgres') => as('psql', ['-h', dir, '-U', 'postgres', '-d', d, '-qAtX', '-v', 'ON_ERROR_STOP=1'], q).trim();
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), rows = d => JSON.parse(sql(`select json_agg(r) from (${read('tools/db-check.sql').replace(/;\s*$/, '')}) r;`, d));
  try {
    as('initdb', ['-D', data, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C.UTF-8']);
    as('pg_ctl', ['-D', data, '-w', '-l', path.join(dir, 'log'), '-o', `-k ${dir} -c listen_addresses=`, 'start']);
    try { sql(STUB); sql(read('supabase/schema.sql')); return fn({ sql, rows, schema: () => sql(read('supabase/schema.sql')) }) } finally { as('pg_ctl', ['-D', data, '-w', '-m', 'immediate', 'stop']) }
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
}
const local = () => withDb(({ rows, schema }) => { const once = rows(); schema(); const d = diff(once, rows()); if (d.length) throw new Error('รัน schema.sql ซ้ำแล้วผลเปลี่ยน: ' + d.join(' · ')); return once; });

function main(file) {
  let want; try { want = local() } catch (e) { console.error('ตรวจไม่ได้: ' + (e.stderr || e.message)); return 2 }
  console.log(`✓ schema.sql รันได้และรันทับซ้ำได้ผลเท่าเดิม (${want.length} รายการ)`);
  if (!file) return 0;
  let live; try { live = JSON.parse(fs.readFileSync(file, 'utf8')); if (!Array.isArray(live) || !live.length || !live.every(r => r.k && r.h)) throw new Error('ต้องเป็นผลของ tools/db-check.sql แบบ JSON') } catch (e) { console.error(`อ่าน ${file} ไม่ได้: ${e.message}`); return 2 }
  const d = diff(want, live); console.log(d.length ? `✗ ของจริงต่างจาก schema.sql ${d.length} รายการ\n  ${d.join('\n  ')}` : '✓ ของจริงตรงกับ schema.sql ทุกรายการ');
  return d.length ? 1 : 0;
}
if (require.main === module) process.exit(main(process.argv[2]));
module.exports = { diff, withDb };
