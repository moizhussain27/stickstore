-- STICKSTORE: admin phone app (2-step login, order notifications, hand-written orders, delete order).
-- Run once in Supabase → SQL Editor, before the website update. Safe to re-run.
begin;

-- Stop here, changing nothing, if this project can't read the login tables used below.
do $$ begin
  perform 1 from auth.sessions limit 1;
  perform 1 from auth.mfa_factors limit 1;
end $$;

-- 1. Admin rights now also need: a login that is still active ("sign out everywhere" works at once),
--    and, once an authenticator app is set up, its 6-digit code. A stolen password alone opens nothing.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
     and exists (select 1 from auth.sessions s
                  where s.id = nullif((select auth.jwt()) ->> 'session_id', '')::uuid
                    and s.user_id = (select auth.uid()))
     and (coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2'
          or not exists (select 1 from auth.mfa_factors f
                          where f.user_id = (select auth.uid()) and f.status = 'verified'));
$$;

-- 2. Phones and browsers that get order notifications, and the keys that sign them.
create table if not exists public.push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  label      text not null default 'Device',
  created_at timestamptz not null default now()
);
create table if not exists public.push_keys (
  id          int primary key default 1 check (id = 1),
  public_key  text not null,
  private_key text not null
);

-- 3. Wrong passwords and codes, so guessing can be stopped. The IP is a keyed hash, never raw.
create table if not exists public.login_attempts (
  id         bigint generated always as identity primary key,
  ip_hash    text not null,
  created_at timestamptz not null default now()
);
create index if not exists login_attempts_time on public.login_attempts (created_at desc);

-- No policies: only the server (service role) can read or write these three.
alter table public.push_subscriptions enable row level security;
alter table public.push_keys          enable row level security;
alter table public.login_attempts     enable row level security;
revoke all on public.push_subscriptions, public.push_keys, public.login_attempts from public, anon, authenticated;
grant all on public.push_subscriptions, public.push_keys, public.login_attempts to service_role;

-- 4. Where an order came from: the website, or typed in by the shop.
alter table public.orders add column if not exists source text not null default 'website'
  check (source in ('website', 'manual'));

-- 5. Delete an order for good. Stock goes back unless it was already cancelled, and the
--    customer's saved details go too when they have no other order.
create or replace function public.admin_delete_order(p_order_id uuid)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_order record;
begin
  if not public.is_admin() then
    raise exception 'NOT_ADMIN' using errcode = '42501';
  end if;
  select order_number, status, customer_id into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if v_order.status <> 'cancelled' then
    update public.inventory i
       set quantity = i.quantity + x.qty
      from (select variant_id, sum(quantity)::int as qty from public.order_items
             where order_id = p_order_id and variant_id is not null group by variant_id) x
     where i.variant_id = x.variant_id and i.track_stock;
  end if;
  delete from public.orders where id = p_order_id;
  delete from public.customers c
   where c.id = v_order.customer_id
     and not exists (select 1 from public.orders o where o.customer_id = c.id);
  return v_order.order_number;
end $$;
revoke all on function public.admin_delete_order(uuid) from public, anon;
grant execute on function public.admin_delete_order(uuid) to authenticated;

commit;

notify pgrst, 'reload schema';

select 'admin app ready' as result;
