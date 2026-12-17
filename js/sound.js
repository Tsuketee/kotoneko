// เสียงของแอป: เพลงพื้นหลังสังเคราะห์สด (Web Audio · ไม่มีไฟล์เพลง) เปลี่ยนตามสถานที่ · เสียงอ่านภาษาญี่ปุ่น (Web Speech) · ค่าตั้งของหน้า "เสียง" (js/profile.js)
// docs/SOUND.md: เพลงตามสถานที่ · ติดตั้งใหม่ปิดเพลง · หน้าเรียนเพลงเบาลง · ตอนอ่านออกเสียงเพลงเบาลงอีก
// ค่าของเครื่องนี้ ไม่ใช่ความคืบหน้า จึงไม่ซิงก์: kn_bgm ('on' = เปิด) · kn_bgm_ask (ตอบแถบชวนเปิดเพลงแล้ว) · kn_bgm_vol (0–1) · kn_tts_rate · kn_tts_voice (voiceURI ที่ผู้ใช้เลือก ไม่มี = เลือกเสียงดีที่สุดเอง)
// test: e2e.js "เสียง:" · e2e.js "เสียงอ่าน:"
const SND_SONG = { // [ขั้น 16th ในห้อง, โน้ต MIDI, ยาวกี่ 16th] · 8 ห้องมีทำนอง แล้ว 8 ห้องพักทำนอง วนรอบละ 16 ห้อง
  piano: { n: 'เปียโนอุ่นๆ', bpm: 72, swing: .18,
    ch: [[53, 57, 60, 64], [53, 57, 60, 64], [50, 53, 57, 60], [50, 53, 57, 60], [46, 50, 53, 57], [46, 50, 53, 57], [48, 53, 55, 58], [48, 52, 55, 58]],
    lead: [[[0, 72, 4], [6, 69, 2], [8, 67, 4], [12, 65, 4]], [[2, 69, 2], [4, 72, 6], [12, 74, 4]], [[0, 77, 4], [4, 76, 2], [6, 74, 2], [8, 72, 8]], [[4, 69, 2], [6, 72, 2], [8, 74, 6]],
      [[0, 74, 4], [4, 72, 4], [8, 70, 2], [10, 69, 6]], [[4, 65, 2], [6, 67, 2], [8, 69, 8]], [[0, 67, 4], [4, 70, 4], [8, 72, 4], [12, 74, 4]], [[0, 72, 8], [10, 67, 2], [12, 64, 4]]] },
  chip: { n: 'ชิปจูนน่ารัก', bpm: 104, swing: 0,
    ch: [[48, 55, 60, 64], [48, 55, 60, 64], [45, 52, 57, 60], [45, 52, 57, 60], [41, 48, 53, 57], [41, 48, 53, 57], [43, 50, 55, 59], [43, 50, 55, 62]],
    lead: [[[0, 76, 2], [2, 79, 2], [4, 84, 4], [8, 81, 2], [10, 79, 2], [12, 76, 4]], [[0, 74, 2], [2, 76, 2], [4, 79, 6]], [[0, 81, 2], [2, 79, 2], [4, 76, 2], [6, 74, 2], [8, 72, 4], [12, 76, 4]], [[0, 74, 8], [8, 72, 2], [10, 74, 2], [12, 76, 4]],
      [[0, 77, 2], [2, 76, 2], [4, 74, 4], [8, 72, 2], [10, 74, 2], [12, 77, 4]], [[0, 81, 8], [8, 79, 4], [12, 77, 4]], [[0, 79, 2], [2, 81, 2], [4, 79, 2], [6, 77, 2], [8, 76, 4], [12, 74, 4]], [[0, 79, 8], [12, 74, 2], [14, 76, 2]]] },
  koto: { n: 'โคโตะกับลม', bpm: 64, swing: 0,
    ch: [[50, 57, 62, 64], [50, 57, 62, 64], [43, 50, 57, 59], [43, 50, 57, 59], [52, 59, 62, 67], [52, 59, 62, 67], [45, 52, 57, 64], [45, 52, 57, 64]],
    lead: [[[0, 69, 4], [4, 71, 2], [6, 69, 2], [8, 67, 8]], [[4, 64, 2], [6, 67, 2], [8, 62, 8]], [[0, 74, 4], [4, 71, 4], [8, 69, 4], [12, 71, 4]], [[0, 67, 12]],
      [[0, 76, 2], [2, 74, 2], [4, 71, 4], [8, 69, 2], [10, 67, 2], [12, 64, 4]], [[0, 62, 8], [10, 57, 2], [12, 62, 4]], [[0, 64, 4], [4, 67, 4], [8, 69, 4], [12, 74, 4]], [[0, 71, 8], [8, 69, 8]]] }
};
// เพลงของแต่ละสถานที่ (js/data/places.js) · สถานที่ใหม่ต้องเพิ่มที่นี่ (e2e.js "เสียง: เพลงเปลี่ยนตามสถานที่" ตรวจครบทุกที่)
const SND_PLACE = { tokyo: 'chip', room: 'piano', cafe: 'piano', classroom: 'piano', garden: 'koto', shrine: 'koto', onsen: 'koto', station: 'chip', konbini: 'chip', market: 'chip' };
const SND_RATES = [[.6, 'ช้ามาก'], [.75, 'ช้า'], [1, 'ปกติ']];
const SND_STUDY = .45, SND_DUCK = .25; // หน้าเรียน/ผิดบ่อย เพลงเหลือ 45% · ระหว่างอ่านออกเสียง เหลือ 25% ของระดับนั้น

