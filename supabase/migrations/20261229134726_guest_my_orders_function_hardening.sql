
create or replace function private.create_guest_order_with_access(p_order jsonb,p_access_token text)
returns jsonb language plpgsql security definer set search_path=''
as $function$
declare v_result jsonb; v_order_id uuid;
begin
 if p_access_token is null or p_access_token !~ '^[a-f0-9]{64}$' then raise exception 'Invalid browser access token'; end if;
 v_result:=private.create_guest_order(p_order);
 v_order_id:=(v_result->>'order_id')::uuid;
 insert into private.guest_order_access(order_id,token_hash)
 values(v_order_id,extensions.digest(convert_to(p_access_token,'UTF8'),'sha256')) on conflict do nothing;
 return v_result-'order_id';
end;
$function$;

create or replace function private.list_guest_orders(p_access_token text)
returns jsonb language plpgsql stable security definer set search_path=''
as $function$
declare v_hash bytea; v_result jsonb;
begin
 if p_access_token is null or p_access_token !~ '^[a-f0-9]{64}$' then return '[]'::jsonb; end if;
 v_hash:=extensions.digest(convert_to(p_access_token,'UTF8'),'sha256');
 select coalesce(jsonb_agg(jsonb_build_object(
  'order_number',o.order_number,'created_at',o.created_at,'status',o.status,
  'payment_status',o.payment_status,'payment_method',o.payment_method,'currency',o.currency,
  'subtotal',o.subtotal,'shipping_fee',o.shipping_fee,'total',o.total,
  'items',coalesce((select jsonb_agg(jsonb_build_object(
   'product_name_en',oi.product_name_en,'product_name_ar',oi.product_name_ar,
   'variant_label',oi.variant_label,'unit_price',oi.unit_price,'quantity',oi.quantity,'line_total',oi.line_total
  ) order by oi.created_at,oi.id) from public.order_items oi where oi.order_id=o.id),'[]'::jsonb)
 ) order by o.created_at desc),'[]'::jsonb) into v_result
 from public.orders o where exists(select 1 from private.guest_order_access a where a.order_id=o.id and a.token_hash=v_hash);
 return v_result;
end;
$function$;

create or replace function private.claim_guest_order(p_order_number text,p_phone text,p_access_token text)
returns jsonb language plpgsql security definer set search_path=''
as $function$
declare v_order_id uuid;
begin
 if p_access_token is null or p_access_token !~ '^[a-f0-9]{64}$'
  or length(regexp_replace(coalesce(p_phone,''),'[^0-9]','','g')) not between 5 and 20
  or length(btrim(coalesce(p_order_number,''))) not between 8 and 80 then return null; end if;
 select o.id into v_order_id from public.orders o
 where upper(btrim(o.order_number))=upper(btrim(p_order_number))
 and regexp_replace(coalesce(o.customer_phone,''),'[^0-9]','','g')=regexp_replace(coalesce(p_phone,''),'[^0-9]','','g') limit 1;
 if v_order_id is null then return null; end if;
 insert into private.guest_order_access(order_id,token_hash)
 values(v_order_id,extensions.digest(convert_to(p_access_token,'UTF8'),'sha256')) on conflict do nothing;
 return public.track_guest_order(p_order_number,p_phone);
end;
$function$;

create or replace function public.create_guest_order_with_access(p_order jsonb,p_access_token text)
returns jsonb language sql security invoker set search_path=''
as $function$ select private.create_guest_order_with_access(p_order,p_access_token); $function$;
create or replace function public.list_guest_orders(p_access_token text)
returns jsonb language sql stable security invoker set search_path=''
as $function$ select private.list_guest_orders(p_access_token); $function$;
create or replace function public.claim_guest_order(p_order_number text,p_phone text,p_access_token text)
returns jsonb language sql security invoker set search_path=''
as $function$ select private.claim_guest_order(p_order_number,p_phone,p_access_token); $function$;

grant usage on schema private to anon,authenticated;
revoke all on function private.create_guest_order_with_access(jsonb,text) from public;
revoke all on function private.list_guest_orders(text) from public;
revoke all on function private.claim_guest_order(text,text,text) from public;
grant execute on function private.create_guest_order_with_access(jsonb,text) to anon,authenticated;
grant execute on function private.list_guest_orders(text) to anon,authenticated;
grant execute on function private.claim_guest_order(text,text,text) to anon,authenticated;
revoke all on function public.create_guest_order_with_access(jsonb,text) from public;
revoke all on function public.list_guest_orders(text) from public;
revoke all on function public.claim_guest_order(text,text,text) from public;
grant execute on function public.create_guest_order_with_access(jsonb,text) to anon,authenticated;
grant execute on function public.list_guest_orders(text) to anon,authenticated;
grant execute on function public.claim_guest_order(text,text,text) to anon,authenticated;
