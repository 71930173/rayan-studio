-- Restore SECURITY INVOKER on exposed RPC wrappers. The private implementation
-- functions remain SECURITY DEFINER, with tightly scoped EXECUTE grants.
create or replace function public.create_guest_order_with_access(p_order jsonb, p_access_token text)
returns jsonb language sql security invoker set search_path = ''
as $function$ select private.create_guest_order_with_access(p_order, p_access_token); $function$;

create or replace function public.list_guest_orders(p_access_token text)
returns jsonb language sql stable security invoker set search_path = ''
as $function$ select private.list_guest_orders(p_access_token); $function$;

create or replace function public.claim_guest_order(p_order_number text, p_phone text, p_access_token text)
returns jsonb language sql security invoker set search_path = ''
as $function$ select private.claim_guest_order(p_order_number, p_phone, p_access_token); $function$;

create or replace function public.track_guest_order(p_order_number text, p_phone text)
returns jsonb language sql stable security invoker set search_path = ''
as $function$ select private.track_guest_order(p_order_number, p_phone); $function$;

create or replace function public.cancel_guest_order(p_order_number text, p_access_token text)
returns jsonb language sql security invoker set search_path = ''
as $function$ select private.cancel_guest_order(p_order_number, p_access_token); $function$;

create or replace function public.admin_set_order_status(p_order_id uuid, p_status text)
returns jsonb language sql security invoker set search_path = ''
as $function$ select private.admin_set_order_status(p_order_id, p_status); $function$;

create or replace function public.admin_set_order_payment_status(p_order_id uuid, p_payment_status text)
returns jsonb language sql security invoker set search_path = ''
as $function$ select private.admin_set_order_payment_status(p_order_id, p_payment_status); $function$;

-- private is intentionally not an exposed Data API schema. Keep only the
-- minimum function grants required by the public invoker wrappers and RLS.
grant usage on schema private to anon, authenticated;

revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.admin_set_order_status(uuid, text) to authenticated;
grant execute on function private.admin_set_order_payment_status(uuid, text) to authenticated;
grant execute on function private.create_guest_order(jsonb) to anon, authenticated;
grant execute on function private.create_guest_order_with_access(jsonb, text) to anon, authenticated;
grant execute on function private.list_guest_orders(text) to anon, authenticated;
grant execute on function private.claim_guest_order(text, text, text) to anon, authenticated;
grant execute on function private.track_guest_order(text, text) to anon, authenticated;
grant execute on function private.cancel_guest_order(text, text) to anon, authenticated;

-- Keep client-facing guest RPCs available, but restrict admin RPCs to signed-in
-- users. The admin implementation also checks private.is_admin().
revoke all on function public.create_guest_order_with_access(jsonb, text) from public;
revoke all on function public.list_guest_orders(text) from public;
revoke all on function public.claim_guest_order(text, text, text) from public;
revoke all on function public.track_guest_order(text, text) from public;
revoke all on function public.cancel_guest_order(text, text) from public;
revoke all on function public.admin_set_order_status(uuid, text) from public, anon;
revoke all on function public.admin_set_order_payment_status(uuid, text) from public, anon;

grant execute on function public.create_guest_order_with_access(jsonb, text) to anon, authenticated;
grant execute on function public.list_guest_orders(text) to anon, authenticated;
grant execute on function public.claim_guest_order(text, text, text) to anon, authenticated;
grant execute on function public.track_guest_order(text, text) to anon, authenticated;
grant execute on function public.cancel_guest_order(text, text) to anon, authenticated;
grant execute on function public.admin_set_order_status(uuid, text) to authenticated;
grant execute on function public.admin_set_order_payment_status(uuid, text) to authenticated;
