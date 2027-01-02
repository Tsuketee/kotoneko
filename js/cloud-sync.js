// ซิงก์ความคืบหน้ากับคลาวด์: ลายนิ้วมือข้อมูล ส่งขึ้น/ดึงลง ถามเมื่อแก้พร้อมกัน · แยกจาก js/cloud.js (ถอนวัชพืชข้อ 15)
// เรียง key ก่อนแปลงเป็นข้อความ เพื่อให้ข้อมูลเดียวกันได้ค่าเดียวกันเสมอ (ฐานข้อมูล jsonb สลับลำดับ key ได้)
const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v);
// ลายนิ้วมือข้อมูล ไม่นับ pet.lastTs (เวลาเปิดหน้าแรกล่าสุด) · test e2e.js "ซิงก์: แค่เปิดแอปใหม่"
function chash(o) { let x = o; if (o && o[MK] && o[MK].pet && 'lastTs' in o[MK].pet) { const pet = { ...o[MK].pet }; delete pet.lastTs; x = { ...o, [MK]: { ...o[MK], pet } } } const s = canon(x); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0).toString(36) + '.' + s.length }
const hasPet = d => !!(d && d[MK] && d[MK].pet && d[MK].pet.name);
function sumOf(d) {
  let lr = 0; for (const k in DS) lr += Object.values((d && d[DS[k].key]) || {}).filter(v => v && v.b >= MASTERY).length;
  const days = (d && d[MK] && d[MK].days) || {}, tot = Object.values(days).reduce((a, b) => a + (+b || 0), 0), last = Object.keys(days).filter(k => /^\d{4}-\d\d-\d\d$/.test(k)).sort().pop();
  return { lr, tot, last, pet: hasPet(d) ? d[MK].pet.name : '' };
}
// full=true: ซิงก์ครบ (ดึงของใหม่จากคลาวด์ได้ ซึ่งต้องโหลดหน้าใหม่) ใช้ตอนเปิดแอป กลับเข้าแอป และกดซิงก์เอง
// full=false: ส่งขึ้นอย่างเดียว ใช้ระหว่างเรียนและตอนสลับออกจากแอป ไม่รบกวนหน้าจอ
let cloudBusyFull = false;
function cloudSync(full = true, opt = {}) {
  if (!cloudOn() || !cloudIn() || !navigator.onLine || swapOld()) return Promise.resolve('skip');
  if (cloudBusy) return full && !cloudBusyFull ? cloudBusy.then(() => cloudSync(true, opt)) : cloudBusy; // ขอซิงก์ครบระหว่างส่งขึ้นอย่างเดียว: ต่อคิว
  cloudBusyFull = full;
  cloudBusy = cloudRun(full, opt).catch(e => { if (opt.loud) toast('ซิงก์ไม่สำเร็จ: ' + esc(e.message)); return 'error' }).finally(() => { cloudBusy = null; if (tab === 'me' && !document.querySelector('.cov') && !opt.quiet) render() });
  return cloudBusy;
}
async function cloudRun(full, opt) {
  await cloudToken();
  const local = snapshot(), lh = chash(local);
  // เครื่องที่ยังไม่เคยซิงก์กับบัญชีนี้: มีข้อมูลก็ถือว่ามีของใหม่ เว้นแต่ตรงกับที่อยู่บนคลาวด์ของบัญชีล่าสุดแล้ว (สลับบัญชี ไม่มีอะไรหาย)
  let dirty = CS.hash ? lh !== CS.hash : hasPet(local) && cloudOwn().hash !== lh;
  if (!full && !dirty) return 'clean';
  const rows = await sb('/rest/v1/progress?select=data,rev,updated_at&user_id=eq.' + CS.uid);
  const row = rows && rows[0];
  if (!row) {
    if (!hasPet(local)) { done(null, lh); return 'empty' }
    // เครื่องนี้ไม่เคยซิงก์กับบัญชีนี้: ความคืบหน้าอาจเป็นของคนอื่นที่ใช้เครื่องเดียวกัน ถามก่อน (CS.move = ตอบว่าย้ายแล้ว)
    if (!CS.hash && !CS.move) {
      if (!full) return 'later';
      const uid = CS.uid, pick = await cloudMoveAsk(local); if (CS.uid !== uid) return 'skip';
      if (pick === 'no') return cloudDecline();
      if (pick === 'new') return cloudFresh();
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
function done(rev, hash) { CS.rev = rev; CS.hash = hash; CS.last = Date.now(); csave(); if (rev && CS.uid) writeJSON(OWK, { uid: CS.uid, email: CS.email, hash }) }
// ความคืบหน้าในเครื่องเป็นของบัญชีไหน และหน้าตาตอนซิงก์ล่าสุด · อยู่ต่อหลังออกจากระบบ · ลบบัญชีแล้วลืม (ไม่มีบนคลาวด์ให้ดึงกลับ)
const OWK = 'kn_own', KPK = 'kn_keep';
const cloudOwn = () => readJSON(OWK, null) || {};
// ความคืบหน้าที่พักไว้ในเครื่อง (เลือกเริ่มใหม่ สลับกลับไปใช้อันเดิม หรือดึงของบัญชีอื่นมาแทน): [{ t, own, data }] ใหม่สุดอยู่ท้าย · ไม่ซิงก์ ไม่ส่งออก
// บัญชีเดียวกันเก็บรุ่นที่ซิงก์ครบแล้วไว้รุ่นเดียว รุ่นที่มีของยังไม่ขึ้นคลาวด์เก็บไว้ทุกรุ่น
const keeps = () => readJSON(KPK, []);
function keepPlus(L) {
  const data = snapshot(), h = chash(data), own = cloudOwn(); if (!hasPet(data)) return null;
  return [...L.filter(k => { const x = chash(k.data); return x !== h && !(own.uid && k.own.uid === own.uid && k.own.hash === x) }), { t: Date.now(), own, data }];
}
function keepAdd() {
  const L = keepPlus(keeps()); if (L && !writeJSON(KPK, L)) throw new Error('พื้นที่ในเครื่องไม่พอ ยังไม่ได้เปลี่ยนอะไรค่ะ');
}
function cloudFresh() {
  keepAdd(); swapProg(() => { writeProg({}, true); writeStr(OWK, null); done(null, chash(snapshot())) }); return 'pulled';
}
// กลับไปใช้อันที่พักไว้: ออกจากบัญชีที่เข้าอยู่ก่อนเขียน ของเดิมจึงไม่ทับบัญชีนั้น · อันที่ใช้อยู่ถูกพักแทนในที่เดิม · เขียนไม่ครบ = คืนทุกอย่าง
async function keepUse(t) {
  const k = keeps().find(x => x.t === t); if (!k) return;
  const say = [`กลับไปใช้ความคืบหน้าของ${sumOf(k.data).pet}ไหมคะ?`]; if (hasPet(snapshot())) say.push('ความคืบหน้าตอนนี้จะพักไว้ในเครื่องแทน'); if (cloudIn()) say.push(`แอปจะออกจากบัญชี ${CS.email} ให้`);
  if (!confirm(say.join('\n'))) return;
  if (cloudIn()) { toast('กำลังเปลี่ยนให้ค่ะ'); await cloudSync(false, { quiet: true }); const at = CS.at; cloudForget(); void cloudBye(at) }
  const cur = snapshot(), was = keeps(), rest = was.filter(x => x.t !== t);
  if (!swapProg(() => (writeJSON(KPK, keepPlus(rest) || rest) && writeProg(k.data, true) && writeJSON(OWK, k.own)) || (writeProg(cur, true), writeJSON(KPK, was), false))) { toast('พื้นที่ในเครื่องไม่พอ นำกลับมาไม่ได้ ความคืบหน้าตอนนี้ยังอยู่ครบค่ะ'); render() }
}
function keepDel(t) { if (confirm('ลบความคืบหน้าที่พักไว้นี้ถาวร? กู้คืนไม่ได้')) { writeJSON(KPK, keeps().filter(x => x.t !== t)); render() } }
const keepHtml = () => keeps().length ? `<h2>ความคืบหน้าที่พักไว้ในเครื่องนี้</h2>${keeps().map(k => { const s = sumOf(k.data); return `<div class="card" data-testid="keep-row" style="min-height:0;text-align:left;padding:14px;margin-top:10px"><b>${esc(s.pet)}</b><div class="st">${k.own.email ? esc(k.own.email) + ' · ' : ''}จำได้แม่น ${s.lr} ข้อ · ตอบไปทั้งหมด ${s.tot} ข้อ · เรียนล่าสุด ${s.last || '-'}</div><div class="btns" style="margin-top:10px"><button onclick="keepUse(${k.t})">นำกลับมา</button><button class="sec" onclick="keepDel(${k.t})">ลบ</button></div></div>` }).reverse().join('')}` : '';
const keepBack = () => { const k = keeps().pop(); return k ? `<button class="lk" data-testid="keep-back" onclick="keepUse(${k.t})">‹ กลับไปใช้ความคืบหน้าของ${esc(sumOf(k.data).pet)}</button>` : '' };
async function push(local, lh, rev, opt) {
  CS.sent = lh; csave();
  const r = await sb('/rest/v1/progress?user_id=eq.' + CS.uid + '&rev=eq.' + rev, { method: 'PATCH', body: { data: local, rev: rev + 1 }, prefer: 'return=representation', keepalive: opt.keepalive });
  if (!r || !r.length) { CS.rev = -1; csave(); throw new Error('มีเครื่องอื่นอัปเดตพร้อมกัน ลองซิงก์อีกครั้งนะคะ') }
  done(r[0].rev, lh); return 'pushed';
}
function pull(row) {
  if (!CS.hash && cloudOwn().uid !== CS.uid) keepAdd(); // ของบัญชีอื่นหรือของที่ไม่เคยมีบัญชี: พักไว้ก่อนเสมอ บัญชีนั้นอาจถูกลบจากเครื่องอื่นไปแล้ว
  const cur = snapshot();
  if (!swapProg(() => { if (!writeProg(row.data || {}, true)) { writeProg(cur, true); return false } done(row.rev, chash(snapshot())); writeStr('kn_pulled', '1', true) })) throw new Error('พื้นที่ในเครื่องไม่พอ ดึงข้อมูลจากคลาวด์ไม่สำเร็จ');
  return 'pulled';
}
const cloudBox = (t, s, extra) => `<div class="cbx"><b>${t}</b><div>จำได้แม่น ${s.lr} ข้อ</div><div>ตอบไปทั้งหมด ${s.tot} ข้อ</div><div class="st">${extra}</div></div>`;
// บัญชียังว่างแต่เครื่องมีความคืบหน้า: yes = ย้ายมาบัญชีนี้ · new = พักของเดิมไว้แล้วเริ่มใหม่ · no = ยังไม่เข้าบัญชีนี้ · ปุ่มแรก: ของบัญชีอื่น = เริ่มใหม่ ไม่เคยมีบัญชี = ย้าย
function cloudMoveAsk(local) {
  const s = sumOf(local), own = cloudOwn(), other = !!own.uid && own.uid !== CS.uid, B = { yes: 'ย้ายมาบัญชีนี้', new: 'เริ่มใหม่ในบัญชีนี้', no: 'ยังไม่เข้าบัญชีนี้' };
  return new Promise(res => {
    const o = openDlg(`<h2 style="margin-top:0">ย้ายความคืบหน้ามาบัญชีนี้ไหมคะ</h2><div class="st" style="line-height:1.7">บัญชี <b>${esc(CS.email)}</b> ยังไม่มีความคืบหน้า แต่เครื่องนี้มี${other ? 'ของบัญชี <b>' + esc(own.email) + '</b> ' : ''}อยู่แล้ว</div><div class="cbs">${cloudBox('เครื่องนี้ · ' + esc(s.pet), s, 'เรียนล่าสุด ' + (s.last || '-'))}</div><div class="st" style="line-height:1.7;margin-top:8px"><b>เริ่มใหม่</b> = ของเดิมพักไว้ในเครื่อง นำกลับมาได้ที่ โปรไฟล์ › สำรองข้อมูล<br><b>ยังไม่เข้า</b> = ออกจากบัญชีนี้ ความคืบหน้าในเครื่องอยู่ครบ</div><div class="btns" style="flex-direction:column">${(other ? ['new', 'yes', 'no'] : ['yes', 'new', 'no']).map((k, i) => `<button data-p="${k}"${i ? ' class="sec"' : ''}>${B[k]}</button>`).join('')}</div>`, { tid: 'cloud-move', label: 'ย้ายความคืบหน้ามาบัญชีนี้ไหม', close: false, stack: true });
    o.querySelectorAll('button').forEach(x => x.onclick = () => { o.remove(); res(x.dataset.p) });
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
