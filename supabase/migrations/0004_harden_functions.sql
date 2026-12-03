-- 0004_harden_functions.sql
-- Revoke direct API/RPC execution on trigger functions from anon and authenticated roles

revoke execute on function public.guard_profile_role_change() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.factories_fts_update() from public, anon, authenticated;
revoke execute on function public.products_fts_update() from public, anon, authenticated;
