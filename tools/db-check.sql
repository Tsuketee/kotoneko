-- ลายนิ้วมือโครงสร้างฐานข้อมูล (อ่านอย่างเดียว ไม่แตะข้อมูลผู้ใช้): หนึ่งแถวต่อหนึ่งสิ่ง · ใช้กับ tools/db-check.js
select k, left(md5(v), 12) as h from (
  select 'ตาราง ' || relname || ' (RLS)' k, relrowsecurity::text v from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'
  union all select 'policy ' || tablename || '.' || policyname, concat_ws('|', cmd, roles::text, regexp_replace(coalesce(qual, ''), '\s+', ' ', 'g'), regexp_replace(coalesce(with_check, ''), '\s+', ' ', 'g')) from pg_policies where schemaname = 'public'
  union all select 'ฟังก์ชัน ' || p.proname, concat_ws('|', pg_get_function_result(p.oid), p.prosecdef, p.proconfig::text, regexp_replace(p.prosrc, '\s+', ' ', 'g'), has_function_privilege('anon', p.oid, 'execute'), has_function_privilege('authenticated', p.oid, 'execute')) from pg_proc p where p.pronamespace = 'public'::regnamespace
  union all select 'constraint ' || conrelid::regclass::text || '.' || conname, pg_get_constraintdef(oid) from pg_constraint where connamespace = 'public'::regnamespace and contype in ('c', 'p', 'f', 'u')
  union all select 'trigger ' || tgrelid::regclass::text || '.' || tgname, pg_get_triggerdef(oid) from pg_trigger where not tgisinternal and tgrelid in (select oid from pg_class where relnamespace = 'public'::regnamespace)
  union all select 'index ' || indexname, indexdef from pg_indexes where schemaname = 'public'
  union all select 'สิทธิ์ ' || table_name || ' ' || grantee, string_agg(privilege_type, ',' order by privilege_type) from information_schema.role_table_grants where table_schema = 'public' and grantee in ('anon', 'authenticated') group by table_name, grantee
  union all select 'สิทธิ์คอลัมน์ ' || table_name || ' ' || grantee, string_agg(column_name || ':' || privilege_type, ',' order by column_name, privilege_type) from information_schema.column_privileges where table_schema = 'public' and grantee in ('anon', 'authenticated') group by table_name, grantee
) x order by k;
