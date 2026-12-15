-- ════════════════════════════════════════════════════════════════════════════
-- STICKSTORE — Phase 5 admin helpers
-- Run once in Supabase → SQL Editor after 20261214000000_init.sql.
-- Safe to re-run (create or replace).
-- ════════════════════════════════════════════════════════════════════════════

-- Change an order's status atomically, keeping tracked stock correct:
--   → cancelled            : returns the order's units to inventory
--   cancelled → any other  : takes the units again (fails if not enough stock)
create or replace function public.admin_set_order_status(p_order_id uuid, p_status public.order_status)
returns public.order_status
language plpgsql security definer set search_path = '' as $$
declare
  v_old  public.order_status;
  v_item record;
  v_inv  record;
begin
  if not public.is_admin() then
    raise exception 'NOT_ADMIN' using errcode = '42501';
  end if;

  select status into v_old from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if v_old = p_status then
    return v_old;
  end if;

  if p_status = 'cancelled' then
    for v_item in
      select variant_id, sum(quantity)::int as qty
        from public.order_items
       where order_id = p_order_id and variant_id is not null
       group by variant_id
    loop
      update public.inventory
         set quantity = quantity + v_item.qty
       where variant_id = v_item.variant_id and track_stock;
    end loop;
  elsif v_old = 'cancelled' then
    for v_item in
      select variant_id, sum(quantity)::int as qty
        from public.order_items
       where order_id = p_order_id and variant_id is not null
       group by variant_id
    loop
      select track_stock, quantity into v_inv
        from public.inventory where variant_id = v_item.variant_id for update;
      if found and v_inv.track_stock then
        if v_inv.quantity < v_item.qty then
          raise exception 'OUT_OF_STOCK:%', v_item.variant_id;
        end if;
        update public.inventory set quantity = quantity - v_item.qty where variant_id = v_item.variant_id;
      end if;
    end loop;
  end if;

  update public.orders set status = p_status where id = p_order_id;
  return p_status;
end $$;

revoke all on function public.admin_set_order_status(uuid, public.order_status) from public, anon;
grant execute on function public.admin_set_order_status(uuid, public.order_status) to authenticated;

-- Dashboard numbers in one round trip (admins only). Revenue excludes cancelled orders.
create or replace function public.admin_dashboard_stats()
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'NOT_ADMIN' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'total_orders',   (select count(*) from public.orders),
    'revenue',        (select coalesce(sum(total), 0) from public.orders where status <> 'cancelled'),
    'delivered_revenue', (select coalesce(sum(total), 0) from public.orders where status = 'delivered'),
    'orders_30d',     (select count(*) from public.orders where created_at >= now() - interval '30 days'),
    'revenue_30d',    (select coalesce(sum(total), 0) from public.orders
                        where status <> 'cancelled' and created_at >= now() - interval '30 days'),
    'by_status',      (select coalesce(jsonb_object_agg(status, n), '{}'::jsonb)
                         from (select status, count(*) as n from public.orders group by status) s)
  ) into v_result;
  return v_result;
end $$;

revoke all on function public.admin_dashboard_stats() from public, anon;
grant execute on function public.admin_dashboard_stats() to authenticated;
