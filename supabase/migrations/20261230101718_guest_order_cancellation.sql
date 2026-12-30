-- Guest customers can cancel an order only while it is pending or confirmed.
-- The browser access token is stored as a SHA-256 hash; inventory is restored
-- in the same transaction as the status change while the order row is locked.

create or replace function private.cancel_guest_order(p_order_number text, p_access_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_order_id uuid;
  v_order_status text;
  v_hash bytea;
  v_item record;
begin
  if p_access_token is null or p_access_token !~ '^[a-f0-9]{64}$'
     or length(btrim(coalesce(p_order_number, ''))) not between 8 and 80 then
    return jsonb_build_object('success', false, 'reason', 'invalid_access');
  end if;

  v_hash := extensions.digest(convert_to(p_access_token, 'UTF8'), 'sha256');

  select o.id, o.status
    into v_order_id, v_order_status
  from public.orders o
  where upper(btrim(o.order_number)) = upper(btrim(p_order_number))
    and exists (
      select 1
      from private.guest_order_access a
      where a.order_id = o.id
        and a.token_hash = v_hash
    )
  for update of o;

  if not found then
    return jsonb_build_object('success', false, 'reason', 'invalid_access');
  end if;

  if v_order_status = 'cancelled' then
    return jsonb_build_object(
      'success', true,
      'already_cancelled', true,
      'order_number', btrim(p_order_number),
      'status', 'cancelled'
    );
  end if;

  if v_order_status not in ('pending', 'confirmed') then
    return jsonb_build_object(
      'success', false,
      'reason', 'not_cancellable',
      'status', v_order_status
    );
  end if;

  for v_item in
    select variant_id, quantity
    from public.order_items
    where order_id = v_order_id
      and variant_id is not null
  loop
    update public.product_variants
    set stock_quantity = stock_quantity + v_item.quantity,
        updated_at = now()
    where id = v_item.variant_id;
  end loop;

  update public.orders
  set status = 'cancelled',
      updated_at = now()
  where id = v_order_id;

  return jsonb_build_object(
    'success', true,
    'order_number', btrim(p_order_number),
    'old_status', v_order_status,
    'status', 'cancelled'
  );
end;
$function$;

create or replace function public.cancel_guest_order(p_order_number text, p_access_token text)
returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.cancel_guest_order(p_order_number, p_access_token);
$function$;

grant usage on schema private to anon, authenticated;
revoke all on function private.cancel_guest_order(text, text) from public;
grant execute on function private.cancel_guest_order(text, text) to anon, authenticated;
revoke all on function public.cancel_guest_order(text, text) from public;
grant execute on function public.cancel_guest_order(text, text) to anon, authenticated;
