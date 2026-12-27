// ทดสอบ Edge Function ชำระเงิน (supabase/functions/*) ด้วย Node โดยจำลอง Stripe และ Supabase (ไม่ต่อเน็ตจริง ไม่ใช้คีย์จริง)
// รัน: node tests/payment.mjs  (Node 22.18+ อ่านไฟล์ .ts ได้เอง)
import assert from 'node:assert';
import { createHmac } from 'node:crypto';
import * as CO from '../supabase/functions/checkout/index.ts';
import * as WH from '../supabase/functions/stripe-webhook/index.ts';

const tests = [];
const test = (n, f) => tests.push([n, f]);
const U1 = '11111111-2222-4333-8444-555555555555';
const ENV = { STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_PRICE_N4: 'price_n4', STRIPE_WEBHOOK_SECRET: 'whsec_test', APP_URL: 'https://app.test/kotoneko/',
  SUPABASE_URL: 'https://sb.test', SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: 'eyJservice' };

// ฐานข้อมูล + Stripe จำลอง: บันทึกทุกคำขอไว้ตรวจ
const END = ['refunded', 'disputed'];   // สถานะปลายทาง (trigger purchases_forward ใน schema.sql)
function fake() {
  const s = { ent: [], pay: [], get purchases() { return Object.fromEntries(this.pay.map(p => [p.session_id, p])) }, rr: [], calls: [], sessions: [], users: { 'Bearer good': { id: U1, email: 'a@b.co' } } };
  const res = (status, body) => new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  s.fetch = async (url, o = {}) => {
    const u = new URL(url), m = o.method || 'GET', h = o.headers || {};
    s.calls.push(m + ' ' + u.host + u.pathname);
    if (u.host === 'api.stripe.com') {
      assert.strictEqual(h.Authorization, 'Bearer sk_test_x');
      if (u.pathname === '/v1/prices/price_n4') return res(200, { id: 'price_n4', unit_amount: 39000, currency: 'thb' });
      if (u.pathname === '/v1/checkout/sessions' && m === 'POST') { const p = new URLSearchParams(o.body); s.sessions.push(p); return res(200, { id: 'cs_1', url: 'https://checkout.stripe.com/c/pay/cs_1' }) }
      return res(404, { error: { message: 'no' } });
    }
    assert.strictEqual(u.host, 'sb.test');
    if (u.pathname === '/auth/v1/user') { const user = s.users[h.Authorization]; return user ? res(200, user) : res(401, { msg: 'invalid JWT' }) }
    // REST ด้วย service role เท่านั้น · ตัวกรองและ Prefer ทำงานตามแบบ PostgREST (eq. neq. in.(…) · ignore/merge-duplicates) · FK ไป auth.users ตาม schema.sql
    assert.strictEqual(h.apikey, 'eyJservice'); assert.strictEqual(h.Authorization, 'Bearer eyJservice');
    const table = u.pathname.replace('/rest/v1/', ''), body = o.body ? JSON.parse(o.body) : null, prefer = h.Prefer || '';
    const hit = r => [...u.searchParams].every(([k, v]) => {
      if (k === 'select' || k === 'limit') return true;
      const [, op, x] = /^(eq|neq|in)\.(.*)$/.exec(v), val = String(r[k]);
      return op === 'eq' ? val === x : op === 'neq' ? val !== x : x.slice(1, -1).split(',').includes(val);
    });
    if (s.dbDown) return res(503, { message: 'down' });
    if (table === 'refund_requests' && s.noRefundTable) return res(404, { code: '42P01', message: 'relation does not exist' });
    if (table === 'refund_requests' && s.rrDown) return res(503, { message: 'down' });
    const KEY = { entitlements: r => r.user_id + '|' + r.level, purchases: r => r.session_id }, rows = { entitlements: s.ent, purchases: s.pay, refund_requests: s.rr }[table];
    if (rows && m === 'GET') return res(200, rows.filter(hit));
    if (rows && m === 'POST' && KEY[table]) {
      if (s.noUser && body.user_id) return res(409, { code: '23503', message: 'violates foreign key constraint' });
      const was = rows.find(r => KEY[table](r) === KEY[table](body));
      if (!was) { rows.push(body); return res(201) }
      if (prefer.includes('ignore-duplicates')) return res(201);
      if (prefer.includes('merge-duplicates')) { if (table === 'purchases' && END.includes(was.status) && body.status !== was.status) return res(400, { code: '23514', message: 'purchases_forward' }); Object.assign(was, body); return res(201) }
      return res(409, { code: '23505', message: 'duplicate key' });
    }
    if (rows && m === 'PATCH') {
      if (table === 'purchases' && rows.some(r => hit(r) && END.includes(r.status) && (body.status || r.status) !== r.status)) return res(400, { code: '23514', message: 'purchases_forward' }); // trigger ใน schema.sql
      rows.filter(hit).forEach(r => Object.assign(r, body)); return res(204);
    }
    if (rows && m === 'DELETE') { const keep = rows.filter(r => !hit(r)); rows.splice(0, rows.length, ...keep); return res(204) }
    return res(404, { message: 'not mocked ' + m + ' ' + u.pathname });
  };
  return s;
}
const post = (h, body, headers = {}) => h(new Request('https://fn.test/', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) }));