const sndOn = () => readStr('kn_bgm') === 'on';
const sndVol = () => { const v = parseFloat(readStr('kn_bgm_vol')); return v >= 0 && v <= 1 ? v : .5 };
const sndRate = () => { const v = parseFloat(readStr('kn_tts_rate')); return SND_RATES.some(r => r[0] === v) ? v : 1 };
const sndMidi = m => 440 * 2 ** ((m - 69) / 12);

// ---------- เครื่องดนตรี (dst = ปลายทางของเพลงที่กำลังเล่น) ----------
function sndEnv(g, t, a, peak, d) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d) }
function sndEp(c, dst, t, m, len, v) { // เปียโนไฟฟ้า: FM ระฆังนุ่ม
  const o = c.createOscillator(), md = c.createOscillator(), mg = c.createGain(), g = c.createGain(), lp = c.createBiquadFilter(), f = sndMidi(m);
  o.frequency.value = f; md.frequency.value = f; mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + .6); lp.frequency.value = 2600;
  md.connect(mg); mg.connect(o.frequency); o.connect(lp); lp.connect(g); g.connect(dst);
  sndEnv(g, t, .006, v, len + 1.2); o.start(t); md.start(t); o.stop(t + len + 1.4); md.stop(t + len + 1.4);
}
function sndWave(c, dst, t, m, len, v, type, lpf) { // ชิปจูน: pulse 25% หรือ triangle
  const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
  if (type === 'pulse') { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) im[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * .25); o.setPeriodicWave(c.createPeriodicWave(re, im)) } else o.type = type;
  o.frequency.value = sndMidi(m); lp.frequency.value = lpf; o.connect(lp); lp.connect(g); g.connect(dst);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.setValueAtTime(v * .7, t + len * .5); g.gain.linearRampToValueAtTime(0, t + len * .95); o.start(t); o.stop(t + len);
}
function sndPluck(c, G, dst, t, m, v) { // โคโตะ: Karplus-Strong คำนวณครั้งเดียวต่อโน้ตแล้วเก็บไว้
  if (!G.ks[m]) {
    const sr = c.sampleRate, n = sr * 2.4 | 0, b = c.createBuffer(1, n, sr), d = b.getChannelData(0), p = Math.round(sr / sndMidi(m)), buf = new Float32Array(p);
    const r = seedRng(m * 97 + 3); for (let i = 0; i < p; i++) buf[i] = r() * 2 - 1;
    let j = 0; for (let i = 0; i < n; i++) { const a = buf[j]; d[i] = a; buf[j] = (a + buf[(j + 1) % p]) * .5 * .996; j = (j + 1) % p }
    G.ks[m] = b;
  }
  const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(); s.buffer = G.ks[m]; lp.frequency.value = 3200; s.connect(lp); lp.connect(g); g.connect(dst); g.gain.value = v; s.start(t);
}
function sndPad(c, dst, t, ms, len, v) {
  for (const m of ms) for (const dt of [-6, 6]) {
    const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = sndMidi(m); o.detune.value = dt; lp.frequency.value = 700;
    o.connect(lp); lp.connect(g); g.connect(dst); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .35); g.gain.linearRampToValueAtTime(0, t + len + .6); o.start(t); o.stop(t + len + .7);
  }
}
function sndBell(c, dst, t, m, v) { // กระดิ่งลม
  [[1, 1], [2.76, .45], [5.4, .22]].forEach(([r, a]) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = sndMidi(m) * r; o.connect(g); g.connect(dst); sndEnv(g, t, .003, v * a, 2.4 / r); o.start(t); o.stop(t + 2.6) });
}
function sndNoise(c, G, dst, t, v, f, d) { // ฉาบ/แปรงกลอง
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = G.noise; fl.type = f < 3000 ? 'bandpass' : 'highpass'; fl.frequency.value = f;
  s.connect(fl); fl.connect(g); g.connect(dst); sndEnv(g, t, .002, v, d); s.start(t, (t * 7.3) % .5); s.stop(t + d + .05);
}
function sndKick(c, dst, t, v) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + .18); o.connect(g); g.connect(dst); sndEnv(g, t, .004, v, .3); o.start(t); o.stop(t + .4) }
// หนึ่งห้อง (16 ขั้น) · b = ห้องที่ 0–15
function sndBar(c, G, dst, key, b, t0) {
  const S = SND_SONG[key], sp = 60 / S.bpm / 4, at = i => t0 + i * sp + (i % 2 ? S.swing * sp : 0), ch = S.ch[b % 8], lead = b < 8 ? S.lead[b] : null;
  if (key === 'piano') {
    ch.forEach((m, i) => sndEp(c, dst, at(0) + i * .025, m, sp * 7, .07)); sndEp(c, dst, at(10), ch[2] + 12, sp * 2, .045);
    sndEp(c, dst, at(0), ch[0] - 12, sp * 6, .11); sndEp(c, dst, at(10), ch[0] - 12, sp * 4, .07);
    if (lead) lead.forEach(([s, m, l]) => sndEp(c, dst, at(s), m, l * sp, .12)); else [0, 3, 6, 8, 11, 14].forEach((s, i) => sndEp(c, dst, at(s), ch[(i % 3) + 1] + 12, sp * 2, .05));
    for (let s = 0; s < 16; s += 2) sndNoise(c, G, dst, at(s), s % 4 ? .018 : .03, 8000, .04);
    sndKick(c, dst, at(0), .18); sndKick(c, dst, at(10), .1); sndNoise(c, G, dst, at(4), .03, 1800, .09); sndNoise(c, G, dst, at(12), .03, 1800, .09);
  } else if (key === 'chip') {
    for (let s = 0; s < 16; s += 2) sndWave(c, dst, at(s), (s % 4 ? ch[1] : ch[0]) - 12, sp * 1.8, .09, 'triangle', 3000);
    if (lead) lead.forEach(([s, m, l]) => sndWave(c, dst, at(s), m, l * sp * .92, .035, 'pulse', 4200)); else for (let s = 0; s < 16; s++) sndWave(c, dst, at(s), ch[1 + s % 3] + 12, sp * .8, .018, 'pulse', 3000);
    for (let s = 2; s < 16; s += 4) sndNoise(c, G, dst, at(s), .025, 9000, .03);
  } else {
    if (b % 2 === 0) sndPad(c, dst, at(0), ch, sp * 30, .012);
    sndPluck(c, G, dst, at(0), ch[0], .35); if (b % 2) sndPluck(c, G, dst, at(8), ch[1], .25);
    if (lead) lead.forEach(([s, m]) => sndPluck(c, G, dst, at(s), m, .3)); else if (b % 4 === 1) [[0, ch[2] + 12], [6, ch[3] + 12], [12, ch[1] + 12]].forEach(([s, m]) => sndPluck(c, G, dst, at(s), m, .16));
    if (b % 4 === 3) [[4, 93], [7, 98], [9, 95]].forEach(([s, m]) => sndBell(c, dst, at(s), m, .03));
  }
}
const sndBarLen = key => 60 / SND_SONG[key].bpm * 4;
// ห้องเสียง: reverb + compressor ร่วมกัน · c อาจเป็น OfflineAudioContext (sndRender ใช้ตรวจระดับเสียงใน test)
function sndGraph(c) {
  const out = c.createGain(), bus = c.createGain(), wet = c.createGain(), rv = c.createConvolver(), comp = c.createDynamicsCompressor(), n = c.sampleRate * 2.2 | 0, ir = c.createBuffer(2, n, c.sampleRate);
  const r = seedRng(7); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (r() * 2 - 1) * (1 - i / n) ** 3 }
  rv.buffer = ir; wet.gain.value = .22; comp.threshold.value = -18; comp.ratio.value = 3;
  bus.connect(comp); bus.connect(wet); wet.connect(rv); rv.connect(comp); comp.connect(out);
  const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0); const z = seedRng(11); for (let i = 0; i < nd.length; i++) nd[i] = z() * 2 - 1;
  return { out, bus, noise, ks: {} };
}
function sndRender(key, sec, sr) {
  const c = new OfflineAudioContext(2, sr * sec | 0, sr), G = sndGraph(c); G.out.gain.value = .45; G.out.connect(c.destination);
  for (let t = .05, i = 0; t < sec; t += sndBarLen(key), i++) sndBar(c, G, G.bus, key, i % 16, t);
  return c.startRendering();
}

