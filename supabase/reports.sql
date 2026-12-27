-- รายงานการเรียนของผู้ใช้แต่ละคน (ร่าง) สำหรับเจ้าของแอป
-- วิธีใช้: รัน schema.sql ก่อน แล้ววางทั้งไฟล์นี้ใน Supabase Dashboard → SQL Editor → Run (รันซ้ำได้)
-- ทุกอย่างเป็น view ที่แกะ public.progress.data ตอนเรียกดู ไม่มีตารางใหม่ ไม่เก็บข้อมูลซ้ำ และลบบัญชีแล้วหายจากรายงานทันที
-- อยู่ใน schema "report" ที่แอป (anon / authenticated) เข้าไม่ถึง ดูได้จาก SQL Editor เท่านั้น
--
--   report.learners  1 แถวต่อคน        ภาพรวม: เรียนล่าสุด วันต่อเนื่อง จำนวนข้อ จำได้แม่น
--   report.daily     1 แถวต่อคนต่อวัน   จำนวนข้อที่ตอบ
--   report.decks     1 แถวต่อคนต่อหมวด  เจอแล้ว จำได้แม่น ค้างทบทวน
--   report.items     1 แถวต่อคนต่อข้อ   ขั้น SRS จำนวนครั้งที่ผิด วันนัดทบทวน

create schema if not exists report;
revoke all on schema report from public, anon, authenticated;

