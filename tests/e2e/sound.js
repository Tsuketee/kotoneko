// e2e: เสียงของแอป (js/sound.js · หน้า "เพลงและเสียงอ่าน" ใน js/profile.js)
// คำตัดสินของเจ้าของ 2026-12-07: docs/SOUND.md (หน้าเทียบ https://claude.ai/artifact/3trGeRxzovNSdmoNy5q69L)
// เสียงอ่านใช้ speechSynthesis จำลอง (รายชื่อเสียงแบบ iPad: Kyoko แบบย่อ · O-ren คุณภาพสูง · Eddy เสียงเล่น) เพราะ Chromium ที่ทดสอบไม่มีเสียงญี่ปุ่น
const { assert, test, SEED, snap, newPage } = require('./harness');

const IPAD = [
  { name: 'Kyoko', lang: 'ja-JP', voiceURI: 'com.apple.voice.compact.ja-JP.Kyoko', localService: true },
  { name: 'O-ren', lang: 'ja-JP', voiceURI: 'com.apple.voice.enhanced.ja-JP.O-ren', localService: true },
  { name: 'Eddy', lang: 'ja-JP', voiceURI: 'com.apple.eloquence.ja-JP.Eddy', localService: true },
  { name: 'Samantha', lang: 'en-US', voiceURI: 'com.apple.voice.compact.en-US.Samantha', localService: true }];

async function open(b, base, { at = 'room', got = [], store = {}, voices = IPAD, late = false } = {}) {
  const p = await newPage(b);
  await p.addInitScript(([seed, at, got, store, voices, late]) => {
    if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify({ ...seed, place: { at, got } })); for (const k in store) localStorage.setItem(k, store[k]); }
    // speechSynthesis จำลอง: บันทึกทุกประโยคที่พูดใน window.__said · พูดนาน 0.5 วิ · late = รายชื่อเสียงมาหลังเรียก __giveVoices() (แบบ Safari)
    let list = late ? [] : voices; const ls = [];
    window.__said = []; window.__giveVoices = () => { list = voices; ls.forEach(f => f()) };
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t } };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => list, cancel() {}, addEventListener: (t, f) => { if (t === 'voiceschanged') ls.push(f) }, removeEventListener: (t, f) => { const i = ls.indexOf(f); if (i >= 0) ls.splice(i, 1) },
      speak(u) { window.__said.push({ text: u.text, rate: u.rate, lang: u.lang, voice: u.voice ? u.voice.name : null }); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 500) }, 10) } } });
  }, [SEED, at, got, store, voices, late]);
  await p.goto(base);
  return p;
}
const st = p => p.evaluate(() => sndState());
const until = (p, fn, arg) => p.waitForFunction(fn, arg, { timeout: 5000 });
const toSound = async p => { await p.locator('#nav button:has-text("โปรไฟล์")').click(); await p.getByRole('button', { name: /เพลงและเสียงอ่าน/ }).click(); await p.getByTestId('snd-bgm-on').waitFor() };

