// กำหนดการเรียนรายวัน (เจ้าของเลือก 2026-12-26 · หน้าเทียบ https://claude.ai/artifact/MWocxMgafofew3oaUbstXx): แต่ละวันมีงานหลักไม่ซ้ำกันสองวันติด
// ปุ่มหน้าแรก = ชุดเรียนสามขั้น (งานหลัก → ทบทวนคำค้าง → บทสนทนา) · ครบงานหลัก = ป้ายของวันนั้นบนแผนที่เดือนผ่าน (js/planmap.js) · ครบทุกวันของสัปดาห์ = เปิดกล่องของขวัญ
// M.plan = { from: วันเริ่มใช้ (สร้างครั้งแรกนับบทสนทนา ไวยากรณ์ และการคัดของวันนั้นจาก M.pet.d ให้ด้วย), d: { 'ปปปป-ดด-วว': [นับขั้น 1, 2, 3, บิตขั้นที่ครบ] } เฉพาะเดือนนี้, box: ['ปปปป-ดด:สัปดาห์'] ที่เปิดแล้ว, w: { k: ตัวถัดไปที่จะคัด } } · test e2e.js "กำหนดการ"
const PLAN_WD = ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'];
const PLAN_K = {
  card: (ds, n) => ({ k: 'card', ds, nm: 'การ์ด' + n, v: 'จำการ์ด' + n, u: ds === 'v' ? 'คำ' : 'ตัว', ic: 'cards' }),
  quiz: (ds, n) => ({ k: 'quiz', ds, nm: 'ควิซ' + n, v: 'ทำควิซ' + n, u: 'ข้อ', ic: 'quiz' }),
  write: (ds, n) => ({ k: 'write', ds, nm: 'คัด' + n, v: 'คัด' + n, u: 'ตัว', ic: 'pen' }),
  dlg: () => ({ k: 'dlg', nm: 'บทสนทนา', v: 'อ่านบทสนทนา', u: 'บท', ic: 'book' }),
  gram: () => ({ k: 'gram', nm: 'ไวยากรณ์', v: 'ทำแบบฝึกไวยากรณ์', u: 'ชุด', ic: 'doc' }),
  mix: () => ({ k: 'mix', nm: 'เก็บคำที่ค้าง', v: 'เก็บคำที่ค้าง', u: 'ข้อ', ic: 'star' }),
  due: () => ({ k: 'due', nm: 'ทบทวนคำค้าง', v: 'ทบทวนคำค้าง', u: 'ข้อ', ic: 'star' }),
};
// งานหลัก จ–อา · คนที่ยังจำคานะไม่แม่นและยังไม่เคยเรียนคำใช้ชุดคานะ
const PLAN_MAIN = [['card', 'v', 'คำศัพท์'], ['quiz', 'v', 'คำศัพท์'], ['write', 'k', 'คันจิ'], ['card', 'k', 'คันจิ'], ['quiz', 'k', 'คันจิ'], ['dlg'], ['mix']];
const PLAN_KANA = ['card', 'quiz', 'write', 'card', 'quiz', 'write'].map(k => [k, 'a', 'คานะ']).concat([['mix']]);
const planMake = ([k, ds, n]) => PLAN_K[k](ds, n), planClamp = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
// จำนวนต่อวันตามเป้าที่ตั้งไว้
const PLAN_AMT = { card: g => planClamp(g, 5, 20), quiz: g => planClamp(g, 5, 20), write: g => planClamp(g / 2, 3, 10), mix: g => planClamp(g * 2, 10, 30), due: g => planClamp(g * 1.5, 5, 30), dlg: () => 1, gram: () => 1 };
const planToday = () => dstr(new Date()), planDate = s => new Date(s + 'T12:00:00'), planWd = s => (planDate(s).getDay() + 6) % 7;
const planDue = () => Object.keys(DS).reduce((a, k) => a + dsStat(k).due, 0);
const planKana = () => { if (!DS.a) return false; const a = dsStat('a'); return a.lr / a.t < .8 && !Object.keys(DS).some(k => k !== 'a' && dsStat(k).seen) };
let PL = null; // งานที่เปิดจากกำหนดการอยู่: { day, i: ขั้น, pop: ขั้นที่เพิ่งครบ (1–3) รอบอกผู้เรียน }

