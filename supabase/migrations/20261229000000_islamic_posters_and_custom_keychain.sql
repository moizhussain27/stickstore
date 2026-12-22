-- 1. Brings back the custom keychain on /customized (it was switched off on 2026-12-21).
-- 2. Adds 12 Islamic posters (A4 Rs 300, A5 Rs 150) with the same offers as the other posters.
-- Run it after the site with /images/islamic/ is live. Safe to run more than once: a price,
-- name or picture changed later in Admin is kept.

begin;

update public.products
set is_active = true, base_price = coalesce(base_price, 550)
where slug = 'keychain-pvc-card';

-- Laminated costs Rs 700, only where no price was ever set.
update public.product_variants v
set price = 700
from public.products p
where p.id = v.product_id and p.slug = 'keychain-pvc-card' and p.base_price = 550
  and v.price is null and v.options->>'Finish' = 'Laminated';

insert into public.collections (slug, name, description, sort_order) values
  ('islamic', 'Islamic', 'Arabic calligraphy and geometric art.', 3)
on conflict (slug) do nothing;
update public.collections set is_active = true where slug = 'islamic';

create temp table isl (n int, slug text, name text, about text) on commit drop;
insert into isl values
  (0,  'ayat-al-kursi-poster', 'Ayat al-Kursi Poster', 'Ayat al-Kursi (Quran 2:255) in gold on black, inside a geometric frame.'),
  (1,  'bismillah-poster', 'Bismillah Poster', 'Bismillah ir-Rahman ir-Rahim under a cream arch, on emerald and gold geometric tiles.'),
  (2,  'ease-after-hardship-poster', 'Ease After Hardship Poster', 'Quran 94:6, "Indeed, with hardship comes ease", over desert dunes and a crescent moon.'),
  (3,  'hearts-find-rest-poster', 'Hearts Find Rest Kaaba Poster', 'Quran 13:28, "Surely in the remembrance of Allah do hearts find comfort", above the Kaaba.'),
  (4,  'tasbeeh-poster', 'SubhanAllah Alhamdulillah Allahu Akbar Poster', 'The tasbeeh in three bold bands of cream, terracotta and green.'),
  (5,  'allah-calligraphy-poster', 'Allah Calligraphy Poster', 'The name of Allah in silver calligraphy on black.'),
  (6,  'muhammad-calligraphy-poster', 'Muhammad ﷺ Calligraphy Poster', 'The name of the Prophet Muhammad ﷺ in silver calligraphy on black.'),
  (7,  'ali-calligraphy-poster', 'Ali Calligraphy Poster', 'The name Ali in silver calligraphy on black, shaped like a sword.'),
  (8,  'never-lose-trust-in-allah-poster', 'Never Lose Trust in Allah Poster', 'Tawakkul: a footballer in dua before kick-off, in black and white.'),
  (9,  'alhamdulillah-benzema-poster', 'Alhamdulillah Benzema Poster', 'Alhamdulillah, with Benzema pointing to the sky.'),
  (10, 'muhammad-ali-victory-poster', 'Muhammad Ali Victory Poster', 'Quran 8:10, "Victory comes only from Allah", with Muhammad Ali.'),
  (11, 'khabib-always-god-poster', 'Khabib It''s Always God Poster', 'Khabib: it''s never luck, it''s always God.');

insert into public.products (category_id, slug, name, description, base_price, promo_group, sort_order)
select c.id, i.slug, i.name, i.about || ' Glossy, full-colour print in A4 or A5. Free double-sided tape included, so it''s ready to stick up.', 300, 'poster', 200 + i.n
from isl i, public.categories c
where c.slug = 'posters'
on conflict (slug) do nothing;

insert into public.product_variants (product_id, name, sku, options, price, sort_order)
select p.id, z.size, 'ISL-' || lpad((i.n + 1)::text, 2, '0') || '-' || z.size, jsonb_build_object('Size', z.size), z.price, z.n
from isl i join public.products p on p.slug = i.slug, (values ('A4', 300, 0), ('A5', 150, 1)) z(size, price, n)
on conflict (sku) do nothing;

-- Printed to order, so there is no stock count to run out.
insert into public.inventory (variant_id, track_stock, quantity)
select v.id, false, 0
from public.product_variants v join public.products p on p.id = v.product_id join isl i on i.slug = p.slug
on conflict (variant_id) do nothing;

insert into public.product_images (product_id, url, alt, sort_order)
select p.id, '/images/islamic/' || i.slug || '.webp', i.name || ' on a wall', 0
from isl i join public.products p on p.slug = i.slug
where not exists (select 1 from public.product_images x where x.product_id = p.id);

insert into public.product_collections (product_id, collection_id)
select p.id, c.id
from isl i join public.products p on p.slug = i.slug join public.collections c on c.slug = 'islamic'
on conflict do nothing;

-- The same offers as the store's other design posters.
insert into public.promotion_products (promotion_id, product_id)
select pp.promotion_id, p.id
from public.promotion_products pp join public.products ref on ref.id = pp.product_id and ref.slug = 'luffy-gear-5-poster',
     isl i join public.products p on p.slug = i.slug
on conflict do nothing;

commit;

select
  (select count(*) from public.product_collections pc join public.collections c on c.id = pc.collection_id where c.slug = 'islamic') as islamic_posters,
  (select count(*) from public.promotion_products pp join public.products p on p.id = pp.product_id where p.slug = 'ayat-al-kursi-poster') as offers_on_each,
  (select count(*) from public.products p join public.product_variants v on v.product_id = p.id where p.slug = 'keychain-pvc-card' and p.is_active and v.is_active) as custom_keychain_options,
  (select min(coalesce(v.price, p.base_price)) || ' to ' || max(coalesce(v.price, p.base_price)) from public.products p join public.product_variants v on v.product_id = p.id where p.slug = 'keychain-pvc-card') as custom_keychain_prices;
