// Supabase Edge Function "stripe-webhook": รับ webhook จาก Stripe แล้วเพิ่ม/ถอนสิทธิ์ในตาราง entitlements
// วิธีติดตั้ง: docs/PAYMENT.md · deploy ด้วย --no-verify-jwt (Stripe ไม่มี token ของ Supabase ความปลอดภัยมาจากการตรวจลายเซ็น)
// ไฟล์นี้ไม่ import อะไรเลย ตรวจลายเซ็นด้วย Web Crypto และเขียนฐานข้อมูลผ่าน REST ด้วย service role (ฝั่งเซิร์ฟเวอร์เท่านั้น)
//
// เหตุการณ์ที่ใช้ (เลือกใน Stripe → Webhooks):
//   checkout.session.completed               จ่ายสำเร็จทันที (บัตร) → ให้สิทธิ์
//   checkout.session.async_payment_succeeded จ่ายแบบยืนยันทีหลังสำเร็จ → ให้สิทธิ์
//   checkout.session.async_payment_failed    จ่ายแบบยืนยันทีหลังไม่สำเร็จ → บันทึกไว้เฉยๆ
//   charge.refunded                          คืนเงินเต็มจำนวน → ถอนสิทธิ์ที่ได้จาก Stripe (ถ้าไม่เหลือใบอื่นของระดับนั้นที่ยังจ่ายอยู่)
//   charge.dispute.closed                    ข้อพิพาทบัตรปิดแล้ว: แพ้ (lost) → ถอนสิทธิ์แบบเดียวกับคืนเงิน · ชนะหรือแค่สอบถาม → ไม่ทำอะไร
// Stripe ส่งเหตุการณ์ซ้ำและสลับลำดับได้: สถานะของแต่ละใบจึงเดินหน้าอย่างเดียวตาม FROM · ตอบ 500 = Stripe ส่งซ้ำภายหลัง
// ความลับ: STRIPE_WEBHOOK_SECRET (whsec_…) · SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY มีให้อัตโนมัติ

type Env = Record<string, string | undefined>;
// ฟิลด์ที่ใช้จาก Stripe (Checkout Session / Charge / Dispute) ทุกฟิลด์ไม่บังคับ เพราะเนื้อหามาจากภายนอก ค่าที่ใช้ตัดสินสิทธิ์ตรวจด้วย UUID/LEVEL ก่อนเสมอ
type Session = {
  id?: string; mode?: string; payment_status?: string; client_reference_id?: string | null;
  metadata?: Record<string, string> | null; payment_intent?: string | { id: string } | null;
  amount_total?: number | null; currency?: string | null; livemode?: boolean;
};
type Charge = { refunded?: boolean; payment_intent?: string | { id: string } | null; metadata?: Record<string, string> | null };
type Dispute = { status?: string; payment_intent?: string | { id: string } | null };
type StripeEvent = { type?: string; data?: { object?: Session & Charge & Dispute } };
type Purchase = { session_id: string; user_id: string | null; level: string; livemode: boolean };
type Status = 'pending' | 'failed' | 'paid' | 'paid_no_user' | 'refunded' | 'disputed';
// สถานะเดิมที่เปลี่ยนเป็นสถานะใหม่ได้ · refunded (คืนเงิน) และ disputed (แพ้ข้อพิพาท) เป็นปลายทาง ไม่มีทางออก
const OPEN: Status[] = ['pending', 'failed', 'paid', 'paid_no_user'];
const FROM: Record<Status, Status[]> = { pending: [], failed: ['pending'], paid: ['pending', 'failed'], paid_no_user: ['pending', 'failed'], refunded: OPEN, disputed: OPEN };
class DbError extends Error { status: number; code?: string; constructor(message: string, status: number, code?: string) { super(message); this.status = status; this.code = code } }
const noUser = (e: unknown) => e instanceof DbError && e.code === '23503';   // ผู้ใช้ลบบัญชีไปแล้ว (foreign key ไป auth.users)
const LEVEL = /^n[1-4]$/, UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOLERANCE = 300;   // วินาที: กันการนำ webhook เก่ามาส่งซ้ำ

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
function same(a: string, b: string) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0 }

