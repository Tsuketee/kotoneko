-- ตารางเก็บความคืบหน้าของ Kotoneko บน Supabase
-- วิธีใช้: Supabase Dashboard → SQL Editor → New query → วางทั้งไฟล์นี้ → Run (รันซ้ำได้ ไม่พัง)
-- แต่ละผู้ใช้มี 1 แถว: data = ความคืบหน้าทั้งก้อน (key เดียวกับใน localStorage), rev = เลขรุ่นไว้กันเขียนทับกัน

create table if not exists public.progress (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null,
  rev        bigint not null default 1,
  updated_at timestamptz not null default now(),
  constraint progress_data_size check (pg_column_size(data) < 2000000)  -- กันข้อมูลใหญ่ผิดปกติ (~2 MB)
);

-- Row Level Security: แต่ละคนอ่าน/เขียนได้เฉพาะแถวของตัวเอง (anon key ที่อยู่ในแอปจึงเปิดเผยได้)
alter table public.progress enable row level security;

drop policy if exists "progress_select_own" on public.progress;
drop policy if exists "progress_insert_own" on public.progress;
drop policy if exists "progress_update_own" on public.progress;
drop policy if exists "progress_delete_own" on public.progress;
create policy "progress_select_own" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "progress_insert_own" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progress_update_own" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "progress_delete_own" on public.progress for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.progress from anon, authenticated;
grant select, insert, update, delete on public.progress to authenticated;

-- เวลาอัปเดตตั้งโดยเซิร์ฟเวอร์ทุกครั้ง (ไม่เชื่อเวลาจากเครื่องผู้ใช้)
create or replace function public.progress_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists progress_touch on public.progress;
create trigger progress_touch before insert or update on public.progress
  for each row execute function public.progress_touch();

-- ลบบัญชีตัวเอง: แอปเรียกฟังก์ชันนี้เมื่อผู้ใช้กด "ลบบัญชี" (anon key ลบผู้ใช้เองไม่ได้ จึงต้องมีฟังก์ชันนี้)
-- ลบแถวใน auth.users ของผู้เรียกเท่านั้น (ตาม auth.uid()) ส่วนตาราง progress ถูกลบตามอัตโนมัติ (on delete cascade)
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  delete from auth.users where id = (select auth.uid());
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ===== เนื้อหาเสียเงิน (N4 …) =====
-- admins: ผู้ดูแลที่อัปโหลดแพ็กเนื้อหาได้ (เพิ่มเองใน SQL Editor เท่านั้น ไม่มีสิทธิ์จากฝั่งแอป)
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;   -- ไม่มี policy = แอปอ่าน/เขียนตรงไม่ได้ ใช้ผ่าน is_admin() เท่านั้น
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- entitlements: ใครปลดล็อกระดับไหนแล้ว · ผู้ใช้อ่านได้เฉพาะของตัวเอง เพิ่ม/ลบได้จาก SQL Editor หรือฝั่งเซิร์ฟเวอร์ (webhook ชำระเงิน) เท่านั้น
create table if not exists public.entitlements (
  user_id    uuid not null references auth.users (id) on delete cascade,
  level      text not null check (level ~ '^n[1-4]$'),
  source     text not null default 'manual',   -- manual / stripe
  created_at timestamptz not null default now(),
  primary key (user_id, level)
);
alter table public.entitlements enable row level security;
drop policy if exists "entitlements_select_own" on public.entitlements;
create policy "entitlements_select_own" on public.entitlements for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));
revoke all on public.entitlements from anon, authenticated;
grant select on public.entitlements to authenticated;

-- content_packs: แพ็กเนื้อหาแต่ละระดับ (ไฟล์ packs/<ระดับ>.json จาก repo เนื้อหาแบบ private)
-- อ่านได้เฉพาะผู้มีสิทธิ์ระดับนั้น หรือผู้ดูแล · เขียนได้เฉพาะผู้ดูแล
create table if not exists public.content_packs (
  level      text primary key check (level ~ '^n[1-4]$'),
  version    bigint not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint content_packs_size check (pg_column_size(data) < 5000000)
);
alter table public.content_packs enable row level security;
drop policy if exists "content_packs_select_entitled" on public.content_packs;
drop policy if exists "content_packs_insert_admin" on public.content_packs;
drop policy if exists "content_packs_update_admin" on public.content_packs;
drop policy if exists "content_packs_delete_admin" on public.content_packs;
create policy "content_packs_select_entitled" on public.content_packs for select to authenticated
  using ((select public.is_admin()) or exists (
    select 1 from public.entitlements e where e.user_id = (select auth.uid()) and e.level = content_packs.level));
create policy "content_packs_insert_admin" on public.content_packs for insert to authenticated with check ((select public.is_admin()));
create policy "content_packs_update_admin" on public.content_packs for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "content_packs_delete_admin" on public.content_packs for delete to authenticated using ((select public.is_admin()));
revoke all on public.content_packs from anon, authenticated;
grant select, insert, update, delete on public.content_packs to authenticated;

drop trigger if exists content_packs_touch on public.content_packs;
create trigger content_packs_touch before insert or update on public.content_packs
  for each row execute function public.progress_touch();

