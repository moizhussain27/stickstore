-- Name slips: 16 sheets, 17 slips each, Rs 200 a sheet, in their own category (menu: Stickers > Name Slips).
-- Any 5 sheets cost Rs 900: the site works that price out from promo_group 'name-slip', so there is no offer row.
-- Run it after the site with /images/name-slips/ is live. Safe to run more than once: a price, name or
-- picture changed later in Admin is kept.

begin;

insert into public.categories (slug, name, description, image_url, sort_order) values
  ('name-slips', 'Name Slips', '17 slips on a sheet for books and copies. Rs 200 a sheet, or any 5 for Rs 900.', '/images/name-slips/naruto/copies.webp', 6)
on conflict (slug) do nothing;

create temp table slips (n int, file text, name text) on commit drop;
insert into slips values
  (0, 'naruto', 'Naruto'),
  (1, 'one-piece', 'One Piece'),
  (2, 'jujutsu-kaisen', 'Jujutsu Kaisen'),
  (3, 'demon-slayer', 'Demon Slayer'),
  (4, 'dragon-ball-z', 'Dragon Ball Z'),
  (5, 'dragon-ball-super', 'Dragon Ball Super'),
  (6, 'dragon-ball-daima', 'Dragon Ball Daima'),
  (7, 'attack-on-titan', 'Attack on Titan'),
  (8, 'bleach', 'Bleach'),
  (9, 'chainsaw-man', 'Chainsaw Man'),
  (10, 'jojo', 'JoJo'),
  (11, 'anime-girls', 'Anime Girls'),
  (12, 'anime-mix-1', 'Anime Mix 1'),
  (13, 'anime-mix-2', 'Anime Mix 2'),
  (14, 'cartoon-and-superheroes', 'Cartoon and Superheroes'),
  (15, 'brainrot', 'Brainrot');

create temp table slip_themes (file text, theme text) on commit drop;
insert into slip_themes values
  ('naruto', 'naruto'),
  ('one-piece', 'one-piece'),
  ('jujutsu-kaisen', 'jujutsu-kaisen'),
  ('demon-slayer', 'anime'),
  ('dragon-ball-z', 'dragon-ball'),
  ('dragon-ball-super', 'dragon-ball'),
  ('dragon-ball-daima', 'dragon-ball'),
  ('attack-on-titan', 'anime'),
  ('bleach', 'anime'),
  ('chainsaw-man', 'anime'),
  ('jojo', 'anime'),
  ('anime-girls', 'anime'),
  ('anime-mix-1', 'anime'),
  ('anime-mix-2', 'anime'),
  ('cartoon-and-superheroes', 'cartoon'),
  ('cartoon-and-superheroes', 'marvel'),
  ('cartoon-and-superheroes', 'dc'),
  ('brainrot', 'cartoon');

insert into public.products (category_id, slug, name, tagline, description, base_price, promo_group, sort_order)
select c.id, s.file || '-name-slips', s.name || ' Name Slips', '17 name slips on one A4 sheet.',
  'One A4 sticker sheet with 17 slips, each with room for a name, class and subject. Not laminated, so you can write on it with a pen.',
  200, 'name-slip', 200 + s.n
from slips s, public.categories c where c.slug = 'name-slips'
on conflict (slug) do nothing;

insert into public.product_variants (product_id, name, sku, options, sort_order)
select p.id, 'Sheet of 17', 'NS-' || upper(s.file), '{}'::jsonb, 0
from slips s join public.products p on p.slug = s.file || '-name-slips'
on conflict (sku) do nothing;

-- Printed to order, so there is no stock count to run out.
insert into public.inventory (variant_id, track_stock, quantity)
select v.id, false, 0 from public.product_variants v join slips s on v.sku = 'NS-' || upper(s.file)
on conflict (variant_id) do nothing;

insert into public.product_images (product_id, url, alt, sort_order)
select p.id, '/images/name-slips/' || s.file || '/' || i.file || '.webp', s.name || ' name slips: ' || i.alt, i.n
from slips s join public.products p on p.slug = s.file || '-name-slips',
  (values ('sheet', 'the whole sheet and three of the slips', 0), ('copies', 'on three school copies', 1), ('close', 'close-up on a copy', 2)) i(file, alt, n)
where not exists (select 1 from public.product_images x where x.product_id = p.id
  and x.url = '/images/name-slips/' || s.file || '/' || i.file || '.webp');

insert into public.product_collections (product_id, collection_id)
select p.id, c.id
from slip_themes t join public.products p on p.slug = t.file || '-name-slips' join public.collections c on c.slug = t.theme
on conflict do nothing;

commit;

select count(*) as sheets,
  (select count(*) from public.product_images i join public.products p on p.id = i.product_id where p.promo_group = 'name-slip') as pictures,
  (select count(distinct pc.product_id) from public.product_collections pc join public.products p on p.id = pc.product_id where p.promo_group = 'name-slip') as in_themes
from public.products where promo_group = 'name-slip';