test('เสียง: ติดตั้งใหม่เพลงปิด · เปิดในหน้า "เพลงและเสียงอ่าน" แล้วเล่นเพลงของห้อง (เปียโน) · เปิดแอปใหม่จำค่า เริ่มเล่นเมื่อแตะครั้งแรก · ซ่อนแอปแล้วหยุด · ปิดแล้วหยุด', async (b, base) => {
  const p = await open(b, base);
  await p.locator('#nav button:has-text("หน้าแรก")').click();
  assert.deepStrictEqual(await st(p), { song: null, level: 0, ctx: 'none', talk: false }, 'ติดตั้งใหม่ยังไม่เล่นเพลง');
  await p.locator('#nav button:has-text("โปรไฟล์")').click();
  assert.match(await p.getByRole('button', { name: /เพลงและเสียงอ่าน/ }).innerText(), /เพลงปิด/);
  await toSound(p);
  assert.strictEqual(await p.getByTestId('snd-bgm-off').getAttribute('aria-pressed'), 'true');
  await p.getByTestId('snd-bgm-on').click();
  await until(p, () => sndState().song === 'piano' && sndState().ctx === 'running');
  assert.strictEqual(await p.getByTestId('snd-bgm-on').getAttribute('aria-pressed'), 'true');
  assert.strictEqual(await p.evaluate(() => localStorage.getItem('kn_bgm')), 'on');
  await snap(p, 'sound-page');
  await p.reload();
  assert.strictEqual((await st(p)).ctx, 'none', 'ก่อนแตะยังไม่สร้างเสียง (Safari ไม่ให้เล่นก่อนผู้ใช้แตะ)');
  await p.locator('#nav button:has-text("หน้าแรก")').click();
  await until(p, () => sndState().song === 'piano' && sndState().ctx === 'running');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')) });
  await until(p, () => sndState().ctx === 'suspended' && sndState().song === null);
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')) });
  await until(p, () => sndState().ctx === 'running' && sndState().song === 'piano');
  await toSound(p); await p.getByTestId('snd-bgm-off').click();
  await until(p, () => sndState().song === null);
  assert.strictEqual(await p.evaluate(() => localStorage.getItem('kn_bgm')), null);
  assert.deepStrictEqual(p.errors, []);
});

test('เสียง: เพลงเปลี่ยนตามสถานที่ (ห้อง เปียโน · ศาลเจ้า โคโตะ · สถานี ชิปจูน) · ทุกสถานที่มีเพลง · ย้ายที่แล้วเพลงเปลี่ยนตาม', async (b, base) => {
  const p = await open(b, base, { at: 'shrine', got: ['shrine', 'station'], store: { kn_bgm: 'on' } });
  assert.deepStrictEqual(await p.evaluate(() => PLACES.map(x => x.id).filter(id => !SND_PLACE[id] || !SND_SONG[SND_PLACE[id]])), [], 'ทุกสถานที่ต้องมีเพลง');
  await p.locator('#nav button:has-text("หน้าแรก")').click();
  await until(p, () => sndState().song === 'koto');
  await p.evaluate(() => { plSave({ ...plState(), at: 'station' }); render() });
  await until(p, () => sndState().song === 'chip');
  await p.evaluate(() => { plSave({ ...plState(), at: 'room' }); render() });
  await until(p, () => sndState().song === 'piano');
  assert.deepStrictEqual(p.errors, []);
});

test('เสียง: เพลงทั้ง 3 แบบมีเสียง ไม่แตก (เรนเดอร์ 8 วินาที ค่าสูงสุดไม่ถึงขีดตัด) · ไม่มีไฟล์เพลง', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(async () => { const out = {};
    for (const k of Object.keys(SND_SONG)) { const d = (await sndRender(k, 8, 22050)).getChannelData(0); let pk = 0, ss = 0, nan = 0;
      for (const v of d) { if (Number.isNaN(v)) nan++; pk = Math.max(pk, Math.abs(v)); ss += v * v }
      out[k] = { loud: Math.sqrt(ss / d.length) > .005, clip: pk >= .99, nan } }
    return out });
  assert.deepStrictEqual(r, { piano: { loud: true, clip: false, nan: 0 }, chip: { loud: true, clip: false, nan: 0 }, koto: { loud: true, clip: false, nan: 0 } });
  assert.deepStrictEqual(p.errors, []);
});

