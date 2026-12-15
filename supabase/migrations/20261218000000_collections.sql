-- ════════════════════════════════════════════════════════════════════════════
-- STICKSTORE — Themed collections (Shop by theme: Cars, Anime → Dragon Ball …, Sports)
-- Collections sit alongside product categories: a Gohan poster is in the "Posters"
-- category AND the "Anime → Dragon Ball" collection. Run once in Supabase → SQL Editor.
-- Safe to re-run.
-- ════════════════════════════════════════════════════════════════════════════
begin;

create table if not exists public.collections (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid references public.collections (id) on delete cascade,
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null check (length(name) between 1 and 120),
  description text,
  image_url   text,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (parent_id is null or parent_id <> id)
);
create index if not exists collections_parent_idx on public.collections (parent_id, sort_order);

create table if not exists public.product_collections (
  product_id    uuid not null references public.products (id) on delete cascade,
  collection_id uuid not null references public.collections (id) on delete cascade,
  primary key (product_id, collection_id)
);
create index if not exists product_collections_collection_idx on public.product_collections (collection_id);

drop trigger if exists collections_updated_at on public.collections;
create trigger collections_updated_at before update on public.collections
  for each row execute function public.set_updated_at();

alter table public.collections         enable row level security;
alter table public.product_collections enable row level security;

drop policy if exists "collections: public read" on public.collections;
create policy "collections: public read" on public.collections
  for select using (is_active or (select public.is_admin()));
drop policy if exists "collections: admin write" on public.collections;
create policy "collections: admin write" on public.collections
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "product_collections: public read" on public.product_collections;
create policy "product_collections: public read" on public.product_collections for select using (true);
drop policy if exists "product_collections: admin write" on public.product_collections;
create policy "product_collections: admin write" on public.product_collections
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Starter collections.
insert into public.collections (slug, name, description, sort_order) values
  ('cars',   'Cars',   'Supercars, JDM legends and classic rides.', 0),
  ('anime',  'Anime',  'Your favourite series, printed bold.',      1),
  ('sports', 'Sports', 'Cricket, football and the greats.',          2)
on conflict (slug) do nothing;

insert into public.collections (parent_id, slug, name, sort_order)
select a.id, v.slug, v.name, v.sort_order
  from public.collections a,
       (values ('dragon-ball', 'Dragon Ball', 0), ('naruto', 'Naruto', 1), ('one-piece', 'One Piece', 2),
               ('jujutsu-kaisen', 'Jujutsu Kaisen', 3), ('isekai', 'Isekai', 4)) as v (slug, name, sort_order)
 where a.slug = 'anime'
on conflict (slug) do nothing;

-- Tag the existing Dragon Ball designs.
insert into public.product_collections (product_id, collection_id)
select p.id, c.id
  from public.products p
  join public.collections c on c.slug = 'dragon-ball'
 where p.slug in ('vegeta-ssj2-a4-poster', 'gohan-vs-cell-a4-poster', 'future-trunks-saga-a4-poster',
                  'saiyan-saga-a4-poster', 'frieza-arc-a4-poster', 'android-saga-a4-poster',
                  'goku-black-wanted-poster', 'broly-wanted-poster', 'frieza-wanted-poster',
                  'jiren-wanted-poster', 'vegeta-wanted-poster')
on conflict do nothing;

commit;
