// บัญชีผู้ใช้และซิงก์ความคืบหน้าบนคลาวด์ (Supabase ผ่าน REST ตรงๆ ไม่ใช้ SDK จึงไม่ต้องโหลดไลบรารีเพิ่ม · ปุ่ม Google ดูหัวข้อ OAuth ด้านล่างและยังใช้ออฟไลน์ได้)
// - เข้าสู่ระบบด้วยรหัส 6 หลักทางอีเมล (ไม่ใช้ลิงก์ เพราะแอปที่เพิ่มลงหน้าจอโฮมของ iPad แยกที่เก็บข้อมูลจาก Safari ลิงก์จะไปเปิดใน Safari แทน)
// - เก็บความคืบหน้าทั้งก้อน (ทุก key ใน PK) เป็นแถวเดียวต่อผู้ใช้ในตาราง progress พร้อมเลขรุ่น rev
// - ส่งขึ้นแบบมีเงื่อนไข "rev ยังเท่าเดิม" ถ้ามีเครื่องอื่นส่งขึ้นก่อนจะรู้ทันที ไม่เขียนทับกันเงียบๆ
// - ถ้าทั้งเครื่องนี้และคลาวด์มีของใหม่ทั้งคู่ ให้ผู้ใช้เลือกเองว่าจะเก็บฝั่งไหน
// สถานะเก็บใน localStorage key 'kn_cloud' (ไม่ใช่ความคืบหน้า จึงไม่อยู่ใน PK และไม่ถูกส่งออก/ซิงก์)
const CK = 'kn_cloud';
let CS = readJSON(CK, {});
const csave = () => writeJSON(CK, CS);
const cloudOn = () => !!(typeof CLOUD !== 'undefined' && CLOUD.url && CLOUD.key);
const cloudIn = () => !!(CS.rt && CS.uid);
let CU = { step: 'email', email: '', busy: false, err: '' }, cloudBusy = null, cloudOb = false;
// ---------- เข้าสู่ระบบด้วย Google (OAuth แบบ PKCE · Apple/LINE ไว้ทีหลัง) ----------
// ปุ่มขึ้นเฉพาะผู้ให้บริการที่เปิดใน Supabase แล้ว (อ่านจาก /auth/v1/settings เก็บสำเนาใน 'kn_auth') จึงไม่มีปุ่มที่กดแล้วเจอหน้า error
// ขาไป: เก็บ code_verifier ใน 'kn_pkce' แล้วพาไปหน้า Google ในหน้าต่างเดิม (แอปบนหน้าจอโฮมของ iPad จะได้กลับมาที่เดิม) · ขากลับ: ?code= แลกเป็น session
// 'kn_auth' 'kn_pkce' ไม่ใช่ความคืบหน้า (ไม่อยู่ใน PK) · client secret ของ Google อยู่ในหน้าตั้งค่า Supabase เท่านั้น
const AK = 'kn_auth', PKK = 'kn_pkce', OAP = ['google', 'apple']; // ลำดับปุ่ม · LINE ต้องทำ Edge Function เอง ยังไม่ทำ
let CA = readJSON(AK, null), cloudAuthAsked = false;
const cloudPv = () => OAP.filter(k => CA && CA[k]);
async function cloudAuthCfg() {
  try {
    const j = await sb('/auth/v1/settings', { auth: false }), x = (j && j.external) || {}, n = {};
    OAP.forEach(k => { n[k] = !!x[k] });
    const ch = JSON.stringify(n) !== JSON.stringify(CA); CA = n; writeJSON(AK, n);
    if (ch && !cloudIn() && !document.querySelector('.cov') && (cloudOb || (tab === 'me' && meView === 'acct'))) render();
  } catch (e) { keepOld('อ่านการตั้งค่าผู้ให้บริการเข้าสู่ระบบไม่ได้', e) }
}
const b64u = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function cloudOAuth(pv) {
  if (!window.crypto || !crypto.subtle) { CU.err = 'เบราว์เซอร์นี้ใช้วิธีนี้ไม่ได้ ลองใช้อีเมลแทนนะคะ'; return render() }
  CU = { ...CU, busy: true, err: '' }; render();
  const v = b64u(crypto.getRandomValues(new Uint8Array(32))), ch = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
  if (!writeJSON(PKK, { v, pv, t: Date.now(), ob: cloudOb })) { CU = { ...CU, busy: false, err: 'เข้าสู่ระบบด้วย Google ไม่ได้ในโหมดนี้ ลองใช้รหัสทางอีเมลแทนนะคะ' }; return render() }
  location.href = cloudUrl('/auth/v1/authorize?') + new URLSearchParams({ provider: pv, redirect_to: location.origin + location.pathname, code_challenge: ch, code_challenge_method: 's256' });
}
// ขากลับจากหน้า Google: ลบ ?code ออกจากแถบที่อยู่ก่อน แลกเป็น session แล้วซิงก์ (เหมือนเข้าสู่ระบบด้วยอีเมล) · ชื่อจากบัญชีใช้เป็นชื่อเจ้าของถ้ายังไม่ได้ตั้ง
async function cloudOAuthBack() {
  const q = new URLSearchParams(location.search), code = q.get('code'), er = q.get('error_description') || q.get('error');
  if (!code && !er) return false;
  ['code', 'error', 'error_code', 'error_description', 'state'].forEach(k => q.delete(k));
  try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash) } catch (e) { console.warn('ลบ ?code ออกจากแถบที่อยู่ไม่ได้', e) }
  const s = readJSON(PKK, null); writeStr(PKK, null);
  if (er) { toast('เข้าสู่ระบบไม่สำเร็จ: ' + esc(er)); return true }
  if (!s || !s.v || Date.now() - s.t > 15 * 60000) { toast('เข้าสู่ระบบไม่สำเร็จ ลองกดเข้าสู่ระบบจากในแอปอีกครั้ง หรือใช้อีเมลแทนนะคะ'); return true }
  cloudOb = !!s.ob && !(M.pet && M.pet.name); CU = { ...CU, busy: true, err: '' }; render();
  try {
    const j = await sb('/auth/v1/token?grant_type=pkce', { method: 'POST', body: { auth_code: code, code_verifier: s.v }, auth: false });
    cloudSetSession(j); CS.via = s.pv; delete CS.rev; delete CS.hash; csave();
    CU = { step: 'email', email: '', busy: false, err: '' };
    toast('เข้าสู่ระบบแล้วค่ะ'); render();
    const r = await cloudSync(true, { loud: true });
    if (r === 'empty' && cloudOb) { cloudOb = false; toast('ยังไม่มีข้อมูลบนคลาวด์ เริ่มตั้งค่าใหม่ได้เลยค่ะ') }
    if (r === 'pulled') return true; // กำลังโหลดหน้าใหม่: M ในหน่วยความจำเป็นของเดิม ห้ามบันทึกทับ
    const um = (j.user && j.user.user_metadata) || {}, nm = cleanName(um.full_name || um.name, 20);
    if (cloudIn() && nm && !(M.me && M.me.name)) { M.me = { ...(M.me || {}), name: nm }; saveM(); render() }
    cloudVerified();
  } catch (e) { CU.busy = false; toast('เข้าสู่ระบบไม่สำเร็จ: ' + esc(e.message)); render() }
  return true;
}