// ---------- checkout ----------
test('checkout: ราคามาจาก Stripe (ไม่อยู่ในโค้ด) และไม่ต้องเข้าสู่ระบบ', async () => {
  const s = fake(), h = CO.makeHandler(ENV, s.fetch);
  const r = await post(h, { action: 'price', level: 'n4' });
  assert.strictEqual(r.status, 200); assert.deepStrictEqual(await r.json(), { level: 'n4', amount: 39000, currency: 'thb' });
  assert.strictEqual(r.headers.get('access-control-allow-origin'), 'https://app.test');
  await post(h, { action: 'price', level: 'n4' });
  assert.strictEqual(s.calls.filter(c => c.includes('prices')).length, 1, 'ควรจำราคาไว้ ไม่ถาม Stripe ทุกครั้ง');
});

test('checkout: ระดับที่ยังไม่ตั้งราคา หรือยังไม่ใส่คีย์ → 404 (ยังไม่เปิดขาย) · ระดับแปลกๆ → 400', async () => {
  const s = fake();
  assert.strictEqual((await post(CO.makeHandler(ENV, s.fetch), { action: 'price', level: 'n3' })).status, 404);
  assert.strictEqual((await post(CO.makeHandler({ ...ENV, STRIPE_SECRET_KEY: '' }, s.fetch), { action: 'price', level: 'n4' })).status, 404);
  assert.strictEqual((await post(CO.makeHandler(ENV, s.fetch), { action: 'price', level: 'n4;drop' })).status, 400);
  assert.strictEqual((await CO.makeHandler(ENV, s.fetch)(new Request('https://fn.test/', { method: 'OPTIONS' }))).status, 204);
  assert.deepStrictEqual(s.calls, []);
});

test('checkout: สร้างหน้าชำระเงินผูกกับ user id จาก token จริง ไม่เชื่อค่าที่แอปส่งมา', async () => {
  const s = fake(), h = CO.makeHandler(ENV, s.fetch);
  const r = await post(h, { action: 'checkout', level: 'n4', user_id: 'someone-else' }, { Authorization: 'Bearer good' });
  assert.strictEqual(r.status, 200); assert.deepStrictEqual(await r.json(), { url: 'https://checkout.stripe.com/c/pay/cs_1' });
  const p = s.sessions[0];
  assert.strictEqual(p.get('mode'), 'payment');
  assert.strictEqual(p.get('line_items[0][price]'), 'price_n4'); assert.strictEqual(p.get('line_items[0][quantity]'), '1');
  assert.strictEqual(p.get('client_reference_id'), U1); assert.strictEqual(p.get('metadata[user_id]'), U1); assert.strictEqual(p.get('metadata[level]'), 'n4');
  assert.strictEqual(p.get('payment_intent_data[metadata][user_id]'), U1);
  assert.strictEqual(p.get('customer_email'), 'a@b.co');
  assert.strictEqual(p.get('success_url'), 'https://app.test/kotoneko/?paid=n4'); assert.strictEqual(p.get('cancel_url'), 'https://app.test/kotoneko/?buy=cancel');
});

