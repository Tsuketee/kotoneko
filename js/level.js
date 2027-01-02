// ระดับเนื้อหา: N5 อยู่ในแอป (ฟรี) ส่วนระดับเสียเงิน (N4 …) เป็น "แพ็ก" ที่ดาวน์โหลดหลังได้สิทธิ์ เก็บใน localStorage key kn_pack_<ระดับ>
// ⚠️ ไฟล์นี้ต้องโหลดหลังไฟล์ใน js/data/ ทั้งหมด และก่อน core.js: ถ้าผู้ใช้เลือกระดับเสียเงินไว้ จะสลับข้อมูล K W V EX SV G D DT
//    เป็นของแพ็กก่อนที่ core.js สร้าง DS แอปจึงทำงานทีละระดับด้วยโค้ดเดิม (เปลี่ยนระดับ = โหลดหน้าใหม่)
// ความคืบหน้าแต่ละระดับแยก key กัน (LKEY) ทุก key อยู่ใน PK (stats.js) เพื่อส่งออกและซิงก์ ส่วน kn_level / kn_pack_* / kn_packs ไม่ใช่ความคืบหน้า
const LEVELS = { n5: { n: 'N5', g: '五' }, n4: { n: 'N4', g: '四' }, n3: { n: 'N3', g: '三' } };
const LKEY = { n5: { k: 'kn5', w: 'kw1', v: 'kv1', g: 'kg1' }, n4: { k: 'kn4', w: 'kw4', v: 'kv4', g: 'kg4' }, n3: { k: 'kn3', w: 'kw3', v: 'kv3', g: 'kg3' } };
const LVK = 'kn_level', PACKK = l => 'kn_pack_' + l;
let LV = 'n5';

// อ่าน/เขียนที่เก็บข้อมูลของเบราว์เซอร์ผ่านฟังก์ชันชุดนี้ (ไฟล์นอกชั้นเก็บข้อมูลเรียก localStorage ตรงไม่ได้ · eslint.config.mjs) · ss = ใช้ sessionStorage
// อ่านไม่ได้/ข้อมูลเสีย = fb · เขียนไม่ได้ (พื้นที่เต็ม/โหมดส่วนตัว) = false และแจ้งผู้ใช้ครั้งเดียวต่อการเปิดแอป (เฉพาะ localStorage)
const stOf = ss => ss ? sessionStorage : localStorage;
function readStr(k, ss) { try { return stOf(ss).getItem(k) } catch { return null } }
function readJSON(k, fb, ss) { try { const v = stOf(ss).getItem(k); return v ? JSON.parse(v) : fb } catch { return fb } }
// ความคืบหน้าทั้งก้อนเปลี่ยนเป็นของอีกบัญชีหรือดึงจากคลาวด์ผ่าน swapProg ทางเดียว: หน้าที่โหลดไว้ก่อนนั้น (แท็บอื่น หรือหน้านี้ระหว่างรอโหลดใหม่) ยังถือของเก่าในหน่วยความจำ
// เขียนความคืบหน้าไม่ได้และโหลดใหม่เอง ไม่ต้องพึ่งสัญญาณระหว่างแท็บ · f คืน false = ไม่ได้เปลี่ยน ใช้หน้าเดิมต่อ · test e2e.js "ซิงก์: สองแท็บ"
const SWK = 'kn_swap';
let swapId = readStr(SWK), swapLoad = false;
function swapOld() { if (swapId === readStr(SWK)) return false; if (!swapLoad) { swapLoad = true; location.reload() } return true }
function swapProg(f) { const id = Date.now() + '.' + Math.random(); writeStr(SWK, id); swapId = readStr(SWK); if (f() === false) return false; swapId = undefined; swapOld(); return true }
let storeWarned = false;
function writeStr(k, v, ss) {
  if (!ss && typeof PK !== 'undefined' && PK.includes(k) && swapOld()) return false;
  try { if (v == null) stOf(ss).removeItem(k); else stOf(ss).setItem(k, v); return true }
  catch (e) {
    console.warn('เขียนที่เก็บข้อมูลไม่ได้', k, e);
    if (!ss && v != null && !storeWarned && typeof toast === 'function') { storeWarned = true; toast('บันทึกข้อมูลในเครื่องไม่ได้ (พื้นที่เต็มหรือเปิดแบบส่วนตัว) ความคืบหน้าอาจหายเมื่อปิดแอป') }
    return false;
  }
}
function writeJSON(k, v, ss) { return writeStr(k, JSON.stringify(v), ss) }

// แปลงแพ็ก (ข้อความดิบรูปแบบเดียวกับไฟล์ข้อมูล N5) เป็นข้อมูลที่แอปใช้ ด้วยตัวแปลงเดียวกับ N5 · ไม่สมบูรณ์จะโยน error
function packParse(p) {
  if (!p || p.format !== 1 || !LKEY[p.level] || p.level === 'n5' || !Number.isInteger(p.version)) throw new Error('รูปแบบแพ็กไม่ถูกต้อง');
  const txt = s => String(s || '').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).join('\n');
  const rows = s => txt(s) ? txt(s).split('\n') : [];
  const K2 = rows(p.kanji).map(l => { const [k, o, u, m, c] = l.split(','); return { k, o, u, m, c } });
  const EX2 = {}; rows(p.examples).forEach(l => { const i = l.indexOf(':'); EX2[l.slice(0, i)] = l.slice(i + 1).split(';').map(s => s.split('|')) });
  const x = { K: K2, EX: EX2, W: rows(p.vocabW).length ? parseW(txt(p.vocabW)) : [], V: rows(p.vocabV).length ? parseV(txt(p.vocabV)) : [],
    G: rows(p.grammar).length ? parseG(txt(p.grammar)) : [], D: rows(p.dialogue).length ? parseD(txt(p.dialogue)) : [], DT: p.topics || {}, SV: p.strokes || {} };
  const ok = x.K.length && x.K.every(r => r.k && r.o && r.m) && x.W.length && x.W.every(r => r.k && r.o && r.m)
    && x.V.length && x.V.every(r => r.k && r.m) && x.G.length && x.G.every(g => g.id && g.qs.length) && x.D.length && x.D.every(d => d.turns.length);
  if (!ok) throw new Error('แพ็กไม่มีเนื้อหาครบ');
  return x;
}
// ใส่ข้อมูลแพ็กแทนที่ข้อมูล N5 (W V G D เป็น const จึงแก้ในที่ ส่วน K เป็น let)
function packApply(x) {
  K = x.K;
  for (const [a, b] of [[W, x.W], [V, x.V], [G, x.G], [D, x.D]]) { a.length = 0; a.push(...b) }
  Object.assign(EX, x.EX); Object.assign(SV, x.SV);
  for (const k in DT) delete DT[k];
  Object.assign(DT, x.DT);
}
// คำ N5 ก่อนแพ็กมาแทนที่ (packApply แก้ W/V ในที่) · การปลดล็อกสถานที่นับคำ N5 ที่จำได้แม่นเสมอแม้เปิดระดับอื่นอยู่ (js/place.js plSrc)
const N5WV = { w: [...W], v: [...V] };
try {
  const lv = readStr(LVK);
  if (lv && lv !== 'n5') { packApply(packParse(readJSON(PACKK(lv), null))); LV = lv }
} catch (e) { console.warn('เปิดแพ็กในเครื่องไม่ได้ กลับไป N5', e); writeStr(LVK, 'n5') }