// ---------- เรียก API ----------
// ถามเซิร์ฟเวอร์ไม่ได้ = ใช้ข้อมูลเดิมต่อ ไม่ถือว่า "ไม่มี"
const keepOld = (what, e) => console.warn(what + ' ใช้ข้อมูลเดิม', e);
const cloudUrl = path => CLOUD.url.replace(/\/$/, '') + path;
// คำตอบว่าง = null · คำตอบขาดกลางทาง (เน็ตหลุด หมดเวลา) = error ไม่ใช่ "ไม่มีข้อมูล" · 401 ทั้งที่ยังไม่ถึงเวลาหมดอายุ (นาฬิกาเครื่องถูกปรับ) = ต่ออายุแล้วลองใหม่ครั้งเดียว · test e2e.js "หลังบ้าน:"
async function sb(path, o = {}) {
  const { method = 'GET', auth = true, prefer, keepalive, ms = 15000 } = o, at = CS.at, body = o.body === undefined ? undefined : JSON.stringify(o.body);
  const h = { apikey: CLOUD.key, 'Content-Type': 'application/json' };
  if (auth) h.Authorization = 'Bearer ' + at;
  if (prefer) h.Prefer = prefer;
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(cloudUrl(path), { method, headers: h, body, signal: ac.signal, keepalive: !!keepalive && (!body || new Blob([body]).size < 60000) }); // เบราว์เซอร์รับ keepalive ไม่เกิน 64 KB (นับเป็นไบต์)
    const x = await r.text(); let j = null;
    try { if (x) j = JSON.parse(x) } catch (e) { if (r.ok) throw new Error('ได้รับข้อมูลไม่ครบ ลองใหม่อีกครั้งนะคะ', { cause: e }); console.warn('คำตอบจากเซิร์ฟเวอร์ไม่ใช่ JSON', r.status, e) }
    if (r.status === 401 && auth && !o.again) { if (CS.at === at) CS.exp = 0; await cloudToken(); return sb(path, { ...o, again: true }) }
    if (!r.ok) { const e = new Error((j && (j.msg || j.message || j.error_description || j.error)) || ('HTTP ' + r.status)); e.status = r.status; e.code = j && (j.error_code || j.code); throw e }
    return j;
  } finally { clearTimeout(t) }
}
// คนละบัญชีกับที่ค้างอยู่ในเครื่อง (เช่นอีกแท็บเข้าไว้ระหว่างไปหน้า Google): เริ่มใหม่ทั้งก้อน สถานะซิงก์และคำตอบ "ย้าย" ของบัญชีเดิมต้องไม่ติดมา
function cloudSetSession(j) {
  if (j.user && CS.uid && j.user.id !== CS.uid) CS = {};
  CS.at = j.access_token; CS.rt = j.refresh_token;
  CS.exp = Date.now() + (j.expires_in || 3600) * 1000;
  if (j.user) { CS.uid = j.user.id; CS.email = j.user.email || CS.email }
  csave();
}
// ซิงก์กับตรวจสิทธิ์เริ่มพร้อมกันตอนเปิดแอป: ต่ออายุครั้งเดียวใช้ร่วมกัน · 408/429 (เซิร์ฟเวอร์ช้า/ขอถี่ไป) ไม่ใช่การเข้าสู่ระบบหมดอายุ · test e2e.js "ซิงก์: ต่ออายุ"
let cloudTok = null;
// refresh token ใช้ได้ครั้งเดียว: แท็บอื่นต่ออายุไปแล้วให้ใช้ของแท็บนั้น ส่งตัวเก่าไป Supabase จะปิดการเข้าสู่ระบบทั้งหมดของเครื่องนี้
// รับเฉพาะ token: rev/hash ของแท็บนี้คู่กับความคืบหน้าในหน่วยความจำของแท็บนี้ (test e2e.js "หลังบ้าน: เรียนในแท็บหนึ่ง")
function cloudAdopt(s) { if (s.uid === CS.uid && s.rt !== CS.rt && s.exp > CS.exp) { CS.at = s.at; CS.rt = s.rt; CS.exp = s.exp } }
async function cloudToken() {
  if (!cloudIn()) throw new Error('ยังไม่ได้เข้าสู่ระบบ');
  cloudAdopt(readJSON(CK, {}));
  if (CS.at && CS.exp - 60000 > Date.now()) return;
  if (!cloudTok) cloudTok = cloudRefresh().finally(() => { cloudTok = null });
  return cloudTok;
}
async function cloudRefresh() {
  const { rt, uid } = CS;
  try {
    const j = await sb('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: rt }, auth: false });
    if (CS.uid !== uid) throw new Error('ออกจากระบบไปแล้วระหว่างต่ออายุ');
    cloudSetSession(j);
  } catch (e) {
    if (CS.rt === rt && e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429) { cloudForget(); toast('การเข้าสู่ระบบหมดอายุ กรุณาเข้าสู่ระบบใหม่นะคะ'); if (tab === 'me') render() }
    throw e;
  }
}

// ---------- เข้าสู่ระบบ / ออกจากระบบ ----------
async function cloudSend() {
  const el = document.getElementById('cem'), email = (el ? el.value : CU.email).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { CU.err = 'รูปแบบอีเมลไม่ถูกต้อง'; return render() }
  CU = { ...CU, email, busy: true, err: '' }; render();
  try { await sb('/auth/v1/otp', { method: 'POST', body: { email, create_user: true }, auth: false }); CU.step = 'code'; toast('ส่งรหัสไปที่อีเมลแล้วค่ะ') }
  catch (e) { CU.err = e.status === 429 ? 'ขอรหัสถี่เกินไป รอสักครู่แล้วลองใหม่นะคะ' : 'ส่งรหัสไม่สำเร็จ: ' + e.message }
  CU.busy = false; render();
}
// ไฟล์ที่โหลดหลัง cloud.js (เช่น js/packs.js) ลงทะเบียนงานที่ต้องทำต่อ: forget = หลังลืมสถานะเข้าสู่ระบบ · verified = หลังเข้าสู่ระบบสำเร็จทุกวิธี (รหัสอีเมล Google หรือจากอีกแท็บ)
const CLOUD_HOOKS = { forget: [], verified: [] };
const cloudVerified = () => { if (cloudIn()) CLOUD_HOOKS.verified.forEach(f => f()) };
async function cloudVerify() { await cloudVerifyCode(); cloudVerified() }
async function cloudVerifyCode() {
  const el = document.getElementById('ccd'), token = el ? el.value.replace(/\D/g, '') : '';
  if (token.length < 6) { CU.err = 'กรอกรหัสตัวเลขจากอีเมลให้ครบนะคะ'; return render() }
  CU = { ...CU, busy: true, err: '' }; render();
  try {
    cloudSetSession(await sb('/auth/v1/verify', { method: 'POST', body: { type: 'email', email: CU.email, token }, auth: false }));
    CS.email = CU.email; delete CS.rev; delete CS.hash; csave(); // บัญชีใหม่ในเครื่องนี้: เริ่มนับซิงก์ใหม่
    CU = { step: 'email', email: '', busy: false, err: '' };
    toast('เข้าสู่ระบบแล้วค่ะ');
    const r = await cloudSync(true, { loud: true });
    if (r === 'empty' && cloudOb) { cloudOb = false; toast('ยังไม่มีข้อมูลบนคลาวด์ เริ่มตั้งค่าใหม่ได้เลยค่ะ') }
  } catch (e) { CU.busy = false; CU.err = /expired|invalid/i.test(e.message) || e.status === 403 ? 'รหัสไม่ถูกต้องหรือหมดอายุแล้ว' : 'ยืนยันไม่สำเร็จ: ' + e.message }
  render();
}
function cloudForget() { CS = {}; csave(); CLOUD_HOOKS.forget.forEach(f => f()) }
// ปิดการเข้าสู่ระบบบนเซิร์ฟเวอร์เฉพาะเครื่องนี้ (ไม่ใส่ scope = ออกทุกเครื่อง) · keepalive: หน้าอาจกำลังโหลดใหม่เพื่อกลับ N5
async function cloudBye(at) {
  try { await fetch(cloudUrl('/auth/v1/logout?scope=local'), { method: 'POST', headers: { apikey: CLOUD.key, Authorization: 'Bearer ' + at }, keepalive: true }) } catch (e) { console.warn('แจ้งเซิร์ฟเวอร์ว่าออกจากระบบไม่ได้ (ในเครื่องออกแล้ว)', e) }
}
async function cloudLogout() {
  if (!confirm('ออกจากระบบ? ความคืบหน้ายังอยู่ในเครื่องนี้ แต่จะไม่ซิงก์จนกว่าจะเข้าสู่ระบบอีกครั้ง')) return;
  await cloudSync(false, { quiet: true });
  const at = CS.at; cloudForget(); render(); await cloudBye(at);
}
// ลบบัญชี: เรียกฟังก์ชัน delete_my_account (ดู supabase/schema.sql) ข้อมูลในเครื่องนี้ไม่ถูกลบ
let cloudDeleting = false;
function cloudDelAsk() {
  if (cloudDeleting) return;
  const o = openDlg(`<h2 style="margin-top:0">ลบบัญชีถาวร?</h2><div class="st" style="line-height:1.7">บัญชี <b>${esc(CS.email)}</b> และความคืบหน้าที่ซิงก์ไว้บนคลาวด์จะถูกลบทันที <b>กู้คืนไม่ได้</b><br>ความคืบหน้าในเครื่องนี้ยังอยู่ และใช้งานต่อแบบไม่มีบัญชีได้ (แนะนำให้กด "ส่งออก" สำรองไว้ก่อน)${typeof PS !== 'undefined' && (PS.ent || []).length ? `<br><b style="color:var(--err)">ระดับที่ปลดล็อกไว้ (${PS.ent.map(l => (LEVELS[l] || { n: l }).n).join(', ')}) ผูกกับบัญชีนี้ จะหายไปด้วยและย้ายไปบัญชีอื่นไม่ได้</b>` : ''}</div><div class="btns"><button data-p="no">ยกเลิก</button><button data-p="yes" style="background:var(--err)">ลบบัญชีถาวร</button></div>`, { close: false }); if (!o) return;
  o.querySelectorAll('button').forEach(x => x.onclick = () => { if (x.dataset.p === 'yes') { x.disabled = true; x.textContent = 'กำลังลบ…'; cloudDelete(o) } else o.remove() });
}
async function cloudDelete(o) {
  cloudDeleting = true;
  try {
    if (cloudBusy) await cloudBusy.catch(() => {}); // รอซิงก์ที่ค้างอยู่ให้จบก่อน
    await cloudToken();
    await sb('/rest/v1/rpc/delete_my_account', { method: 'POST', body: {} });
    const at = CS.at; if (cloudOwn().uid === CS.uid) writeStr(OWK, null); cloudForget(); await cloudBye(at);
    o.remove(); CU = { step: 'email', email: '', busy: false, err: '' };
    toast('ลบบัญชีแล้วค่ะ'); render();
  } catch (e) {
    o.remove();
    toast(e.status === 404 || e.code === 'PGRST202' ? 'ยังลบไม่ได้: เซิร์ฟเวอร์ยังไม่ได้ติดตั้งฟังก์ชันลบบัญชี' : 'ลบบัญชีไม่สำเร็จ: ' + esc(e.message));
  }
  cloudDeleting = false;
}
const cloudBack = () => { CU = { ...CU, step: cloudPv().length ? 'mail' : 'email', err: '' }; render() };

// ---------- หน้าจอ ----------
const INP = 'width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:1px solid var(--bd);background:var(--card);color:var(--fg);font-size:16px';
const PRIV = `<div class="st" style="margin-top:10px">การเข้าสู่ระบบถือว่ารับทราบ<a href="terms.html" target="_blank" rel="noopener" style="color:var(--ac)">ข้อกำหนดการใช้งาน</a>และ<a href="privacy.html" target="_blank" rel="noopener" style="color:var(--ac)">นโยบายความเป็นส่วนตัว</a></div>`;
function cloudFormHtml() { return cloudFormInner() + PRIV }
const GLOGO = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.150-3.090-.380-4.550H24v9.020h12.940c-.580 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.480-1.450-.760-2.990-.760-4.590s.270-3.140.760-4.590l-7.980-6.190C.920 16.460 0 20.120 0 24c0 3.880.920 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
const ALOGO = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M16.400 12.600c0-2.400 2-3.600 2.100-3.700-1.100-1.700-2.900-1.900-3.500-1.900-1.500-.200-2.900.900-3.700.900-.800 0-1.900-.900-3.200-.800-1.600 0-3.200 1-4 2.400-1.700 3-.400 7.400 1.200 9.800.800 1.200 1.800 2.500 3 2.400 1.200 0 1.700-.800 3.100-.800 1.500 0 1.900.800 3.200.800 1.300 0 2.200-1.200 3-2.400.900-1.400 1.300-2.700 1.300-2.800-.100 0-2.500-1-2.500-3.900zM14 5.500c.700-.800 1.100-1.900 1-3-1 0-2.100.700-2.800 1.500-.600.700-1.100 1.800-1 2.900 1.100.100 2.100-.600 2.800-1.400z"/></svg>';
function cloudFormInner() {
  if (!cloudAuthAsked) { cloudAuthAsked = true; setTimeout(cloudAuthCfg, 0) } // ถามว่าเปิดผู้ให้บริการไหนไว้ เฉพาะตอนฟอร์มเข้าสู่ระบบแสดง (ครั้งเดียวต่อการเปิดแอป)
  const dis = CU.busy ? ' disabled' : '', err = CU.err ? `<div class="cer">${esc(CU.err)}</div>` : '', pv = cloudPv();
  // หน้าเลือกวิธี: ปุ่มผู้ให้บริการ + ลิงก์อีเมลล่างสุด · ยังไม่รู้ว่าเปิดอะไรไว้ หรือเลือกอีเมลแล้ว → ฟอร์มอีเมลแบบเดิม
  if (pv.length && CU.step === 'email') return `<div class="sgn"><b class="sgt">เข้าสู่ระบบ</b><div class="st">ด้วยบัญชีที่มีอยู่แล้ว เก็บความคืบหน้าไว้บนคลาวด์ ใช้ต่อบนเครื่องอื่นได้</div>${pv.map(k => k === 'google' ? `<button class="sgb sgg"${dis} onclick="cloudOAuth('google')">${GLOGO}<span>${CU.busy ? 'กำลังไปหน้า Google…' : 'ลงชื่อเข้าใช้ด้วย Google'}</span></button>` : `<button class="sgb sga"${dis} onclick="cloudOAuth('apple')">${ALOGO}<span>ลงชื่อเข้าใช้ด้วย Apple</span></button>`).join('')}${err}<button class="sgm" onclick="CU={...CU,step:'mail',err:''};render()">${icx('mail', 18)}<span>ใช้อีเมลแทน</span></button></div>`;
  const back = pv.length ? `<button class="lk" onclick="CU={...CU,step:'email',err:''};render()">‹ เลือกวิธีอื่น</button>` : '';
  if (CU.step === 'code') return `<div class="st">ส่งรหัสไปที่ <b>${esc(CU.email)}</b> แล้ว กรอกรหัสตัวเลขจากอีเมล</div><input id="ccd" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="รหัสจากอีเมล" style="${INP};margin-top:10px;letter-spacing:4px;text-align:center" onkeydown="if(event.key==='Enter')cloudVerify()">${err}<div class="btns" style="margin-top:10px"><button${dis} onclick="cloudVerify()">${CU.busy ? 'กำลังตรวจ…' : 'ยืนยัน'}</button></div><button class="lk" onclick="cloudBack()">เปลี่ยนอีเมล / ส่งรหัสใหม่</button>`;
  return `<div class="st">ใช้อีเมลเข้าสู่ระบบ เราจะส่งรหัสไปให้ ไม่ต้องตั้งรหัสผ่าน</div><input id="cem" type="email" inputmode="email" autocomplete="email" autocapitalize="off" placeholder="อีเมล" value="${esc(CU.email)}" style="${INP};margin-top:10px" onkeydown="if(event.key==='Enter')cloudSend()">${err}<div class="btns" style="margin-top:10px"><button${dis} onclick="cloudSend()">${CU.busy ? 'กำลังส่ง…' : 'ส่งรหัส'}</button></div>${back}`;
}
async function cloudNow() {
  const r = await cloudSync(true, { loud: true });
  if (r === 'skip') toast('ออฟไลน์อยู่ จะซิงก์ให้เองเมื่อต่อเน็ตแล้วค่ะ'); else if (r === 'pushed' || r === 'clean' || r === 'empty') toast('ซิงก์แล้วค่ะ');
}
function cloudHtml() {
  if (!cloudOn()) return '';
  let b;
  if (!cloudIn()) b = (cloudPv().length && CU.step === 'email' ? '' : `<div class="st" style="margin-bottom:6px">เข้าสู่ระบบเพื่อเก็บความคืบหน้าไว้บนคลาวด์ และใช้ต่อบนเครื่องอื่นได้</div>`) + cloudFormHtml(); // หน้าเลือกวิธีมีคำอธิบายในตัวแล้ว
  else {
    const last = CS.last ? new Date(CS.last).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) : 'ยังไม่เคย';
    b = `<div class="mi" style="padding:0"><span class="mt" style="flex:1"><b>${esc(CS.email)}</b><div class="st">ซิงก์ล่าสุด: ${last}${navigator.onLine ? '' : ' · ออฟไลน์อยู่'}</div></span></div><div class="btns"><button${cloudBusy ? ' disabled' : ''} onclick="cloudNow()">${cloudBusy ? 'กำลังซิงก์…' : 'ซิงก์ตอนนี้'}</button><button class="g" onclick="cloudLogout()">ออกจากระบบ</button></div><button class="lk" style="color:var(--err)" onclick="cloudDelAsk()">ลบบัญชี</button>${typeof packAcctHtml === 'function' ? packAcctHtml() : ''}`;
  }
  return `<h2>บัญชีและซิงก์</h2><div class="card" id="cloud" style="min-height:0;text-align:left;padding:14px">${b}</div>`;
}
// หน้าเข้าสู่ระบบระหว่างตั้งค่าครั้งแรก (เครื่องใหม่ที่มีบัญชีอยู่แล้ว)
function cloudObHtml() {
  return `<h1>เข้าสู่ระบบ</h1><div class="st">ดึงความคืบหน้าและเพื่อนสัตว์เลี้ยงจากเครื่องเดิมมาใช้ต่อ</div><div class="card" style="min-height:0;text-align:left;padding:14px;margin-top:14px">${cloudIn() ? '<div class="st">กำลังดึงข้อมูล…</div>' : cloudFormHtml()}</div><button class="lk" onclick="cloudOb=false;CU.err='';render()">‹ กลับไปตั้งค่าใหม่</button>`;
}
const cloudObLink = () => !cloudOn() ? '' : cloudIn() ? `<div class="st" style="margin-top:14px">เริ่มใหม่ในบัญชี <b>${esc(CS.email)}</b></div>${keepBack() || '<button class="lk" onclick="cloudLogout()">ออกจากบัญชีนี้</button>'}` : keepBack() + `<button class="lk" onclick="cloudOb=true;render()">มีบัญชีอยู่แล้ว? เข้าสู่ระบบ</button>`;