test('เสียง: หน้าเรียนเพลงเบาลง · ตอนอ่านออกเสียงเบาลงอีกแล้วกลับ · ระดับเพลงที่ตั้งจำไว้', async (b, base) => {
  const p = await open(b, base, { store: { kn_bgm: 'on' } });
  await p.locator('#nav button:has-text("หน้าแรก")').click();
  await until(p, () => sndState().song === 'piano');
  const home = (await st(p)).level;
  await p.locator('#nav button:has-text("เรียน")').click();
  const learn = (await st(p)).level;
  assert.ok(learn > 0 && learn < home * .5, `หน้าเรียนเบาลง (หน้าแรก ${home} หน้าเรียน ${learn})`);
  await p.evaluate(() => speak('ねこ'));
  await until(p, () => sndState().talk);
  const talk = (await st(p)).level;
  assert.ok(talk > 0 && talk < learn * .3, `ตอนพูดเบาลงอีก (${learn} → ${talk})`);
  await until(p, () => !sndState().talk);
  assert.strictEqual((await st(p)).level, learn);
  await toSound(p);
  await p.getByTestId('snd-vol').fill('0.8');
  assert.strictEqual(await p.evaluate(() => localStorage.getItem('kn_bgm_vol')), '0.8');
  assert.ok(Math.abs((await st(p)).level - .72) < .001, 'ระดับเพลงตามที่ตั้ง');
  assert.deepStrictEqual(p.errors, []);
});

test('เสียง: ชวนเปิดเพลงในหน้าแรกครั้งเดียว (เจ้าของเลือก 2026-12-08) · "เปิดเพลง" เล่นทันที · "ไม่เป็นไร" บอกที่เปิดทีหลัง · กดแล้วไม่ขึ้นอีก · เปิดเพลงไว้แล้วไม่ชวน · แค่เปิดหน้าแรกไม่เขียนค่า', async (b, base) => {
  const home = async p => { await p.locator('#nav button:has-text("หน้าแรก")').click(); await p.getByTestId('quest-open').waitFor() };
  const ask = p => p.getByTestId('bgm-ask');
  const p = await open(b, base); await home(p);
  assert.match(await ask(p).innerText(), /เปิดเพลงพื้นหลังไหม/);
  assert.strictEqual(await p.evaluate(() => localStorage.getItem('kn_bgm_ask')), null, 'แค่เห็นแถบยังไม่จำ');
  await snap(p, 'bgm-ask');
  await p.locator('#nav button:has-text("เรียน")').click();
  assert.strictEqual(await ask(p).count(), 0, 'ชวนเฉพาะหน้าแรก');
  await home(p); await p.getByTestId('bgm-ask-on').click();
  await until(p, () => sndState().song === 'piano' && sndState().ctx === 'running');
  assert.strictEqual(await p.evaluate(() => localStorage.getItem('kn_bgm')), 'on');
  assert.strictEqual(await ask(p).count(), 0);
  await p.reload(); await home(p);
  assert.strictEqual(await ask(p).count(), 0, 'กดเปิดแล้วไม่ชวนอีก');

  const q = await open(b, base); await home(q);
  await q.getByTestId('bgm-ask-off').click();
  assert.strictEqual(await ask(q).count(), 0);
  assert.match(await q.getByTestId('toast').last().innerText(), /โปรไฟล์ › เพลงและเสียงอ่าน/);
  assert.deepStrictEqual(await st(q), { song: null, level: 0, ctx: 'none', talk: false }, 'ไม่เป็นไร = ไม่เล่นเพลง');
  assert.strictEqual(await q.evaluate(() => localStorage.getItem('kn_bgm')), null);
  await toSound(q); await q.getByTestId('snd-bgm-on').click(); await q.getByTestId('snd-bgm-off').click();
  await q.reload(); await home(q);
  assert.strictEqual(await ask(q).count(), 0, 'กดไม่เป็นไรแล้ว ปิดเพลงทีหลังก็ไม่ชวนอีก');

  const r = await open(b, base, { store: { kn_bgm: 'on' } }); await home(r);
  assert.strictEqual(await ask(r).count(), 0, 'เปิดเพลงไว้แล้วไม่ชวน');
  assert.deepStrictEqual(p.errors, []); assert.deepStrictEqual(q.errors, []); assert.deepStrictEqual(r.errors, []);
});

