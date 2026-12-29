
create or replace function private.track_guest_order(p_order_number text,p_phone text)
returns jsonb language sql stable security definer set search_path=''
as $function$
 select jsonb_build_object(
  'order_number',o.order_number,'created_at',o.created_at,'status',o.status,
  'payment_status',o.payment_status,'payment_method',o.payment_method,'currency',o.currency,
  'subtotal',o.subtotal,'shipping_fee',o.shipping_fee,'total',o.total,
  'items',coalesce((select jsonb_agg(jsonb_build_object(
   'product_name_en',oi.product_name_en,'product_name_ar',oi.product_name_ar,
   'variant_label',oi.variant_label,'unit_price',oi.unit_price,'quantity',oi.quantity,'line_total',oi.line_total
  ) order by oi.created_at,oi.id) from public.order_items oi where oi.order_id=o.id),'[]'::jsonb)
 ) from public.orders o
 where upper(btrim(coalesce(p_order_number,'')))=upper(btrim(o.order_number))
 and length(regexp_replace(coalesce(p_phone,''),'[^0-9]','','g')) between 5 and 20
 and regexp_replace(coalesce(o.customer_phone,''),'[^0-9]','','g')=regexp_replace(coalesce(p_phone,''),'[^0-9]','','g')
 limit 1;
$function$;
create or replace function public.track_guest_order(p_order_number text,p_phone text)
returns jsonb language sql stable security invoker set search_path=''
as $function$ select private.track_guest_order(p_order_number,p_phone); $function$;
grant usage on schema private to anon,authenticated;
revoke all on function private.track_guest_order(text,text) from public;
grant execute on function private.track_guest_order(text,text) to anon,authenticated;
revoke all on function public.track_guest_order(text,text) from public;
grant execute on function public.track_guest_order(text,text) to anon,authenticated;
