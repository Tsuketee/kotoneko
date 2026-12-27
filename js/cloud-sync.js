// ซิงก์ความคืบหน้ากับคลาวด์: ลายนิ้วมือข้อมูล ส่งขึ้น/ดึงลง ถามเมื่อแก้พร้อมกัน · แยกจาก js/cloud.js (ถอนวัชพืชข้อ 15)
// เรียง key ก่อนแปลงเป็นข้อความ เพื่อให้ข้อมูลเดียวกันได้ค่าเดียวกันเสมอ (ฐานข้อมูล jsonb สลับลำดับ key ได้)
const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v);
// ลายนิ้วมือข้อมูล ไม่นับ pet.lastTs (เวลาเปิดหน้าแรกล่าสุด) · test e2e.js "ซิงก์: แค่เปิดแอปใหม่"
function chash(o) { let x = o; if (o && o[MK] && o[MK].pet && 'lastTs' in o[MK].pet) { const pet = { ...o[MK].pet }; delete pet.lastTs; x = { ...o, [MK]: { ...o[MK], pet } } } const s = canon(x); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0).toString(36) + '.' + s.length }
const hasPet = d => !!(d && d[MK] && d[MK].pet && d[MK].pet.name);
function sumOf(d) {
  let lr = 0; for (const k in DS) lr += Object.values((d && d[DS[k].key]) || {}).filter(v => v && v.b >= MASTERY).length;
  const days = (d && d[MK] && d[MK].days) || {}, tot = Object.values(days).reduce((a, b) => a + (+b || 0), 0), last = Object.keys(days).sort().pop();
  return { lr, tot, last, pet: hasPet(d) ? d[MK].pet.name : '' };
}
// full=true: ซิงก์ครบ (ดึงของใหม่จากคลาวด์ได้ ซึ่งต้องโหลดหน้าใหม่) ใช้ตอนเปิดแอป กลับเข้าแอป และกดซิงก์เอง
// full=false: ส่งขึ้นอย่างเดียว ใช้ระหว่างเรียนและตอนสลับออกจากแอป ไม่รบกวนหน้าจอ
let cloudBusyFull = false;
function cloudSync(full = true, opt = {}) {
  if (!cloudOn() || !cloudIn() || !navigator.onLine) return Promise.resolve('skip');
  if (cloudBusy) return full && !cloudBusyFull ? cloudBusy.then(() => cloudSync(true, opt)) : cloudBusy; // ขอซิงก์ครบระหว่างส่งขึ้นอย่างเดียว: ต่อคิว
  cloudBusyFull = full;
  cloudBusy = cloudRun(full, opt).catch(e => { if (opt.loud) toast('ซิงก์ไม่สำเร็จ: ' + esc(e.message)); return 'error' }).finally(() => { cloudBusy = null; if (tab === 'me' && !document.querySelector('.cov') && !opt.quiet) render() });
  return cloudBusy;
}
async function cloudRun(full, opt) {
  await cloudToken();
  const local = snapshot(), lh = chash(local);
  let dirty = CS.hash ? lh !== CS.hash : hasPet(local); // เครื่องที่ยังไม่เคยซิงก์: มีข้อมูลก็ถือว่ามีของใหม่
  if (!full && !dirty) return 'clean';
  const rows = await sb('/rest/v1/progress?select=data,rev,updated_at&user_id=eq.' + CS.uid);
  const row = rows && rows[0];
  if (!row) {
    if (!hasPet(local)) { done(null, lh); return 'empty' }
    // เครื่องนี้ไม่เคยซิงก์กับบัญชีนี้: ความคืบหน้าอาจเป็นของคนอื่นที่ใช้เครื่องเดียวกัน ถามก่อน (CS.move = ตอบว่าย้ายแล้ว)
    if (!CS.hash && !CS.move) {
      if (!full) return 'later';
      const uid = CS.uid, yes = await cloudMoveAsk(local); if (CS.uid !== uid) return 'skip';
      if (!yes) return cloudDecline();
      CS.move = true; csave(); return cloudRun(full, opt);
    }
    CS.sent = lh; csave();
    const r = await sb('/rest/v1/progress', { method: 'POST', body: { user_id: CS.uid, data: local, rev: 1 }, prefer: 'return=representation', keepalive: opt.keepalive });
    done(r[0].rev, lh); return 'pushed';
  }
  // รุ่นบนคลาวด์คือก้อนที่เครื่องนี้ส่งไปเอง (sent) แต่ไม่ได้รับคำตอบ: นับต่อจากรุ่นนั้น ไม่ใช่ของเครื่องอื่น
  if (row.rev !== CS.rev && CS.sent && chash(row.data) === CS.sent) { CS.rev = row.rev; CS.hash = CS.sent; dirty = lh !== CS.hash }
  if (row.rev === CS.rev) {
    if (!dirty) { done(row.rev, lh); return 'clean' }
    return push(local, lh, row.rev, opt);
  }
  // คลาวด์มีรุ่นใหม่กว่าที่เครื่องนี้รู้จัก
  if (!full) return 'later'; // ไว้ตัดสินตอนซิงก์ครบครั้งถัดไป
  if (chash(snapshot()) !== lh) return cloudRun(full, opt); // ตอบข้อเพิ่มระหว่างรอเซิร์ฟเวอร์: เริ่มเทียบใหม่ ไม่เขียนทับ
  if (!dirty || chash(row.data) === lh) return pull(row);
  return new Promise(res => cloudAsk(local, row, async pick => {
    try { res(pick === 'cloud' ? pull(row) : await push(local, lh, row.rev, opt)) } catch (e) { toast('ซิงก์ไม่สำเร็จ: ' + esc(e.message)); res('error') }
  }));
}
function done(rev, hash) { CS.rev = rev; CS.hash = hash; CS.last = Date.now(); csave() }
async function push(local, lh, rev, opt) {
  CS.sent = lh; csave();
  const r = await sb('/rest/v1/progress?user_id=eq.' + CS.uid + '&rev=eq.' + rev, { method: 'PATCH', body: { data: local, rev: rev + 1 }, prefer: 'return=representation', keepalive: opt.keepalive });
  if (!r || !r.length) { CS.rev = -1; csave(); throw new Error('มีเครื่องอื่นอัปเดตพร้อมกัน ลองซิงก์อีกครั้งนะคะ') }
  done(r[0].rev, lh); return 'pushed';
}
function pull(row) {
  if (!writeProg(row.data || {}, true)) throw new Error('พื้นที่ในเครื่องไม่พอ ดึงข้อมูลจากคลาวด์ไม่สำเร็จ');
  done(row.rev, chash(snapshot()));
  writeStr('kn_pulled', '1', true);
  location.reload();
  return 'pulled';
}
const cloudBox = (t, s, extra) => `<div class="cbx"><b>${t}</b><div>จำได้แม่น ${s.lr} ข้อ</div><div>ตอบไปทั้งหมด ${s.tot} ข้อ</div><div class="st">${extra}</div></div>`;
// บัญชียังว่างแต่เครื่องมีความคืบหน้า: true = ย้ายมาบัญชีนี้ · false = ไม่ย้าย
function cloudMoveAsk(local) {
  const s = sumOf(local);
  return new Promise(res => {
    const o = openDlg(`<h2 style="margin-top:0">ย้ายความคืบหน้ามาบัญชีนี้ไหมคะ</h2><div class="st" style="line-height:1.7">บัญชี <b>${esc(CS.email)}</b> ยังไม่มีความคืบหน้า แต่เครื่องนี้มีอยู่แล้ว</div><div class="cbs">${cloudBox('เครื่องนี้ · ' + esc(s.pet), s, 'เรียนล่าสุด ' + (s.last || '-'))}</div><div class="st" style="line-height:1.7;margin-top:8px">ถ้าเป็นความคืบหน้าของคนอื่น เลือก "ไม่ย้าย" แอปจะออกจากบัญชีนี้ให้ และความคืบหน้ายังอยู่ในเครื่องครบ</div><div class="btns"><button data-p="yes">ย้ายมาบัญชีนี้</button><button data-p="no" class="g">ไม่ย้าย</button></div>`, { tid: 'cloud-move', label: 'ย้ายความคืบหน้ามาบัญชีนี้ไหม', close: false, stack: true });
    o.querySelectorAll('button').forEach(x => x.onclick = () => { o.remove(); res(x.dataset.p === 'yes') });
  });
}
function cloudDecline() {
  const at = CS.at; cloudForget(); toast('ไม่ได้ย้าย และออกจากบัญชีนี้แล้วค่ะ ความคืบหน้าในเครื่องยังอยู่ครบ'); if (tab === 'me') render();
  cloudBye(at); return 'declined'; // ไม่รอคำตอบ: เซิร์ฟเวอร์เงียบแล้วหน้าจอและการซิงก์ต้องไม่ค้าง
}
// หน้าต่างให้เลือกเมื่อทั้งสองฝั่งมีของใหม่
function cloudAsk(local, row, cb) {
  const a = sumOf(local), b = sumOf(row.data), dt = s => s ? new Date(s).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) : '-';
  const o = openDlg(`<h2 style="margin-top:0">ความคืบหน้าไม่ตรงกัน</h2><div class="st">เครื่องนี้และคลาวด์มีข้อมูลใหม่ทั้งคู่ เลือกฝั่งที่จะเก็บไว้ อีกฝั่งจะถูกแทนที่</div><div class="cbs">${cloudBox('เครื่องนี้', a, 'เรียนล่าสุด ' + (a.last || '-'))}${cloudBox('บนคลาวด์', b, 'อัปเดต ' + dt(row.updated_at))}</div><div class="btns"><button data-p="local">ใช้ของเครื่องนี้</button><button data-p="cloud" class="g">ใช้ของคลาวด์</button></div>`, { close: false, stack: true }); if (!o) return;
  o.querySelectorAll('button').forEach(x => x.onclick = () => { o.remove(); cb(x.dataset.p) });
}