test('เสียงอ่าน: เลือกเสียงคุณภาพสูงของเครื่องเอง (ไม่ใช่เสียงญี่ปุ่นตัวแรก) · ความเร็วเริ่มต้นปกติ 1.0 (เจ้าของเลือก 2026-12-08) · ค่า 0.9 ที่เคยเลือกเป็นปกติ → ปกติ 1.0 · เลือกความเร็วและเสียงเองแล้วจำหลังเปิดใหม่ · เสียงไม่ดีขึ้นวิธีดาวน์โหลด', async (b, base) => {
  const p = await open(b, base);
  await p.evaluate(() => speak('ねこ'));
  await until(p, () => window.__said.length === 1);
  assert.deepStrictEqual(await p.evaluate(() => window.__said[0]), { text: 'ねこ', rate: 1, lang: 'ja-JP', voice: 'O-ren' });
  await toSound(p);
  assert.deepStrictEqual(await p.locator('[data-testid^="snd-rate-"]').evaluateAll(es => es.map(e => [e.dataset.testid, e.innerText.trim(), e.getAttribute('aria-pressed')])),
    [['snd-rate-0.6', 'ช้ามาก', 'false'], ['snd-rate-0.75', 'ช้า', 'false'], ['snd-rate-1', 'ปกติ', 'true']], 'ตัวเลือกความเร็ว เริ่มที่ปกติ');
  const rows = await p.getByTestId('snd-voice').evaluateAll(es => es.map(e => [e.innerText.replace(/\s+/g, ' ').trim(), e.getAttribute('aria-pressed')]));
  assert.deepStrictEqual(rows, [['Kyoko แบบย่อ', 'false'], ['O-ren คุณภาพสูง', 'true'], ['Eddy เสียงเล่น', 'false']], 'แสดงเฉพาะเสียงญี่ปุ่น บอกคุณภาพ');
  assert.strictEqual(await p.getByTestId('snd-hint').count(), 0);
  await p.getByTestId('snd-rate-0.6').click();
  await p.getByTestId('snd-voice').filter({ hasText: 'Kyoko' }).click();
  await p.getByTestId('snd-test').click();
  await until(p, () => window.__said.at(-1).text === 'おはようございます');
  assert.deepStrictEqual(await p.evaluate(() => window.__said.at(-1)), { text: 'おはようございます', rate: .6, lang: 'ja-JP', voice: 'Kyoko' });
  await p.reload(); await p.evaluate(() => speak('いぬ'));
  await until(p, () => window.__said.length === 1);
  assert.deepStrictEqual(await p.evaluate(() => window.__said[0]), { text: 'いぬ', rate: .6, lang: 'ja-JP', voice: 'Kyoko' }, 'จำเสียงและความเร็วที่เลือก');
  await p.evaluate(() => localStorage.setItem('kn_tts_rate', '0.9')); await p.reload(); await p.evaluate(() => speak('うみ'));
  await until(p, () => window.__said.length === 1);
  assert.strictEqual(await p.evaluate(() => window.__said[0].rate), 1, 'ค่าปกติเดิม 0.9 ใช้ปกติใหม่ 1.0');
  const q = await open(b, base, { voices: IPAD.slice(0, 1) });
  await toSound(q);
  assert.match(await q.getByTestId('snd-hint').innerText(), /ดาวน์โหลดเสียงที่ชัดกว่า.*คุณภาพสูง/);
  await snap(q, 'sound-hint');
  assert.deepStrictEqual(p.errors, []); assert.deepStrictEqual(q.errors, []);
});