-- ===== การชำระเงิน (Stripe) =====
-- purchases: บันทึกการซื้อจาก Stripe Checkout (เขียนโดย Edge Function stripe-webhook ด้วย service role เท่านั้น ดู docs/PAYMENT.md)
-- ใช้หาว่าการคืนเงิน (charge.refunded) เป็นของใคร ระดับไหน · แอปอ่าน/เขียนตารางนี้ไม่ได้เลย (ไม่มี policy)
create table if not exists public.purchases (
  session_id     text primary key,                                           -- cs_… ของ Stripe
  user_id        uuid references auth.users (id) on delete set null,         -- ลบบัญชีแล้วยังเก็บประวัติการเงินไว้
  level          text not null check (level ~ '^n[1-4]$'),
  status         text not null,                                              -- paid / pending / failed / refunded / disputed / paid_no_user
  payment_intent text,
  amount         bigint,                                                     -- หน่วยย่อยของสกุลเงิน (สตางค์)
  currency       text,
  livemode       boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists purchases_payment_intent on public.purchases (payment_intent);
alter table public.purchases enable row level security;
revoke all on public.purchases from anon, authenticated;

drop trigger if exists purchases_touch on public.purchases;
create trigger purchases_touch before update on public.purchases
  for each row execute function public.progress_touch();

-- สถานะที่ใช้ได้ตรงกับ type Status ใน supabase/functions/stripe-webhook/index.ts (test: node tests/payment.mjs)
alter table public.purchases drop constraint if exists purchases_status_check;
alter table public.purchases add constraint purchases_status_check check (status in ('pending', 'failed', 'paid', 'paid_no_user', 'refunded', 'disputed'));

-- คืนเงินแล้ว (refunded) และแพ้ข้อพิพาท (disputed) เป็นปลายทาง: เหตุการณ์จาก Stripe ที่มาซ้ำหรือมาช้าเปลี่ยนสถานะกลับไม่ได้ ไม่ว่าโค้ดฝั่งไหนจะเขียน
create or replace function public.purchases_forward() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.status in ('refunded', 'disputed') and new.status <> old.status then
    raise exception 'ใบ % ปิดแล้ว (%) เปลี่ยนสถานะเป็น % ไม่ได้', old.session_id, old.status, new.status using errcode = '23514';
  end if;
  return new;
end $$;

drop trigger if exists purchases_forward on public.purchases;
create trigger purchases_forward before update of status on public.purchases
  for each row execute function public.purchases_forward();

-- คนที่จ่ายซ้ำ (บัญชีเดียวกัน ระดับเดียวกัน มากกว่าหนึ่งใบที่ยังไม่คืนเงิน): แสดงในหน้าผู้ดูแลของแอป · คนอื่นเรียกแล้วได้รายการว่าง
create or replace function public.dup_purchases()
returns table (user_id uuid, email text, level text, payment_intent text, amount bigint, currency text, livemode boolean, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.user_id, u.email::text, p.level, p.payment_intent, p.amount, p.currency, p.livemode, p.created_at
  from (select q.*, count(*) over (partition by q.user_id, q.level, q.livemode) as n
        from public.purchases q where q.status = 'paid' and q.user_id is not null) p
  join auth.users u on u.id = p.user_id
  where p.n > 1 and (select public.is_admin())
  order by p.livemode desc, p.user_id, p.level, p.created_at;
$$;
revoke all on function public.dup_purchases() from public, anon;
grant execute on function public.dup_purchases() to authenticated;

-- refund_requests: คำขอคืนเงินพร้อมเหตุผลจากปุ่ม "ขอคืนเงิน" ในแอป (terms.html ข้อ 4)
-- ผู้ใช้ส่งคำขอได้เฉพาะระดับที่ซื้อผ่าน Stripe ภายใน 7 วัน และอ่านได้เฉพาะของตัวเอง · ผู้ดูแลอ่านได้ทั้งหมด
-- user_id / email / status ตั้งโดยฐานข้อมูล แอปกำหนดเองไม่ได้ · คืนเงินใน Stripe แล้ว webhook จะเปลี่ยนสถานะเป็น refunded ให้เอง
create table if not exists public.refund_requests (
  id         bigint generated always as identity primary key,
  user_id    uuid default auth.uid() references auth.users (id) on delete set null,
  email      text default (auth.jwt() ->> 'email'),
  level      text not null check (level ~ '^n[1-4]$'),
  reason     text not null check (reason in ('content', 'level', 'error', 'price', 'mistake', 'other')),
  detail     text check (char_length(detail) <= 1000),
  status     text not null default 'pending' check (status in ('pending', 'refunded', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists refund_requests_one_pending on public.refund_requests (user_id, level) where status = 'pending';
alter table public.refund_requests enable row level security;
drop policy if exists "refund_requests_select_own" on public.refund_requests;
drop policy if exists "refund_requests_insert_own" on public.refund_requests;
drop policy if exists "refund_requests_update_admin" on public.refund_requests;
create policy "refund_requests_select_own" on public.refund_requests for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));
create policy "refund_requests_insert_own" on public.refund_requests for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'pending' and exists (
    select 1 from public.entitlements e where e.user_id = (select auth.uid()) and e.level = refund_requests.level
      and e.source = 'stripe' and e.created_at > now() - interval '7 days'));
create policy "refund_requests_update_admin" on public.refund_requests for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.refund_requests from anon, authenticated;
grant select on public.refund_requests to authenticated;
grant insert (level, reason, detail) on public.refund_requests to authenticated;
grant update (status) on public.refund_requests to authenticated;

-- ฝั่งเซิร์ฟเวอร์ (Edge Functions checkout / stripe-webhook ใช้ service_role) · โปรเจกต์ใหม่ของ Supabase ไม่ให้สิทธิ์ตารางกับ service_role อัตโนมัติ
-- ถ้าไม่มีบรรทัดเหล่านี้ ฟังก์ชันจะได้ HTTP 403 (permission denied) ตอนตรวจสิทธิ์ / บันทึกการซื้อ
grant select, insert, update, delete on public.entitlements to service_role;
grant select, insert, update, delete on public.purchases to service_role;
grant select, update on public.refund_requests to service_role;

drop trigger if exists refund_requests_touch on public.refund_requests;
create trigger refund_requests_touch before update on public.refund_requests
  for each row execute function public.progress_touch();