test('checkout: ไม่ได้เข้าสู่ระบบ / token ปลอม → 401 · มีสิทธิ์แล้ว → 409 ไม่สร้างหน้าชำระเงินซ้ำ', async () => {
  const s = fake(), h = CO.makeHandler(ENV, s.fetch);
  assert.strictEqual((await post(h, { action: 'checkout', level: 'n4' })).status, 401);
  assert.strictEqual((await post(h, { action: 'checkout', level: 'n4' }, { Authorization: 'Bearer fake' })).status, 401);
  s.ent.push({ user_id: U1, level: 'n4', source: 'manual' });
  assert.strictEqual((await post(h, { action: 'checkout', level: 'n4' }, { Authorization: 'Bearer good' })).status, 409);
  assert.strictEqual(s.sessions.length, 0);
});

// ---------- webhook ----------
const sign = (body, t = Math.floor(Date.now() / 1000), secret = 'whsec_test') => `t=${t},v1=${createHmac('sha256', secret).update(t + '.' + body).digest('hex')}`;
const hook = (h, ev, sig) => { const body = JSON.stringify(ev); return h(new Request('https://fn.test/', { method: 'POST', headers: { 'Stripe-Signature': sig === undefined ? sign(body) : sig }, body })) };
const session = (x = {}) => ({ id: 'cs_1', object: 'checkout.session', mode: 'payment', payment_status: 'paid', client_reference_id: U1, metadata: { user_id: U1, level: 'n4' }, payment_intent: 'pi_1', amount_total: 39000, currency: 'thb', livemode: false, ...x });
const ev = (type, object) => ({ id: 'evt_1', type, data: { object } });

test('webhook: ลายเซ็นผิด / ไม่มี / หมดอายุ / คนละ secret → 400 และไม่แตะฐานข้อมูล', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch), e = ev('checkout.session.completed', session()), body = JSON.stringify(e);
  assert.strictEqual((await hook(h, e, null)).status, 400);
  assert.strictEqual((await hook(h, e, 't=1,v1=abc')).status, 400);
  assert.strictEqual((await hook(h, e, sign(body, Math.floor(Date.now() / 1000) - 600))).status, 400);
  assert.strictEqual((await hook(h, e, sign(body, undefined, 'whsec_other'))).status, 400);
  assert.strictEqual((await hook(h, e, sign(body.replace('n4', 'n3')))).status, 400, 'ลายเซ็นของเนื้อหาอื่น → ไม่ผ่าน');
  assert.deepStrictEqual(s.calls, []);
  const s2 = fake(), h2 = WH.makeHandler(ENV, s2.fetch);
  assert.strictEqual((await h2(new Request('https://fn.test/', { method: 'POST', headers: { 'Stripe-Signature': sign(body) }, body: body.replace('n4', 'n3') }))).status, 400, 'แก้เนื้อหาหลังเซ็น → ไม่ผ่าน');
  assert.deepStrictEqual(s2.calls, []);
  assert.strictEqual(await WH.verify(body, sign(body), ''), false, 'ไม่มี secret ต้องไม่ผ่าน');
});

test('webhook: จ่ายสำเร็จ → ให้สิทธิ์ (source stripe) + บันทึกการซื้อ · ส่งซ้ำได้ไม่เกิดแถวซ้ำ', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch), e = ev('checkout.session.completed', session());
  for (let i = 0; i < 2; i++) { const r = await hook(h, e); assert.strictEqual(r.status, 200); assert.strictEqual((await r.json()).r, 'granted') }
  assert.deepStrictEqual(s.ent, [{ user_id: U1, level: 'n4', source: 'stripe' }]);
  assert.deepStrictEqual(s.purchases.cs_1, { session_id: 'cs_1', user_id: U1, level: 'n4', status: 'paid', payment_intent: 'pi_1', amount: 39000, currency: 'thb', livemode: false });
});

test('webhook: จ่ายแบบยืนยันทีหลัง → รอก่อน แล้วให้สิทธิ์เมื่อสำเร็จ / ไม่ให้เมื่อไม่สำเร็จ', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch);
  assert.strictEqual((await (await hook(h, ev('checkout.session.completed', session({ payment_status: 'unpaid' })))).json()).r, 'pending');
  assert.deepStrictEqual(s.ent, []); assert.strictEqual(s.purchases.cs_1.status, 'pending');
  assert.strictEqual((await (await hook(h, ev('checkout.session.async_payment_succeeded', session()))).json()).r, 'granted');
  assert.strictEqual(s.ent.length, 1); assert.strictEqual(s.purchases.cs_1.status, 'paid');
  const s2 = fake(), h2 = WH.makeHandler(ENV, s2.fetch);
  await hook(h2, ev('checkout.session.completed', session({ payment_status: 'unpaid' })));
  assert.strictEqual((await (await hook(h2, ev('checkout.session.async_payment_failed', session({ payment_status: 'unpaid' })))).json()).r, 'failed');
  assert.deepStrictEqual(s2.ent, []); assert.strictEqual(s2.purchases.cs_1.status, 'failed');
});