test('เสียงอ่าน: รายชื่อเสียงมาช้า (แบบ Safari) รอแล้วใช้เสียงที่ดีที่สุด ไม่ใช่เสียงเริ่มต้นของระบบ', async (b, base) => {
  const p = await open(b, base, { late: true });
  await p.evaluate(() => { speak('ねこ'); setTimeout(() => window.__giveVoices(), 150) });
  await until(p, () => window.__said.length === 1);
  assert.strictEqual(await p.evaluate(() => window.__said[0].voice), 'O-ren');
  assert.deepStrictEqual(p.errors, []);
});

// เสียงประกอบ (เจ้าของอนุมัติข้อเสนอ 2026-12-17): กระดาษพับ (แผนที่ สมุดเควส) · ตอกตั๋ว · ค่าแยกจากเพลง ยังไม่ตั้ง = ตามเพลงพื้นหลัง (ติดตั้งใหม่ไม่มีเสียง)
// นับเสียงที่สร้างจริงจากเครื่องเสียงของเบราว์เซอร์ (oscillator/buffer source) · เพลงพื้นหลังปิดตลอดข้อนี้ เสียงที่นับได้จึงมาจากเสียงประกอบเท่านั้น
test('เสียงประกอบ: ติดตั้งใหม่ไม่มี · เปิดแยกจากเพลงในหน้าเพลงและเสียงอ่าน · เปิดแผนที่ (ตอกตั๋ว + กระดาษกาง) ปิดแผนที่ (กระดาษพับ) สมุดเควสเปิด/ปิดมีเสียงกระดาษ · ปิดแล้วเงียบ · เพลงยังปิดอยู่', async (b, base) => {
  const p = await newPage(b);
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, pet: { ...s.pet, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1') }
    window.__n = 0; const P = BaseAudioContext.prototype; ['createOscillator', 'createBufferSource'].forEach(k => { const f = P[k]; P[k] = function () { window.__n++; return f.apply(this, arguments) } }) }, SEED);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
  const n = () => p.evaluate(() => window.__n), zero = () => p.evaluate(() => { window.__n = 0 });
  const map = async () => { await p.locator('.scgo').click(); const a = await n(); await p.waitForTimeout(900); await p.getByTestId('map-close').click(); await p.waitForTimeout(700); return [a, await n() - a] };
  const book = async () => { await p.getByTestId('quest-open').click(); await p.getByTestId('quest-dlg').waitFor(); const a = await n(); await p.waitForTimeout(1000); await p.getByTestId('quest-close').click(); await p.waitForTimeout(700); return [a, await n() - a] };
  const fresh = await map();
  await toSound(p); assert.strictEqual(await p.getByTestId('snd-sfx-off').getAttribute('aria-pressed'), 'true', 'ติดตั้งใหม่เสียงประกอบปิด (ตามเพลง)');
  await p.getByTestId('snd-sfx-on').click(); assert.strictEqual(await p.evaluate(() => localStorage.getItem('kn_sfx')), 'on');
  await p.locator('#nav button:has-text("หน้าแรก")').click(); await p.getByTestId('pet-canvas').waitFor(); await zero();
  const m = await map(), q = await book();
  const bgm = await p.evaluate(() => sndState().song);
  await toSound(p); await p.getByTestId('snd-sfx-off').click(); await p.locator('#nav button:has-text("หน้าแรก")').click(); await p.getByTestId('pet-canvas').waitFor(); await zero();
  const off = await map();
  assert.deepStrictEqual(fresh, [0, 0], 'ติดตั้งใหม่: เปิด/ปิดแผนที่ไม่มีเสียง');
  assert(m[0] > 0 && m[1] > 0 && q[0] > 0 && q[1] > 0, 'เปิดเสียงประกอบ: แผนที่เปิด/ปิด สมุดเปิด/ปิดมีเสียง ' + JSON.stringify([m, q]));
  assert.strictEqual(bgm, null, 'เพลงพื้นหลังยังปิดอยู่');
  assert.deepStrictEqual(off, [0, 0], 'ปิดเสียงประกอบแล้วเงียบ');
  assert.deepStrictEqual(p.errors, []);
});