// ---------- ตัวเล่น ----------
const SND = { c: null, G: null, master: null, song: null, dst: null, next: 0, bar: 0, timer: null, talk: false, gesture: false };
const sndWant = () => { if (!sndOn() || document.hidden || !(M.pet && M.pet.name)) return null; const at = typeof plState === 'function' ? plState().at : 'room'; return SND_PLACE[at] || 'piano' };
const sndLevel = () => sndVol() * .9 * (tab === 'learn' || tab === 'mis' ? SND_STUDY : 1) * (SND.talk ? SND_DUCK : 1);
function sndRamp(sec) { const { c, master } = SND; if (!c) return; const t = c.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(SND.song ? sndLevel() : 0, t + sec) }
function sndStart() { // เรียกตอนผู้ใช้แตะครั้งแรก · test e2e.js "เสียง: ติดตั้งใหม่เพลงปิด"
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { toast('เครื่องนี้เล่นเพลงพื้นหลังไม่ได้ค่ะ'); return false }
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient' } catch (e) { console.warn('ตั้งประเภทเสียงของ Safari ไม่ได้', e) } // ambient = เคารพปุ่มปิดเสียงของเครื่อง และเล่นพร้อมเพลงแอปอื่นได้
  SND.c = new AC(); SND.G = sndGraph(SND.c); SND.master = SND.c.createGain(); SND.master.gain.value = 0; SND.G.out.connect(SND.master); SND.master.connect(SND.c.destination);
  SND.timer = setInterval(sndTick, 120); return true;
}
function sndTick() { const { c } = SND; if (!c || !SND.song || c.state !== 'running') return; while (SND.next < c.currentTime + .6) { sndBar(c, SND.G, SND.dst, SND.song, SND.bar % 16, SND.next); SND.next += sndBarLen(SND.song); SND.bar++ } }
// เรียกทุกครั้งที่หน้าเปลี่ยน (render) · เปลี่ยนสถานที่ = ค่อยๆ เปลี่ยนเพลง · ปิด/ซ่อนแอป = หยุด
function sndSync() {
  const want = sndWant();
  if (want && !SND.c) { if (!SND.gesture) return; if (!sndStart()) return }
  if (!SND.c) return;
  if (!want) { if (SND.song) { SND.song = null; sndRamp(.6) } if (document.hidden && SND.c.state === 'running') SND.c.suspend().catch(e => console.warn('หยุดเพลงไม่ได้', e)); return }
  if (SND.c.state !== 'running') SND.c.resume().catch(e => console.warn('เล่นเพลงต่อไม่ได้', e));
  if (want !== SND.song) {
    const t = SND.c.currentTime, old = SND.dst, g = SND.c.createGain(); g.connect(SND.G.bus);
    if (old) { old.gain.setValueAtTime(old.gain.value, t); old.gain.linearRampToValueAtTime(0, t + .8); setTimeout(() => old.disconnect(), 4000) }
    g.gain.setValueAtTime(0, t + (old ? .6 : 0)); g.gain.linearRampToValueAtTime(1, t + (old ? 1.8 : .1));
    Object.assign(SND, { song: want, dst: g, bar: 0, next: t + (old ? .6 : .05) }); sndTick();
  }
  sndRamp(1.2);
}
function sndFirstTouch() { if (SND.gesture) return; SND.gesture = true; sndSync() }
['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, sndFirstTouch, { capture: true }));
document.addEventListener('visibilitychange', sndSync);
function sndDuck(on) { SND.talk = on; sndRamp(on ? .25 : .9) }
// ค่าตั้งจากหน้า "เสียง" (js/profile.js)
function sndSet(on) { writeStr('kn_bgm', on ? 'on' : null); SND.gesture = true; sndSync(); render() }
// ชวนเปิดเพลงในหน้าแรกครั้งเดียว (เจ้าของเลือก 2026-12-08) · กดปุ่มใดก็จำใน kn_bgm_ask ของเครื่องนี้ · e2e.js "เสียง: ชวนเปิดเพลง"
const sndAskHtml = () => sndOn() || readStr('kn_bgm_ask') ? '' : `<div class="bgmask" data-testid="bgm-ask"><span class="bgmi">${icx('vol', 22)}</span><span class="bgmt"><b>เปิดเพลงพื้นหลังไหม</b><small>เพลงเปลี่ยนตามที่ที่${esc(M.pet.name)}อยู่ · ตอนเรียนเพลงเบาลง</small></span><button class="bgmno" data-testid="bgm-ask-off" onclick="sndAsk(false)">ไม่เป็นไร</button><button class="bgmyes" data-testid="bgm-ask-on" onclick="sndAsk(true)">เปิดเพลง</button></div>`;
function sndAsk(on) { writeStr('kn_bgm_ask', '1'); if (on) return sndSet(true); render(); toast('เปิดเพลงทีหลังได้ที่ โปรไฟล์ › เพลงและเสียงอ่าน') }
function sndSetVol(v) { writeStr('kn_bgm_vol', String(v)); sndRamp(.2) }
function sndSetRate(v) { writeStr('kn_tts_rate', String(v)); render(); speak('ねこ') }
function sndSetVoice(id) { writeStr('kn_tts_voice', id); render(); speak('ねこ') }
// ---------- เสียงประกอบ (เจ้าของอนุมัติ 2026-12-17) ----------
// กระดาษพับ/กาง (แผนที่ สมุดเควส) · ตอกตั๋ว · ตั๋วรับ · สังเคราะห์สดเหมือนเพลง ไม่มีไฟล์เสียง · ต่อตรงลำโพง ไม่ผ่านระดับเพลง (เพลงปิดก็ดังได้)
// kn_sfx ('on'/'off') · ยังไม่ตั้ง = ตามเพลงพื้นหลัง (ติดตั้งใหม่ไม่มีเสียง ตามคำตัดสิน 2026-12-07) · test e2e.js "เสียงประกอบ"
const sfxOn = () => { const v = readStr('kn_sfx'); return v ? v === 'on' : sndOn() };
const SFX_R = seedRng(23);
function sfxHiss(c, dst, t, dur, f, v) { const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); s.buffer = SND.G.noise; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.3;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(bp); bp.connect(g); g.connect(dst); s.start(t, SFX_R() * .6, dur + .03) }
function sfxRustle(c, dst, t, v) { for (let i = 0; i < 5; i++) sfxHiss(c, dst, t + i * .02 + SFX_R() * .012, .05 + SFX_R() * .05, 1800 + SFX_R() * 3000, v * (1 - i * .14)) }
function sfxThunk(c, dst, t, v, f0 = 190) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * .38, t + .09);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .13); o.connect(g); g.connect(dst); o.start(t); o.stop(t + .15); sfxHiss(c, dst, t, .03, 3200, v * .45) }
// open = ตอกตั๋ว แล้วกางฝาขวา (0.16 วิ) ฝาล่าง (0.40 วิ) · close = พับฝาล่าง ฝาขวา แล้วตั๋วรับ (0.44 วิ) · book/bookShut = ปกสมุดพลิก
const SFX = { open: (c, d, t) => { sfxHiss(c, d, t, .025, 6000, .5); sfxThunk(c, d, t + .01, .35, 240); sfxRustle(c, d, t + .16, .32); sfxRustle(c, d, t + .4, .28) },
  close: (c, d, t) => { sfxRustle(c, d, t, .28); sfxRustle(c, d, t + .13, .3); sfxThunk(c, d, t + .44, .3, 170) },
  book: (c, d, t) => { sfxRustle(c, d, t + .05, .3); sfxThunk(c, d, t + .5, .18, 150) }, bookShut: (c, d, t) => { sfxRustle(c, d, t, .26); sfxThunk(c, d, t + .26, .28, 140) } };