test('webhook: session ที่ไม่ได้มาจากแอป (ไม่มี user/ระดับ หรือค่าแปลก) → ข้าม ไม่ให้สิทธิ์ใคร', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch);
  for (const x of [{ client_reference_id: null, metadata: {} }, { client_reference_id: 'abc', metadata: { level: 'n4' } }, { metadata: { level: 'n9' } }, { metadata: { level: "n4'" } }]) {
    const r = await hook(h, ev('checkout.session.completed', session(x)));
    assert.strictEqual(r.status, 200); assert.strictEqual((await r.json()).r, 'ignored');
  }
  assert.strictEqual((await (await hook(h, ev('customer.created', {}))).json()).r, 'ignored');
  assert.deepStrictEqual(s.ent, []); assert.deepStrictEqual(s.purchases, {});
});

test('webhook: คืนเงินเต็มจำนวน → ถอนสิทธิ์เฉพาะที่มาจาก Stripe · คืนบางส่วน → ไม่ถอน', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch);
  await hook(h, ev('checkout.session.completed', session()));
  assert.strictEqual((await (await hook(h, ev('charge.refunded', { id: 'ch_1', payment_intent: 'pi_1', refunded: false, amount_refunded: 100 }))).json()).r, 'partial');
  assert.strictEqual(s.ent.length, 1);
  assert.strictEqual((await (await hook(h, ev('charge.refunded', { id: 'ch_1', payment_intent: 'pi_1', refunded: true }))).json()).r, 'revoked');
  assert.deepStrictEqual(s.ent, []); assert.strictEqual(s.purchases.cs_1.status, 'refunded');
  // สิทธิ์ที่ผู้ดูแลให้เอง (manual) ไม่ถูกถอนโดยการคืนเงิน
  s.ent.push({ user_id: U1, level: 'n4', source: 'manual' });
  await hook(h, ev('charge.refunded', { id: 'ch_1', payment_intent: 'pi_1', refunded: true }));
  assert.strictEqual(s.ent.length, 1);
  assert.strictEqual((await (await hook(h, ev('charge.refunded', { id: 'ch_2', payment_intent: 'pi_x', refunded: true }))).json()).r, 'unknown');
});

test('webhook: คืนเงินแล้ว → คำขอคืนเงินจากแอปเปลี่ยนเป็น refunded · ไม่มีตาราง (ยังไม่รัน schema ใหม่) ก็ยังถอนสิทธิ์ได้', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch);
  await hook(h, ev('checkout.session.completed', session()));
  s.rr.push({ user_id: U1, level: 'n4', status: 'pending', reason: 'content' }, { user_id: U1, level: 'n3', status: 'pending', reason: 'price' });
  assert.strictEqual((await (await hook(h, ev('charge.refunded', { id: 'ch_1', payment_intent: 'pi_1', refunded: true }))).json()).r, 'revoked');
  assert.deepStrictEqual(s.rr.map(r => r.status), ['refunded', 'pending'], 'เปลี่ยนเฉพาะระดับที่คืนเงิน');
  const s2 = fake(), h2 = WH.makeHandler(ENV, s2.fetch); s2.noRefundTable = true;
  await hook(h2, ev('checkout.session.completed', session()));
  const r = await hook(h2, ev('charge.refunded', { id: 'ch_1', payment_intent: 'pi_1', refunded: true }));
  assert.strictEqual(r.status, 200); assert.strictEqual((await r.json()).r, 'revoked'); assert.deepStrictEqual(s2.ent, []);
});

