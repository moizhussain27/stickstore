-- STICKSTORE — minimum order, delivery rules and bank transfer. Safe to re-run.
-- Run once in Supabase → SQL Editor, then add your bank details in Admin → Settings.
begin;

-- 1. Order rules + bank details (shown to customers who choose bank transfer).
alter table public.store_settings
  add column if not exists min_order_total numeric(12, 2) not null default 900 check (min_order_total >= 0),
  add column if not exists bank_transfer_free_threshold numeric(12, 2) default 2000
    check (bank_transfer_free_threshold is null or bank_transfer_free_threshold >= 0),
  add column if not exists bank_name text,
  add column if not exists bank_account_title text,
  add column if not exists bank_account_number text;

-- Rs 250 delivery, free from Rs 5,000. Only fills in the original "never set" values,
-- so running this again can't undo a change made in Admin → Settings.
update public.store_settings
   set shipping_fee = 250, free_shipping_threshold = 5000
 where id = 1 and shipping_fee = 0 and free_shipping_threshold is null;

-- 2. Orders can be paid by bank transfer.
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check
  check (payment_method in ('cod', 'bank_transfer'));

-- 3. place_order: unchanged except that it now saves the payment method.
create or replace function public.place_order(p_order jsonb, p_items jsonb)
returns table (order_id uuid, order_number text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_customer_id uuid;
  v_order_id    uuid;
  v_order_no    text;
  v_item        jsonb;
  v_stock       record;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'ORDER_EMPTY';
  end if;

  -- Stock: lock tracked rows, verify, decrement.
  for v_item in select * from jsonb_array_elements(p_items) loop
    select i.track_stock, i.quantity into v_stock
      from public.inventory i
     where i.variant_id = (v_item->>'variant_id')::uuid
       for update;
    if found and v_stock.track_stock then
      if v_stock.quantity < (v_item->>'quantity')::int then
        raise exception 'OUT_OF_STOCK:%', v_item->>'variant_id';
      end if;
      update public.inventory
         set quantity = quantity - (v_item->>'quantity')::int
       where variant_id = (v_item->>'variant_id')::uuid;
    end if;
  end loop;

  insert into public.customers (full_name, phone, whatsapp, email)
  values (p_order->>'customer_name', p_order->>'phone',
          nullif(p_order->>'whatsapp', ''), nullif(p_order->>'email', ''))
  on conflict (phone) do update
     set full_name = excluded.full_name,
         whatsapp  = coalesce(excluded.whatsapp, public.customers.whatsapp),
         email     = coalesce(excluded.email, public.customers.email)
  returning id into v_customer_id;

  insert into public.orders (customer_id, customer_name, phone, whatsapp, email, address,
                             city, postal_code, notes, subtotal, discount_total,
                             shipping_total, total, payment_method)
  values (v_customer_id, p_order->>'customer_name', p_order->>'phone',
          nullif(p_order->>'whatsapp', ''), nullif(p_order->>'email', ''),
          p_order->>'address', p_order->>'city', nullif(p_order->>'postal_code', ''),
          nullif(p_order->>'notes', ''),
          (p_order->>'subtotal')::numeric, (p_order->>'discount_total')::numeric,
          (p_order->>'shipping_total')::numeric, (p_order->>'total')::numeric,
          coalesce(nullif(p_order->>'payment_method', ''), 'cod'))
  returning id, public.orders.order_number into v_order_id, v_order_no;

  insert into public.order_items (order_id, product_id, variant_id, product_name, variant_name,
                                  promo_group, unit_price, quantity, free_quantity,
                                  line_total, customization)
  select v_order_id, (x->>'product_id')::uuid, (x->>'variant_id')::uuid, x->>'product_name',
         x->>'variant_name', x->>'promo_group', (x->>'unit_price')::numeric,
         (x->>'quantity')::int, coalesce((x->>'free_quantity')::int, 0),
         (x->>'line_total')::numeric, x->'customization'
    from jsonb_array_elements(p_items) x;

  return query select v_order_id, v_order_no;
end $$;

revoke all on function public.place_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb) to service_role;

commit;

notify pgrst, 'reload schema';
