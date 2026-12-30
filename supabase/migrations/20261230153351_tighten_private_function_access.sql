-- Keep private implementation functions inaccessible to client roles.
-- Public RPC wrappers below execute as their trusted postgres owner and use
-- fully-qualified object names with an empty search_path.
create or replace function public.create_guest_order_with_access(p_order jsonb, p_access_token text)
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select private.create_guest_order_with_access(p_order, p_access_token);
$function$;

create or replace function public.list_guest_orders(p_access_token text)
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select private.list_guest_orders(p_access_token);
$function$;

create or replace function public.claim_guest_order(p_order_number text, p_phone text, p_access_token text)
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select private.claim_guest_order(p_order_number, p_phone, p_access_token);
$function$;

create or replace function public.track_guest_order(p_order_number text, p_phone text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $function$
  select private.track_guest_order(p_order_number, p_phone);
$function$;

create or replace function public.cancel_guest_order(p_order_number text, p_access_token text)
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select private.cancel_guest_order(p_order_number, p_access_token);
$function$;

create or replace function public.admin_set_order_status(p_order_id uuid, p_status text)
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select private.admin_set_order_status(p_order_id, p_status);
$function$;

create or replace function public.admin_set_order_payment_status(p_order_id uuid, p_payment_status text)
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select private.admin_set_order_payment_status(p_order_id, p_payment_status);
$function$;

-- The RLS policies use private.is_admin() for authenticated admin checks,
-- so keep that single helper callable by authenticated users.
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_admin() to authenticated;

-- Anonymous clients do not need direct schema access; the public RPC wrappers
-- above are the only guest-facing entry points.
revoke usage on schema private from anon;

-- Explicitly define the intended public RPC surface.
revoke all on function public.create_guest_order_with_access(jsonb, text) from public, anon, authenticated;
revoke all on function public.list_guest_orders(text) from public, anon, authenticated;
revoke all on function public.claim_guest_order(text, text, text) from public, anon, authenticated;
revoke all on function public.track_guest_order(text, text) from public, anon, authenticated;
revoke all on function public.cancel_guest_order(text, text) from public, anon, authenticated;
revoke all on function public.admin_set_order_status(uuid, text) from public, anon, authenticated;
revoke all on function public.admin_set_order_payment_status(uuid, text) from public, anon, authenticated;

grant execute on function public.create_guest_order_with_access(jsonb, text) to anon, authenticated, service_role;
grant execute on function public.list_guest_orders(text) to anon, authenticated, service_role;
grant execute on function public.claim_guest_order(text, text, text) to anon, authenticated, service_role;
grant execute on function public.track_guest_order(text, text) to anon, authenticated, service_role;
grant execute on function public.cancel_guest_order(text, text) to anon, authenticated, service_role;
grant execute on function public.admin_set_order_status(uuid, text) to authenticated, service_role;
grant execute on function public.admin_set_order_payment_status(uuid, text) to authenticated, service_role;