test('webhook: ฐานข้อมูลล่ม → 500 ให้ Stripe ส่งซ้ำ · ผู้ใช้ลบบัญชีไปแล้ว → 200 และบันทึกไว้ให้คืนเงิน', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch); s.dbDown = true;
  assert.strictEqual((await hook(h, ev('checkout.session.completed', session()))).status, 500);
  s.dbDown = false; s.noUser = true;
  const r = await hook(h, ev('checkout.session.completed', session()));
  assert.strictEqual(r.status, 200); assert.strictEqual((await r.json()).r, 'no user');
  assert.strictEqual(s.purchases.cs_1.status, 'paid_no_user'); assert.strictEqual(s.purchases.cs_1.user_id, null);
});

// ---------- Stripe ส่งเหตุการณ์ซ้ำและสลับลำดับได้ (docs.stripe.com/webhooks) ----------
const refund = (x = {}) => ev('charge.refunded', { id: 'ch_1', payment_intent: 'pi_1', refunded: true, livemode: false, metadata: { user_id: U1, level: 'n4' }, ...x });
const said = async r => [r.status, r.status === 200 ? (await r.json()).r : ''];

test('webhook: จ่ายซ้ำสองใบ คืนเงินใบเดียว → สิทธิ์และคำขอคืนเงินยังอยู่ · คืนครบทุกใบจึงถอน', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch);
  await hook(h, ev('checkout.session.completed', session()));
  await hook(h, ev('checkout.session.completed', session({ id: 'cs_2', payment_intent: 'pi_2' })));
  await hook(h, ev('checkout.session.completed', session({ id: 'cs_3', payment_intent: 'pi_3', metadata: { user_id: U1, level: 'n3' } })));
  s.rr.push({ user_id: U1, level: 'n4', status: 'pending' });
  await hook(h, refund());
  assert.deepStrictEqual(s.ent.map(e => e.level), ['n4', 'n3'], 'ยังมีใบที่จ่ายอยู่ ต้องเรียนต่อได้');
  assert.deepStrictEqual([s.purchases.cs_1.status, s.purchases.cs_2.status, s.rr[0].status], ['refunded', 'paid', 'pending']);
  await hook(h, refund({ id: 'ch_2', payment_intent: 'pi_2' }));
  assert.deepStrictEqual(s.ent.map(e => e.level), ['n3'], 'คืนครบทุกใบของ N4 แล้ว'); assert.strictEqual(s.rr[0].status, 'refunded');
});

test('webhook: ใบที่จ่ายในโหมดทดสอบไม่นับเป็นใบที่ยังจ่ายอยู่ของโหมดจริง', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch);
  await hook(h, ev('checkout.session.completed', session()));
  await hook(h, ev('checkout.session.completed', session({ id: 'cs_2', payment_intent: 'pi_2', livemode: true })));
  await hook(h, refund({ payment_intent: 'pi_2', livemode: true }));
  assert.deepStrictEqual(s.ent, []);
});

test('webhook: Stripe ส่งเหตุการณ์จ่ายสำเร็จซ้ำหลังคืนเงินแล้ว → ไม่ให้สิทธิ์กลับ · ซื้อใหม่ได้ตามปกติ', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch);
  await hook(h, ev('checkout.session.completed', session())); await hook(h, refund());
  for (const type of ['checkout.session.completed', 'checkout.session.async_payment_succeeded']) assert.strictEqual((await hook(h, ev(type, session()))).status, 200);
  assert.deepStrictEqual(s.ent, []); assert.strictEqual(s.purchases.cs_1.status, 'refunded');
  assert.deepStrictEqual(await said(await hook(h, ev('checkout.session.completed', session({ id: 'cs_2', payment_intent: 'pi_2' })))), [200, 'granted']);
  assert.strictEqual(s.ent.length, 1);
});

test('webhook: แจ้งคืนเงินมาถึงก่อนบันทึกการซื้อ → 500 ให้ Stripe ส่งซ้ำ แล้วถอนสิทธิ์ได้ · รายการที่ไม่ได้มาจากแอป → 200', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch);
  assert.strictEqual((await hook(h, refund())).status, 500);
  await hook(h, ev('checkout.session.completed', session()));
  assert.deepStrictEqual(await said(await hook(h, refund())), [200, 'revoked']); assert.deepStrictEqual(s.ent, []);
  assert.deepStrictEqual(await said(await hook(h, refund({ payment_intent: 'pi_x', metadata: {} }))), [200, 'unknown']);
});