// ---------- เริ่มทำงาน ----------
async function cloudStart() {
  if (readStr('kn_pulled', true)) { writeStr('kn_pulled', null, true); toast('ดึงความคืบหน้าล่าสุดจากคลาวด์แล้วค่ะ') }
  if (!cloudOn()) return;
  addEventListener('storage', e => { // เข้า ออก หรือต่ออายุจากอีกแท็บ: ทุกแท็บใช้สถานะเดียวกัน
    if (e.key === SWK) return void swapOld(); // อีกแท็บเปลี่ยนความคืบหน้าทั้งก้อน
    if (e.key !== CK && e.key !== null) return;
    const s = readJSON(CK, {}), was = cloudIn(); if (was && s.uid === CS.uid) return cloudAdopt(s);
    CS = s; delete CS.rev; delete CS.hash;
    if (was) CLOUD_HOOKS.forget.forEach(f => f()); else cloudVerified();
    if (tab === 'me' && !document.querySelector('.cov')) render();
  });
  if (!(await cloudOAuthBack())) cloudSync(true, { quiet: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') cloudSync(false, { keepalive: true, quiet: true });
    else cloudSync(true, { quiet: true });
  });
  addEventListener('online', () => cloudSync(true, { quiet: true }));
  setInterval(() => { if (document.visibilityState === 'visible') cloudSync(false, { quiet: true }) }, 120000);
}
