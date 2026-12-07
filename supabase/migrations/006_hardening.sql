-- Hardening (safe to run more than once). Run in Supabase → SQL Editor.
-- RLS already blocks writes for non-admins; this removes the underlying table privileges as a second lock.

-- 1) The public (anon) role can only READ. No insert/update/delete/truncate on anything in public.
revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
alter default privileges in schema public revoke insert, update, delete, truncate on tables from anon;

-- 2) Admin-only tables are invisible to anon at the privilege level too.
revoke all on table admin_users from anon;
revoke all on table audit_logs  from anon;

-- 3) Nobody except the service role may call the snapshot writer (already true in 001; re-asserted).
revoke execute on function record_snapshot from public, anon, authenticated;
grant  execute on function record_snapshot to service_role;

-- 4) Optional (uncomment ONLY after you enrolled TOTP/MFA for your admin account in the app or Dashboard):
--    require a second factor for every admin action.
-- create or replace function is_admin() returns boolean language sql security definer stable
-- set search_path = public as $$
--   select exists (select 1 from admin_users where user_id = auth.uid())
--      and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
-- $$;