function planM() {
  const now = planToday(), ym = now.slice(0, 7);
  if (!M.plan) { M.plan = { from: now, d: {}, box: [], w: {} }; const d = M.pet && M.pet.d; if (d && d.date === now) for (const k of ['dlg', 'gram', 'write']) for (let n = d[k] || 0; n > 0; n--) planAdd(now, s => s.k === k); saveM() }
  const p = M.plan, old = [...new Set(Object.keys(p.d).map(d => d.slice(0, 7)))].filter(m => m < ym);
  if (old.length) { for (const m of old) for (let w = 0; w < 4; w++) if (planBoxS(m, w) === 'ready') planGive(m, w); for (const d in p.d) if (d < ym) delete p.d[d]; saveM() }
  return p;
}
const planRec = day => (M.plan && M.plan.d[day]) || [0, 0, 0, 0], planOk = day => !!(planRec(day)[3] & 1);
// ขั้นของวัน: วันนี้ 3 ขั้น วันอื่นเฉพาะงานหลัก · n = ทำแล้ว t = ต้องทำ
function planOf(day) {
  const kana = planKana(), main = planMake((kana ? PLAN_KANA : PLAN_MAIN)[planWd(day)]), L = [main], r = planRec(day);
  if (day === planToday()) L.push(PLAN_K[main.k === 'mix' ? 'gram' : 'due'](), kana ? PLAN_K[main.k === 'write' ? 'quiz' : 'write']('a', 'คานะ') : PLAN_K[main.k === 'dlg' ? 'gram' : 'dlg']());
  return L.map((s, i) => { let t = PLAN_AMT[s.k](M.goal); if (i === 2 && kana) t = Math.min(t, 5); const n = r[i], due = s.k === 'due' ? planDue() : 0; if (s.k === 'due') t = Math.min(t, n + due);
    return { ...s, n: Math.min(n, t), t, due, ok: !!(r[3] >> i & 1) || t === 0 } });
}
const planNow = () => PL && planOf(PL.day)[PL.i];
const planFit = (s, k, due) => s.k === 'mix' || s.k === 'due' ? (k === 'card' || k === 'quiz') && (due || s.k === 'mix') : s.k === k && (!s.ds || s.ds === ds);
// นับ 1 ให้ขั้นแรกที่ยังไม่ครบและตรงกับ fit · คืนขั้นที่นับ { i, s, ok: เพิ่งครบ }
function planAdd(day, fit) {
  const i = planOf(day).findIndex(s => !s.ok && fit(s)); if (i < 0) return null;
  const r = M.plan.d[day] = [...planRec(day)]; r[i]++; const s = planOf(day)[i], ok = s.n >= s.t; if (ok) r[3] |= 1 << i; return { i, s, ok };
}
// ผู้เรียนทำไป 1 ข้อ: k = card quiz write dlg gram · due = ข้อนั้นถึงเวลาทบทวน · นับขั้นแรกที่ยังไม่ครบและตรงชนิด ไม่ว่าเข้ามาทางไหน
function planHit(k, due) {
  if (!M.pet || !M.pet.name) return;
  const now = planToday(), had = !!M.plan; planM(); if (!had && (k === 'dlg' || k === 'gram' || k === 'write')) return;
  for (const day of new Set([PL ? PL.day : now, now])) {
    const a = planAdd(day, s => planFit(s, k, due)); if (!a) continue; const { i, s } = a;
    if (a.ok) { if (PL && PL.day === day && s.k !== 'dlg' && s.k !== 'gram') PL.pop = i + 1; else toast(`${IC.ok} ${s.nm}ครบแล้ว${planNext(day)}`) }
    return saveM();
  }
}
const planNext = day => { const s = day === planToday() && planOf(day).find(x => !x.ok); return s ? ` · ต่อไป ${s.v}` : planBoxS(day.slice(0, 7), planWk(day)) === 'ready' ? ' · กล่องของขวัญรอเปิดที่หน้าเรียน' : '' };
// ---------- เปิดงาน ----------
const planDs = () => Object.keys(DS).map(k => [k, dsStat(k).due]).sort((a, b) => b[1] - a[1]).filter(x => x[1])[0]?.[0];
function planSet(k) { tab = 'learn'; nv(k); if (k === 'a' && !K.some(x => x.sc === ks && S[x.k] && S[x.k].d <= Date.now()) && K.some(x => S[x.k] && S[x.k].d <= Date.now())) ks = ks === 'k' ? 'h' : 'k' }
function planGo(day = planToday(), i = planOf(day).findIndex(s => !s.ok)) {
  const s = planOf(day)[i]; if (!s) return resume();
  if (s.k === 'dlg' || s.k === 'gram') { PL = null; if (s.k === 'dlg') dlgNext(); else pgo('g'); return }
  const k = s.ds || planDs() || (planKana() ? 'a' : 'v'); planSet(k); M.last = k; PL = { day, i, pop: 0 };
  mode = s.ds ? s.k : 'card'; if (k === 'v') qt = 'mean'; if (mode === 'write') wi = planM().w[k] || 0;
  saveM(); render(); window.scrollTo(0, 0);
}
// ขั้นทบทวนรวมทุกหมวด: หมวดที่เปิดอยู่หมดคำค้างแล้วไปหมวดที่ยังค้าง
function planMove() {
  const s = view === 's' && planNow(); if (!s || s.ds || s.ok || PL.pop || dsStat(ds).due) return false;
  const k = planDs(), m = mode; if (!k) return false; planSet(k); mode = m; render(); return true;
}
function planWrote() { if (PL && mode === 'write') { planM().w[ds] = wi; saveM() } }
const planThDay = day => planDate(day).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
function planBan() {
  const s = view === 's' && planNow(); if (!s || (s.ds ? s.ds !== ds || s.k !== mode : mode !== 'card' && mode !== 'quiz')) return '';
  const dots = s.t <= 10 ? `<span class="pln-dots" aria-hidden="true">${Array.from({ length: s.t }, (_, i) => `<i${i < s.n || s.ok ? ' class="on"' : ''}></i>`).join('')}</span>` : `<span class="bar pln-bar"><i style="width:${s.ok ? 100 : s.n / s.t * 100}%"></i></span>`;
  return `<div class="pln-ban" data-testid="plan-banner"><b>${PL.day === planToday() ? 'วันนี้' : 'วันที่ ' + planThDay(PL.day)} · ${s.nm}</b>${dots}<span>${s.ok ? 'ครบแล้ว' : `${s.n}/${s.t} ${s.u}`}</span></div>`;
}
// ครบขั้นแล้ว: บอกหลังเห็นผลของข้อสุดท้าย ชวนไปขั้นต่อไป
function planPop() {
  if (!PL || !PL.pop) return;
  const { day, pop } = PL, now = planToday(), L = planOf(day), s = L[pop - 1], nx = day === now ? L.find(x => !x.ok) : null, box = pop === 1 && planBoxS(day.slice(0, 7), planWk(day)) === 'ready'; PL.pop = 0;
  const done = day === now && !nx, tm = planDate(now); tm.setDate(tm.getDate() + 1);
  const msg = nx ? `ต่อไป ${nx.v} ${nx.t} ${nx.u}` : done ? `วันนี้ครบสามขั้นแล้ว พรุ่งนี้ ${planOf(dstr(tm))[0].v}` : `ป้ายวันที่ ${planThDay(day)} ผ่านแล้ว`;
  openDlg(`<h2 class="pln-h">${icx('ok', 24, 'ok-i')} ${s.nm}ครบ ${s.t} ${s.u}แล้ว</h2><p>${msg}</p>${box ? `<p class="pln-gift">${icx('gift', 22)} ครบสัปดาห์แล้ว กล่องของขวัญรอเปิดบนแผนที่</p>` : ''}<div class="btns"><button class="sec" data-testid="plan-stop" onclick="planOff();goTab('home')">${nx ? 'พอแค่นี้ก่อน' : 'หน้าแรก'}</button><button class="g" data-testid="plan-next" onclick="planOff();${nx ? 'planGo()' : 'planMapGo()'}">${nx ? 'ไปต่อ →' : box ? 'ไปเปิดกล่อง →' : 'ดูแผนที่ →'}</button></div>`, { tid: 'plan-done', label: 'ครบขั้นแล้ว' });
}
const planOff = () => document.querySelectorAll('.cov:has([data-testid=plan-done])').forEach(x => x.remove());
// ---------- ปุ่มหน้าแรก ----------
function planBtn() {
  planM(); const L = planOf(planToday()), i = L.findIndex(s => !s.ok), tm = new Date(); tm.setDate(tm.getDate() + 1);
  const cnt = s => s.k === 'due' && !s.t ? 'ไม่มีค้าง' : s.k === 'due' && !s.n && s.due > s.t ? `${s.t} จาก ${s.due} ข้อ` : `${s.n && !s.ok ? s.n + '/' : ''}${s.t} ${s.u}`;
  const head = i < 0 ? 'เรียนต่ออีกหน่อย' : (i || L[0].n ? 'เรียนต่อ ' : 'เริ่มวันนี้ ') + L[i].v;
  return `<button class="big hcta" data-testid="home-review" onclick="planGo()"><span class="pln-t">${head} →</span><span class="pln-st">${L.map((s, j) => `<span data-testid="plan-step-${j + 1}" data-s="${s.ok ? 'ok' : j === i ? 'now' : 'wait'}"><i>${s.ok ? icx('check', 15) : j + 1}</i><b>${s.nm}</b>${i < 0 ? '' : `<span>${cnt(s)}</span>`}</span>`).join('')}${i < 0 ? `<span class="pln-tm">วันนี้ครบแล้ว พรุ่งนี้ ${planOf(dstr(tm))[0].nm}</span>` : ''}</span></button>`;
}
// ---------- สัปดาห์และกล่องของขวัญ ----------
// สัปดาห์ของเดือน: 1–7 · 8–14 · 15–21 · 22–สิ้นเดือน · นับเฉพาะวันตั้งแต่เริ่มใช้ · วันที่ขาดทำย้อนหลังได้ภายในเดือน
const PLAN_BOX = [{ k: 20, f: 'milk' }, { k: 20, f: 'dango' }, { k: 20, f: 'onigiri' }, { k: 50, f: 'sushi' }];
const planWk = day => Math.min(3, Math.floor((+day.slice(8) - 1) / 7)), planLen = ym => new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate();
const planDays = (ym, w) => { const a = w * 7 + 1, b = w === 3 ? planLen(ym) : a + 6; return Array.from({ length: b - a + 1 }, (_, i) => `${ym}-${String(a + i).padStart(2, '0')}`).filter(d => d >= M.plan.from) };
function planBoxS(ym, w) { const L = planDays(ym, w); return !L.length ? 'old' : M.plan.box.includes(ym + ':' + w) ? 'got' : L.every(planOk) ? 'ready' : 'wait' }
function planGive(ym, w) {
  const b = PLAN_BOX[w]; M.plan.box = [...M.plan.box, ym + ':' + w].slice(-12); M.pet.food = M.pet.food || {}; M.pet.food[b.f] = (M.pet.food[b.f] || 0) + 1;
  kbAdd(`pw:${ym}:${w}`, b.k, `กล่องของขวัญสัปดาห์ที่ ${w + 1}`, 1); saveM(); return b;
}
function planBox(w) {
  const ym = planToday().slice(0, 7), s = planBoxS(ym, w), f = k => FOOD.find(x => x.k === k), b = PLAN_BOX[w];
  if (s === 'got') return toast(`กล่องสัปดาห์ที่ ${w + 1} เปิดแล้ว`);
  if (s === 'wait') return toast(`${icx('gift', 16)} เดินอีก ${planDays(ym, w).filter(d => !planOk(d)).length} วันก็เปิดได้ · ${b.k} โคบัง และ${f(b.f).n}`);
  if (s !== 'ready') return;
  planGive(ym, w); const t = document.querySelector('#app .lptrail'), y = t ? t.scrollTop : 0; render(); const t2 = document.querySelector('#app .lptrail'); if (t2) t2.scrollTop = y; pcue('happy', 1800);
  const o = openDlg(`<div class="pln-rw"><h2>${w === 3 ? 'เดินครบทั้งเดือน' : `ครบสัปดาห์ที่ ${w + 1}`}</h2><div class="pln-it"><span>${icx('koban', 44, 'kb-i')}<b>+${b.k} โคบัง</b></span><span>${foodImg(f(b.f), 'pln-fd')}<b>${f(b.f).n}</b></span></div><p class="st">อาหารอยู่ในตู้กับข้าวแล้ว</p></div><div class="btns"><button class="g" data-x="1">รับแล้ว</button></div>`, { tid: 'plan-gift', label: 'ของขวัญประจำสัปดาห์' }); if (o) shDraw(o);
}
// ปุ่มเปิดแผนที่บนจอเล็ก: จุดแดง = มีกล่องรอเปิด
function planOpenHtml() {
  planM(); const now = planToday(), ym = now.slice(0, 7), w = planWk(now), D = planDays(ym, w), box = [0, 1, 2, 3].some(i => planBoxS(ym, i) === 'ready');
  return `<button type="button" class="lpopen${box ? ' lpdot' : ''}" data-testid="plan-map-open" aria-label="แผนที่เดือนนี้ ${box ? 'มีกล่องของขวัญรอเปิด' : `สัปดาห์นี้เดินแล้ว ${D.filter(planOk).length} จาก ${D.length} วัน`}" onclick="planMapGo()">${icx('gift', 24)}<span>แผนที่</span></button>`;
}
// แตะป้ายบนแผนที่: วันนี้ = งานที่ค้างอยู่ · วันที่ขาด = ทำย้อนหลัง · วันข้างหน้า = บอกว่าจะทำอะไร
function planDay(day) {
  const now = planToday(), s = planOf(day)[0];
  if (day === now) return planGo(); if (day < M.plan.from) return;
  if (day > now) return toast(`${planThDay(day)} · ${s.nm} ถึงวันแล้วค่อยทำนะ`);
  if (planOk(day)) return toast(`${IC.ok} ${planThDay(day)} · ${s.nm}ผ่านแล้ว`); planGo(day, 0);
}