// ตรวจหัว Stripe-Signature: "t=เวลา,v1=ลายเซ็น[,v1=…]" ลายเซ็น = HMAC-SHA256(secret, "เวลา.เนื้อหาดิบ")
export async function verify(body: string, header: string | null, secret: string, now = Date.now() / 1000) {
  if (!header || !secret) return false;
  const parts = header.split(',').map(s => s.split('=')), t = Number((parts.find(p => p[0] === 't') || [])[1]);
  const sigs = parts.filter(p => p[0] === 'v1').map(p => p[1] || '');
  if (!Number.isFinite(t) || !sigs.length || Math.abs(now - t) > TOLERANCE) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const want = hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(t + '.' + body)));
  return sigs.some(s => same(s, want));
}

export function makeHandler(env: Env, fx: typeof fetch = fetch) {
  const sbUrl = (env.SUPABASE_URL || '').replace(/\/$/, ''), k = env.SUPABASE_SERVICE_ROLE_KEY || '';
  const H = { apikey: k, ...(k.startsWith('eyJ') ? { Authorization: 'Bearer ' + k } : {}), 'Content-Type': 'application/json' };
  async function db(path: string, method: string, body?: unknown, prefer?: string) {
    const r = await fx(sbUrl + '/rest/v1/' + path, { method, headers: { ...H, ...(prefer ? { Prefer: prefer } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    const t = await r.text(); let j: unknown = null; try { j = t ? JSON.parse(t) : null } catch { /* ไม่ใช่ JSON */ }
    if (!r.ok) throw new DbError(`db ${method} ${path.split('?')[0]}: HTTP ${r.status} ${t.slice(0, 200)}`, r.status, (j as { code?: string } | null)?.code);
    return j;
  }
  // เพิ่มใบใหม่ หรือเลื่อนสถานะของใบเดิมตาม FROM (ฐานข้อมูลเป็นคนเช็กสถานะเดิม เหตุการณ์ที่มาพร้อมกันจึงไม่ทับกัน)
  async function record(s: Session, status: Status, user_id: string | null, level: string) {
    const row = {
      session_id: s.id, user_id, level, status, payment_intent: typeof s.payment_intent === 'string' ? s.payment_intent : null,
      amount: s.amount_total ?? null, currency: s.currency ?? null, livemode: !!s.livemode,
    };
    await db('purchases', 'POST', row, 'resolution=ignore-duplicates,return=minimal');
    if (FROM[status].length) await db(`purchases?session_id=eq.${encodeURIComponent(String(s.id))}&status=in.(${FROM[status].join(',')})`, 'PATCH', row);
  }
  async function unpaid(s: Session, status: 'pending' | 'failed') {
    try { await record(s, status, userOf(s), levelOf(s)) }
    catch (e) { if (!noUser(e)) throw e; await record(s, status, null, levelOf(s)) }
    return status;
  }

  const levelOf = (s: Session) => String((s.metadata && s.metadata.level) || '');
  const userOf = (s: Session) => typeof s.client_reference_id === 'string' && UUID.test(s.client_reference_id) ? s.client_reference_id : null;

  async function paid(s: Session) {
    const user = String(s.client_reference_id || (s.metadata && s.metadata.user_id) || ''), level = String((s.metadata && s.metadata.level) || '');
    if (!UUID.test(user) || !LEVEL.test(level)) { console.warn('ข้าม session ที่ไม่ได้สร้างจากแอป', s.id); return 'ignored' }
    const was = await db('purchases?select=status&session_id=eq.' + encodeURIComponent(String(s.id)), 'GET') as { status: Status }[];
    if (was[0] && !OPEN.includes(was[0].status)) return was[0].status;
    try {
      await db('entitlements', 'POST', { user_id: user, level, source: 'stripe' }, 'resolution=ignore-duplicates,return=minimal');
      await record(s, 'paid', user, level);
    } catch (e) {
      if (!noUser(e)) throw e;   // ลบบัญชีก่อน webhook มาถึง: บันทึกไว้ให้ผู้ดูแลคืนเงิน
      await record(s, 'paid_no_user', null, level); return 'no user';
    }
    return 'granted';
  }
  async function refunded(c: Charge) {
    if (!c.refunded || typeof c.payment_intent !== 'string') return 'partial';   // คืนเงินบางส่วน: ไม่ถอนสิทธิ์
    const r = await moneyBack(c.payment_intent, 'refunded');
    // metadata ของใบที่ซื้อในแอปถูกคัดลอกมาที่ charge (docs.stripe.com/metadata): เป็นของแอปแต่ยังไม่มีใบ = แจ้งจ่ายเงินยังมาไม่ถึง
    if (r === 'unknown' && c.metadata && UUID.test(c.metadata.user_id || '') && LEVEL.test(c.metadata.level || '')) throw new Error('คืนเงินมาก่อนบันทึกการซื้อ ' + c.payment_intent);
    return r;
  }
  async function disputeClosed(d: Dispute) {
    if (d.status !== 'lost') return 'kept';
    return typeof d.payment_intent === 'string' ? await moneyBack(d.payment_intent, 'disputed') : 'unknown';
  }
  // เงินกลับไปหาผู้ซื้อแล้ว: ปิดใบ แล้วถอนสิทธิ์ถ้าไม่เหลือใบอื่นของระดับนั้นที่ยังจ่ายอยู่
  async function moneyBack(pi: string, status: 'refunded' | 'disputed') {
    const rows = await db('purchases?select=session_id,user_id,level,livemode&payment_intent=eq.' + encodeURIComponent(pi), 'GET') as Purchase[];
    if (!rows.length) return 'unknown';
    let r = 'revoked';
    for (const p of rows) {
      await db(`purchases?session_id=eq.${encodeURIComponent(p.session_id)}&status=in.(${FROM[status].join(',')})`, 'PATCH', { status });
      if (!p.user_id) continue;
      const mine = `user_id=eq.${p.user_id}&level=eq.${p.level}`;
      const left = await db(`purchases?select=session_id&${mine}&status=eq.paid&livemode=eq.${p.livemode}`, 'GET') as unknown[];
      if (left.length) { r = 'still paid'; continue }   // จ่ายซ้ำไว้ หรือซื้อใหม่แล้ว: ยังมีสิทธิ์จากใบอื่น
      await db(`entitlements?${mine}&source=eq.stripe`, 'DELETE');
      // ยังไม่ได้รัน schema ใหม่ (404 ไม่มีตารางคำขอคืนเงิน): ถอนสิทธิ์ได้ตามปกติ
      try { await db(`refund_requests?${mine}&status=eq.pending`, 'PATCH', { status: 'refunded' }) }
      catch (e) { if (!(e instanceof DbError) || e.status !== 404) throw e; console.warn('ไม่มีตาราง refund_requests', e) }
    }
    return r;
  }

  return async (req: Request): Promise<Response> => {
    if (req.method !== 'POST') return new Response('method', { status: 405 });
    const body = await req.text();
    if (!(await verify(body, req.headers.get('stripe-signature'), env.STRIPE_WEBHOOK_SECRET || ''))) return new Response('bad signature', { status: 400 });
    let ev: StripeEvent; try { ev = JSON.parse(body) } catch { return new Response('bad json', { status: 400 }) }
    const o: Session & Charge & Dispute = (ev.data && ev.data.object) || {};
    try {
      let r = 'ignored';
      if (ev.type === 'checkout.session.completed' && o.mode === 'payment') {
        if (o.payment_status === 'paid' || o.payment_status === 'no_payment_required') r = await paid(o);
        else if (LEVEL.test(levelOf(o))) r = await unpaid(o, 'pending');
      } else if (ev.type === 'checkout.session.async_payment_succeeded') r = await paid(o);
      else if (ev.type === 'checkout.session.async_payment_failed' && LEVEL.test(levelOf(o))) r = await unpaid(o, 'failed');
      else if (ev.type === 'charge.refunded') r = await refunded(o);
      else if (ev.type === 'charge.dispute.closed') r = await disputeClosed(o);
      return new Response(JSON.stringify({ ok: true, r }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    } catch (e) {
      console.error(e);   // ตอบ 500 ให้ Stripe ส่งซ้ำภายหลัง (ทุกขั้นตอนทำซ้ำได้ปลอดภัย)
      return new Response('error', { status: 500 });
    }
  };
}

const D = (globalThis as { Deno?: { serve: (h: (r: Request) => Promise<Response>) => void; env: { toObject: () => Env } } }).Deno;
if (D) D.serve(makeHandler(D.env.toObject()));
