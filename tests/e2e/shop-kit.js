// ตัวช่วยของชุด e2e ร้านค้า (shop.js shop-room.js): เปิดแอปด้วยข้อมูลตั้งต้น อ่านสมุดโคบัง · ไม่มีข้อทดสอบในไฟล์นี้
const { SEED } = require('./harness');
// เปิดแอปด้วยข้อมูลตั้งต้น · streak = จำนวนวันติดกันที่ถึงเป้าจนถึงวันนี้ · missions = ทำภารกิจวันนี้ครบแล้วแต่ยังไม่กดรับ
async function open(b, base, { pet = {}, meta = {}, store = {}, streak = 0, missions = false, clock, reduce, viewport } = {}) {
  const ctx = await b.newContext({ viewport: viewport || { width: 820, height: 1180 }, serviceWorkers: 'block', reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()); });
  if (clock) await p.clock.install({ time: clock });
  await p.addInitScript(([seed, pet, meta, store, streak, missions]) => {
    if (localStorage.getItem('kn_meta')) return;
    const ds = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    const m = { ...seed, ...meta, pet: { ...seed.pet, ...pet }, days: {} };
    for (let i = 0; i < streak; i++) { const d = new Date(); d.setDate(d.getDate() - i); m.days[ds(d)] = m.goal; }
    if (missions) m.pet.d = { date: ds(new Date()), rev: 99, neu: 99, dlg: 1, done: { rev: 1, neu: 1, dlg: 1 }, cl: {}, r: [] };
    localStorage.setItem('kn_meta', JSON.stringify(m));
    for (const k in store) localStorage.setItem(k, JSON.stringify(store[k]));
  }, [SEED, pet, meta, store, streak, missions]);
  await p.goto(base);
  return p;
}
const kmeta = p => p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')));
const koban = async p => +(await p.getByTestId('shop-koban').innerText()).replace(/\D/g, '');
const shop = p => p.getByTestId('nav-shop').click();
const mastered = n => Object.fromEntries([...'一二三四五六七八九十百千万円日月火水木金土曜本人今年上下中大小山川田口目耳手足父母子女男先生学校'].slice(0, n).map(k => [k, { b: 4, d: '2026-01-01' }]));
const rich = n => ({ kbl: [['test:seed', n, 1, 'ทดสอบ']] });
const T0 = new Date('2026-11-24T10:00:00').getTime();
const cat = (p, c) => p.getByTestId('shop-tab-' + c).click();
const add = async (p, c, id) => { await cat(p, c); await p.getByTestId((id.includes(':') ? 'shop-item-' : 'food-item-') + id).click(); await p.getByTestId('shop-add').click(); };
const pay = async (p, ship = 'std') => { await p.getByTestId('ns-cart-open').click(); await p.getByTestId('ns-ship-' + ship).click(); await p.getByTestId('ns-pay').click(); await p.getByTestId('ns-track').waitFor(); };
// รอให้กล่องถึง: เดินนาฬิกาแล้วกลับหน้าแรก กดเปิดกล่อง รับของ
const arrive = async (p, ms) => { await p.clock.fastForward(ms); await p.getByTestId('nav-home').click(); await p.getByTestId('parcel-open').click(); await p.getByTestId('parcel-dialog').waitFor(); };
module.exports = { open, kmeta, koban, shop, mastered, rich, T0, cat, add, pay, arrive };