-- data เขียนจากเครื่องผู้ใช้ จึงมีค่าผิดรูปได้: แถวเสียของคนเดียวต้องไม่ทำให้รายงานทั้งหมดล้ม
create or replace function report.obj(j jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(j) = 'object' then j else '{}'::jsonb end;
$$;

create or replace function report.num(j jsonb, lo numeric, hi numeric) returns numeric
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(j) = 'number' then
    case when (j #>> '{}')::numeric between lo and hi then (j #>> '{}')::numeric end end;
$$;

create or replace function report.day(s text) returns date
language plpgsql immutable set search_path = '' as $$
begin
  if s !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;
  return make_date(left(s, 4)::int, substr(s, 6, 2)::int, right(s, 2)::int);
exception when datetime_field_overflow then return null;
end $$;

-- จำนวนข้อต่อวัน (kn_meta.days) · วันที่ตามนาฬิกาเครื่องผู้ใช้
create or replace view report.daily with (security_invoker = true) as
select p.user_id, report.day(e.key) as day, report.num(e.value, 0, 100000)::int as answers
from public.progress p
cross join lateral jsonb_each(report.obj(report.obj(p.data -> 'kn_meta') -> 'days')) e
where report.day(e.key) is not null and report.num(e.value, 1, 100000) is not null;

-- สถานะ SRS รายข้อ · key ตรงกับ DS ใน js/core.js และ LKEY ใน js/level.js · จำได้แม่น = ขั้น 4 ขึ้นไป (MASTERY ใน js/srs.js)
create or replace view report.items with (security_invoker = true) as
select x.user_id, x.level, x.deck, x.item, x.box, x.wrong, x.due_at,
  x.box >= 4 as mastered,
  coalesce(x.due_at <= now(), false) as due
from (
  select p.user_id, k.level, k.deck, e.key as item,
    coalesce(report.num(e.value -> 'b', 0, 8), 0)::int as box,
    coalesce(report.num(e.value -> 'w', 0, 1000000), 0)::int as wrong,
    to_timestamp((report.num(e.value -> 'd', 0, 4102444800000) / 1000)::double precision) as due_at
  from public.progress p
  cross join (values
    ('ka1', 'kana', 'kana'),
    ('kn5', 'n5', 'kanji'), ('kw1', 'n5', 'kanji_word'), ('kv1', 'n5', 'vocab'), ('kg1', 'n5', 'grammar'),
    ('kn4', 'n4', 'kanji'), ('kw4', 'n4', 'kanji_word'), ('kv4', 'n4', 'vocab'), ('kg4', 'n4', 'grammar'),
    ('kn3', 'n3', 'kanji'), ('kw3', 'n3', 'kanji_word'), ('kv3', 'n3', 'vocab'), ('kg3', 'n3', 'grammar')
  ) as k (key, level, deck)
  cross join lateral jsonb_each(report.obj(p.data -> k.key)) e
  where jsonb_typeof(e.value) = 'object'
) x;

create or replace view report.decks with (security_invoker = true) as
select user_id, level, deck,
  count(*)::int as seen,
  (count(*) filter (where mastered))::int as mastered,
  (count(*) filter (where due))::int as due,
  (count(*) filter (where wrong >= 2))::int as often_wrong
from report.items
group by user_id, level, deck;

-- ภาพรวมรายคน · streak นับเหมือน streak() ใน js/core.js: วันที่ถึงเป้าติดต่อกัน จบที่วันนี้หรือเมื่อวาน (เวลาไทย) เทียบกับเป้าปัจจุบัน
create or replace view report.learners with (security_invoker = true) as
with base as (
  select p.user_id, p.updated_at,
    coalesce(report.num(report.obj(p.data -> 'kn_meta') -> 'goal', 1, 100000), 20)::int as goal,
    (now() at time zone 'Asia/Bangkok')::date as today
  from public.progress p
), act as (
  select b.user_id,
    max(d.day) as last_day,
    count(*)::int as days_active,
    sum(d.answers)::bigint as answers_total,
    coalesce(sum(d.answers) filter (where d.day > b.today - 7 and d.day <= b.today), 0)::bigint as answers_7d
  from base b join report.daily d using (user_id)
  group by b.user_id
), runs as (
  select user_id, today, max(day) as last_day, count(*)::int as n
  from (
    select b.user_id, b.today, d.day, d.day - (row_number() over (partition by b.user_id order by d.day))::int as grp
    from base b join report.daily d using (user_id)
    where d.answers >= b.goal and d.day <= b.today
  ) g
  group by user_id, today, grp
), deck as (
  select user_id, sum(seen)::int as seen, sum(mastered)::int as mastered, sum(due)::int as due
  from report.decks group by user_id
)
select b.user_id, u.email::text as email, u.created_at as joined_at,
  a.last_day, b.goal,
  coalesce(r.n, 0) as streak,
  coalesce(a.answers_7d, 0) as answers_7d,
  coalesce(a.answers_total, 0) as answers_total,
  coalesce(a.days_active, 0) as days_active,
  coalesce(k.seen, 0) as seen,
  coalesce(k.mastered, 0) as mastered,
  coalesce(k.due, 0) as due,
  b.updated_at as synced_at
from base b
join auth.users u on u.id = b.user_id
left join act a on a.user_id = b.user_id
left join runs r on r.user_id = b.user_id and r.last_day >= b.today - 1
left join deck k on k.user_id = b.user_id;

revoke all on all tables in schema report from public, anon, authenticated;
revoke all on all functions in schema report from public, anon, authenticated;

-- ===== ตัวอย่างการดึงข้อมูล (คัดลอกไปรันทีละข้อ) =====
-- ทุกคน เรียงจากคนที่เรียนล่าสุด:
--   select * from report.learners order by last_day desc nulls last;
-- ความคืบหน้าแยกหมวดของคนเดียว:
--   select d.* from report.decks d join report.learners l using (user_id) where l.email = 'someone@example.com';
-- จำนวนข้อ 30 วันล่าสุดของคนเดียว:
--   select day, answers from report.daily where user_id = '<user_id>' and day > current_date - 30 order by day;
-- ข้อที่ผู้เรียนผิดกันมากที่สุด:
--   select level, deck, item, count(*) as learners, sum(wrong) as wrong from report.items where wrong > 0 group by 1, 2, 3 order by wrong desc limit 20;