test('webhook: ลบบัญชีก่อนแจ้งรอจ่าย/จ่ายไม่สำเร็จ → 200 บันทึกแบบไม่มีผู้ใช้ ไม่ให้ Stripe ส่งซ้ำไม่จบ', async () => {
  for (const [type, st] of [['checkout.session.completed', 'pending'], ['checkout.session.async_payment_failed', 'failed']]) {
    const s = fake(), h = WH.makeHandler(ENV, s.fetch); s.noUser = true;
    assert.deepStrictEqual(await said(await hook(h, ev(type, session({ payment_status: 'unpaid' })))), [200, st]);
    assert.deepStrictEqual([s.purchases.cs_1.status, s.purchases.cs_1.user_id], [st, null]);
  }
});

test('webhook: แจ้งรอจ่ายหรือจ่ายไม่สำเร็จที่มาช้า ไม่ทับสถานะที่ไปไกลกว่า', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch), late = [ev('checkout.session.completed', session({ payment_status: 'unpaid' })), ev('checkout.session.async_payment_failed', session({ payment_status: 'unpaid' }))];
  await hook(h, ev('checkout.session.async_payment_succeeded', session()));
  for (const e of late) assert.strictEqual((await hook(h, e)).status, 200);
  assert.strictEqual(s.purchases.cs_1.status, 'paid');
  await hook(h, refund()); for (const e of late) await hook(h, e);
  assert.strictEqual(s.purchases.cs_1.status, 'refunded');
  const s2 = fake(), h2 = WH.makeHandler(ENV, s2.fetch); await hook(h2, late[1]); await hook(h2, late[0]);
  assert.strictEqual(s2.purchases.cs_1.status, 'failed', 'รอจ่ายที่มาช้าไม่ทับจ่ายไม่สำเร็จ');
});

test('webhook: อัปเดตคำขอคืนเงินไม่ได้ชั่วคราว → 500 ให้ส่งซ้ำ คำขอไม่ค้างรอดำเนินการ', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch); await hook(h, ev('checkout.session.completed', session())); s.rr.push({ user_id: U1, level: 'n4', status: 'pending' });
  s.rrDown = true; assert.strictEqual((await hook(h, refund())).status, 500);
  s.rrDown = false; assert.deepStrictEqual(await said(await hook(h, refund())), [200, 'revoked']); assert.strictEqual(s.rr[0].status, 'refunded');
});

test('checkout: ระบบบัญชีล่มหรือรับไม่ไหว → 502 ลองใหม่ได้ ไม่ใช่ 401 ว่าการเข้าสู่ระบบหมดอายุ', async () => {
  for (const st of [500, 503, 429]) {
    const s = fake(), h = CO.makeHandler(ENV, async (u, o) => String(u).endsWith('/auth/v1/user') ? new Response('{}', { status: st }) : s.fetch(u, o));
    assert.strictEqual((await post(h, { action: 'checkout', level: 'n4' }, { Authorization: 'Bearer good' })).status, 502, 'HTTP ' + st);
    assert.strictEqual(s.sessions.length, 0);
  }
});