function sfx(k) { if (!sfxOn() || !SFX[k]) return; if (!SND.c) { SND.gesture = true; if (!sndStart()) return } const c = SND.c; if (c.state !== 'running') c.resume().catch(e => console.warn('เปิดเสียงประกอบไม่ได้', e));
  const g = c.createGain(); g.gain.value = .7; g.connect(c.destination); SFX[k](c, g, c.currentTime + .01); setTimeout(() => g.disconnect(), 1500) }
function sfxSet(on) { writeStr('kn_sfx', on ? 'on' : 'off'); render(); if (on) sfx('open') }
// ตัวช่วย test
const sndState = () => ({ song: SND.song, level: SND.song ? +sndLevel().toFixed(3) : 0, ctx: SND.c ? SND.c.state : 'none', talk: SND.talk });

// ---------- เสียงอ่าน ----------
// คุณภาพจาก voiceURI และชื่อ (Safari: com.apple.voice.premium/enhanced/compact.ja-JP.<ชื่อ> · เสียงตลก Eloquence) · เสียงญี่ปุ่นตัวแรกบน iPad มักเป็นแบบย่อ ฟังยาก
function sndQ(v) {
  const s = (v.voiceURI || '') + ' ' + v.name;
  if (/premium|プレミアム|พรีเมียม/i.test(s)) return [4, 'พรีเมียม'];
  if (/enhanced|拡張|高品質|คุณภาพสูง/i.test(s)) return [3, 'คุณภาพสูง'];
  if (/eloquence|\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i.test(s)) return [-1, 'เสียงเล่น'];
  if (/compact|コンパクト/i.test(s)) return [0, 'แบบย่อ'];
  return [v.localService ? 2 : 1, ''];
}
function sndVoices() { try { return speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang)) } catch { return [] } }
const sndBest = vs => vs.slice().sort((a, b) => sndQ(b)[0] - sndQ(a)[0])[0] || null;
function sndVoice() { const vs = sndVoices(), id = readStr('kn_tts_voice'); return vs.find(v => v.voiceURI === id) || sndBest(vs) }
// ครั้งแรกรอรายชื่อเสียง (voiceschanged) ไม่เกิน 0.6 วิ · test e2e.js "เสียงอ่าน: รายชื่อเสียงมาช้า"
function sndVoicesReady() {
  if (sndVoices().length) return Promise.resolve();
  return new Promise(r => { const done = () => { speechSynthesis.removeEventListener('voiceschanged', done); clearTimeout(tm); r() }, tm = setTimeout(done, 600); speechSynthesis.addEventListener('voiceschanged', done) });
}
if ('speechSynthesis' in window && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => { if (tab === 'me' && meView === 'sound') render() });
function speak(t) {
  if (!t) return; if (!('speechSynthesis' in window)) return toast('เครื่องนี้ยังไม่รองรับเสียงอ่าน');
  const fail = e => { console.warn('เล่นเสียงอ่านไม่ได้', e); sndDuck(false); toast('เล่นเสียงไม่ได้ค่ะ') };
  try { speechSynthesis.cancel() } catch (e) { return fail(e) }
  sndVoicesReady().then(() => {
    try { const u = new SpeechSynthesisUtterance(t), v = sndVoice(); u.lang = 'ja-JP'; u.rate = sndRate(); if (v) u.voice = v;
      u.onstart = () => sndDuck(true); u.onend = u.onerror = () => sndDuck(false); speechSynthesis.speak(u) } catch (e) { fail(e) }
  });
}
