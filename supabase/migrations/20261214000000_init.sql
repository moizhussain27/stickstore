-- ════════════════════════════════════════════════════════════════════════════
-- Paper Riot — initial schema
-- Catalogue is publicly readable (active rows only). Orders/customers are
-- admin-only; orders are inserted exclusively via place_order() by the server
-- using the service role, after server-side price + promotion calculation.
-- ════════════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

create type public.order_status as enum
  ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled');

-- ─── helpers ────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ─── admins ─────────────────────────────────────────────────────────────────
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- ─── catalogue ──────────────────────────────────────────────────────────────
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null check (length(name) between 1 and 120),
  description text,
  image_url   text,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.products (
  id               uuid primary key default gen_random_uuid(),
  category_id      uuid not null references public.categories (id) on delete restrict,
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name             text not null check (length(name) between 1 and 160),
  tagline          text,
  description      text,
  base_price       numeric(12, 2) check (base_price is null or base_price >= 0),
  compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= 0),
  -- Offer type key: free items are only granted within the same group.
  promo_group      text check (promo_group is null or promo_group ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  is_customizable  boolean not null default false,
  is_featured      boolean not null default false,
  is_bestseller    boolean not null default false,
  is_active        boolean not null default true,
  sort_order       int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index products_category_idx on public.products (category_id);
create index products_active_idx on public.products (is_active, sort_order);

create table public.product_variants (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  name       text not null check (length(name) between 1 and 160),
  sku        text unique,
  options    jsonb not null default '{}'::jsonb check (jsonb_typeof(options) = 'object'),
  price      numeric(12, 2) check (price is null or price >= 0), -- null → product.base_price
  sort_order int not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index product_variants_product_idx on public.product_variants (product_id);

create table public.inventory (
  variant_id  uuid primary key references public.product_variants (id) on delete cascade,
  track_stock boolean not null default false, -- false = made to order / unlimited
  quantity    int not null default 0 check (quantity >= 0),
  updated_at  timestamptz not null default now()
);

create table public.product_images (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products (id) on delete cascade,
  url          text not null,
  storage_path text, -- set when uploaded to the product-images bucket
  alt          text,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id, sort_order);

-- ─── promotions ─────────────────────────────────────────────────────────────
create table public.promotions (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  description   text,
  buy_quantity  int not null check (buy_quantity > 0),
  free_quantity int not null check (free_quantity > 0),
  is_active     boolean not null default true,
  starts_at     timestamptz,
  ends_at       timestamptz,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table public.promotion_products (
  promotion_id uuid not null references public.promotions (id) on delete cascade,
  product_id   uuid not null references public.products (id) on delete cascade,
  primary key (promotion_id, product_id)
);
create index promotion_products_product_idx on public.promotion_products (product_id);

-- ─── settings ───────────────────────────────────────────────────────────────
create table public.store_settings (
  id                      int primary key default 1 check (id = 1),
  shipping_fee            numeric(12, 2) not null default 0 check (shipping_fee >= 0),
  free_shipping_threshold numeric(12, 2) check (free_shipping_threshold is null or free_shipping_threshold >= 0),
  updated_at              timestamptz not null default now()
);
insert into public.store_settings default values;

-- ─── customers & orders ─────────────────────────────────────────────────────
create table public.customers (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null,
  phone      text not null unique,
  whatsapp   text,
  email      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create sequence public.order_number_seq start 10001;

create table public.orders (
  id             uuid primary key default gen_random_uuid(),
  order_number   text not null unique default ('PR-' || nextval('public.order_number_seq')),
  customer_id    uuid references public.customers (id) on delete set null,
  status         public.order_status not null default 'pending',
  payment_method text not null default 'cod' check (payment_method in ('cod')),
  customer_name  text not null,
  phone          text not null,
  whatsapp       text,
  email          text,
  address        text not null,
  city           text not null,
  postal_code    text,
  notes          text,
  subtotal       numeric(12, 2) not null check (subtotal >= 0),
  discount_total numeric(12, 2) not null default 0 check (discount_total >= 0),
  shipping_total numeric(12, 2) not null default 0 check (shipping_total >= 0),
  total          numeric(12, 2) not null check (total >= 0),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index orders_status_idx on public.orders (status);
create index orders_created_idx on public.orders (created_at desc);
create index orders_phone_idx on public.orders (phone);

create table public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders (id) on delete cascade,
  product_id    uuid references public.products (id) on delete set null,
  variant_id    uuid references public.product_variants (id) on delete set null,
  product_name  text not null, -- snapshots: survive later catalogue edits
  variant_name  text,
  promo_group   text,
  unit_price    numeric(12, 2) not null check (unit_price >= 0),
  quantity      int not null check (quantity > 0),
  free_quantity int not null default 0 check (free_quantity >= 0 and free_quantity <= quantity),
  line_total    numeric(12, 2) not null check (line_total >= 0),
  customization jsonb,
  created_at    timestamptz not null default now()
);
create index order_items_order_idx on public.order_items (order_id);

-- ─── updated_at triggers ────────────────────────────────────────────────────
do $$
declare t text;
begin
  foreach t in array array['categories','products','product_variants','inventory',
                           'promotions','store_settings','customers','orders']
  loop
    execute format(
      'create trigger %I_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ════════════════════════════════════════════════════════════════════════════
-- Row Level Security
-- ════════════════════════════════════════════════════════════════════════════
alter table public.admins             enable row level security;
alter table public.categories         enable row level security;
alter table public.products           enable row level security;
alter table public.product_variants   enable row level security;
alter table public.inventory          enable row level security;
alter table public.product_images     enable row level security;
alter table public.promotions         enable row level security;
alter table public.promotion_products enable row level security;
alter table public.store_settings     enable row level security;
alter table public.customers          enable row level security;
alter table public.orders             enable row level security;
alter table public.order_items        enable row level security;

-- admins: a user may only see their own membership row; no client writes.
create policy "admins: read own" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- Public catalogue reads (active rows), admin full access.
create policy "categories: public read" on public.categories
  for select using (is_active or (select public.is_admin()));
create policy "categories: admin write" on public.categories
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "products: public read" on public.products
  for select using (is_active or (select public.is_admin()));
create policy "products: admin write" on public.products
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "variants: public read" on public.product_variants
  for select using (is_active or (select public.is_admin()));
create policy "variants: admin write" on public.product_variants
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "inventory: public read" on public.inventory for select using (true);
create policy "inventory: admin write" on public.inventory
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "images: public read" on public.product_images for select using (true);
create policy "images: admin write" on public.product_images
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "promotions: public read" on public.promotions
  for select using (is_active or (select public.is_admin()));
create policy "promotions: admin write" on public.promotions
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "promotion_products: public read" on public.promotion_products for select using (true);
create policy "promotion_products: admin write" on public.promotion_products
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "settings: public read" on public.store_settings for select using (true);
create policy "settings: admin update" on public.store_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Private data: admins only. No insert policies → only the service role can insert.
create policy "customers: admin read" on public.customers
  for select to authenticated using ((select public.is_admin()));
create policy "customers: admin update" on public.customers
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "orders: admin read" on public.orders
  for select to authenticated using ((select public.is_admin()));
create policy "orders: admin update" on public.orders
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "order_items: admin read" on public.order_items
  for select to authenticated using ((select public.is_admin()));

-- ════════════════════════════════════════════════════════════════════════════
-- place_order: atomic order creation (customer upsert + stock check/decrement +
-- order + items). Receives lines ALREADY priced by the server's promotion engine.
-- Executable by service_role only.
-- ════════════════════════════════════════════════════════════════════════════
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
                             shipping_total, total)
  values (v_customer_id, p_order->>'customer_name', p_order->>'phone',
          nullif(p_order->>'whatsapp', ''), nullif(p_order->>'email', ''),
          p_order->>'address', p_order->>'city', nullif(p_order->>'postal_code', ''),
          nullif(p_order->>'notes', ''),
          (p_order->>'subtotal')::numeric, (p_order->>'discount_total')::numeric,
          (p_order->>'shipping_total')::numeric, (p_order->>'total')::numeric)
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

-- ════════════════════════════════════════════════════════════════════════════
-- Storage: product images (public read, admin write)
-- ════════════════════════════════════════════════════════════════════════════
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product-images: public read" on storage.objects
  for select using (bucket_id = 'product-images');
create policy "product-images: admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and (select public.is_admin()));
create policy "product-images: admin update" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));
create policy "product-images: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));