// ข้อพิพาท (chargeback): ฟิลด์ตาม Dispute ใน SDK ทางการของ Stripe · Stripe ส่ง charge.dispute.closed เมื่อปิดเป็น lost won หรือ warning_closed
const dispute = (status, pi = 'pi_1') => ev('charge.dispute.closed', { id: 'du_1', object: 'dispute', status, payment_intent: pi, charge: 'ch_1', amount: 39000, currency: 'thb', livemode: false, metadata: {} });
test('webhook: ลูกค้าโต้แย้งรายการบัตร → ถอนสิทธิ์เฉพาะเมื่อแพ้ · ชนะหรือแค่สอบถาม สิทธิ์ยังอยู่', async () => {
  for (const [st, r, ent, pay] of [['won', 'kept', 1, 'paid'], ['warning_closed', 'kept', 1, 'paid'], ['lost', 'revoked', 0, 'disputed']]) {
    const s = fake(), h = WH.makeHandler(ENV, s.fetch); await hook(h, ev('checkout.session.completed', session())); s.rr.push({ id: 1, user_id: U1, level: 'n4', status: 'pending' });
    assert.deepStrictEqual(await said(await hook(h, dispute(st))), [200, r], st); assert.deepStrictEqual([s.ent.length, s.pay[0].status, s.rr[0].status], [ent, pay, ent ? 'pending' : 'refunded'], st);
  }
});
test('webhook: แพ้ข้อพิพาทแล้ว เหตุการณ์จ่ายหรือคืนเงินที่ส่งซ้ำไม่คืนสิทธิ์และไม่เปลี่ยนสถานะ · แพ้ใบเดียวจากที่จ่ายซ้ำ สิทธิ์ยังอยู่ · ใบที่ไม่ใช่ของแอป → 200', async () => {
  const s = fake(), h = WH.makeHandler(ENV, s.fetch), paid = ev('checkout.session.completed', session()); await hook(h, paid); await hook(h, dispute('lost'));
  assert.deepStrictEqual(await said(await hook(h, paid)), [200, 'disputed']); assert.strictEqual((await hook(h, dispute('lost'))).status, 200); assert.strictEqual((await hook(h, ev('charge.refunded', { refunded: true, payment_intent: 'pi_1' }))).status, 200);
  assert.deepStrictEqual([s.ent.length, s.pay[0].status], [0, 'disputed']);
  await hook(h, ev('checkout.session.completed', session({ id: 'cs_2', payment_intent: 'pi_2' }))); await hook(h, ev('checkout.session.completed', session({ id: 'cs_3', payment_intent: 'pi_3' })));
  assert.deepStrictEqual(await said(await hook(h, dispute('lost', 'pi_2'))), [200, 'still paid']); assert.strictEqual(s.ent.length, 1, 'ยังมีใบ cs_3 ที่จ่ายอยู่');
  assert.deepStrictEqual(await said(await hook(h, dispute('lost', 'pi_other'))), [200, 'unknown']); assert.deepStrictEqual(await said(await hook(h, dispute('lost', null))), [200, 'unknown']);
});

test('schema.sql: purchases รับเฉพาะสถานะที่ webhook ใช้ และใบที่เงินกลับไปแล้ว (คืนเงิน แพ้ข้อพิพาท) เปลี่ยนสถานะไม่ได้', async () => {
  const { readFileSync } = await import('node:fs'), read = f => readFileSync(new URL('../supabase/' + f, import.meta.url), 'utf8'), sql = read('schema.sql'), q = t => [...t.matchAll(/'(\w+)'/g)].map(m => m[1]).sort();
  const used = q(/^type Status = (.+);$/m.exec(read('functions/stripe-webhook/index.ts'))[1]), allow = /add constraint purchases_status_check check \(status in \(([^)]+)\)\)/.exec(sql);
  assert(allow, 'purchases.status ยังรับค่าอะไรก็ได้'); assert.deepStrictEqual(q(allow[1]), used, 'สถานะในฐานข้อมูลต้องตรงกับใน webhook');
  assert.match(sql, /if old\.status in \('refunded', 'disputed'\) and new\.status <> old\.status then\s+raise exception/); assert.match(sql, /create trigger purchases_forward before update of status on public\.purchases/);
});

test('ความลับไม่อยู่ใน repo: ไม่มีคีย์ Stripe จริงในไฟล์ที่ commit', async () => {
  const { execSync } = await import('node:child_process');
  const hits = execSync("git grep -nE '(sk|rk)_(live|test)_[0-9A-Za-z]{10,}|whsec_[0-9A-Za-z]{10,}|service_role\"?\\s*[:=]\\s*\"?eyJ' -- . ':!tests/payment.mjs' || true", { encoding: 'utf8' });
  assert.strictEqual(hits.trim(), '', hits);
});

let fail = 0;
console.warn = console.error = () => {};   // ฟังก์ชันพิมพ์ log ตอนเจอกรณีผิดปกติ ซึ่งชุดทดสอบตั้งใจสร้าง
for (const [n, f] of tests) {
  try { await f(); console.log('  ✓', n) } catch (e) { fail++; console.log('  ✗', n, '\n     ', (e.stack || e.message).split('\n').slice(0, 4).join(' | ')) }
}
console.log(fail ? `\nไม่ผ่าน ${fail}/${tests.length}` : `\nผ่านทั้งหมด ${tests.length} ข้อ`);
process.exit(fail ? 1 : 0);
