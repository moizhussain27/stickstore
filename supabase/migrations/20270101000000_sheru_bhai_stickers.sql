-- Sheru Bhai laminated sticker sheet: 5 stickers, Rs 100 each, in the "Any 5 Stickers for Rs 400" offer.
-- Run it after the site with /images/stickers/sheru-bhai-laminated-sticker-sheet/ is live. Safe to run twice.
begin;

insert into public.products (category_id, slug, name, tagline, description, base_price, promo_group, sort_order)
select c.id, 'sheru-bhai-laminated-sticker-sheet', 'Sheru Bhai Laminated Sticker Sheet', 'Laminated. Rs 100 a sticker.',
  'Five laminated die-cut Sheru Bhai stickers. Pick the ones you like for Rs 100 each, or any 5 from any sheets for Rs 400.',
  100, 'sticker', 99
from public.categories c where c.slug = 'sticker-packs'
on conflict (slug) do nothing;

create temp table sheru (n int, name text, file text) on commit drop;
insert into sheru values
  (0, 'Boss Sheru', 'boss-sheru'),
  (1, 'Street Sheru', 'street-sheru'),
  (2, 'Sheru Portrait', 'sheru-portrait'),
  (3, 'Black Gold Sheru', 'black-gold-sheru'),
  (4, 'Sheru Bhai Name', 'sheru-bhai-name');

insert into public.product_variants (product_id, name, sku, options, sort_order)
select p.id, t.name, 'STK-SHERU-BHAI-LAMINATED-STICKER-SHEET-' || (t.n + 1), jsonb_build_object('Sticker', t.name), t.n
from sheru t, public.products p where p.slug = 'sheru-bhai-laminated-sticker-sheet'
on conflict (sku) do nothing;

insert into public.inventory (variant_id, track_stock, quantity)
select id, false, 0 from public.product_variants where sku like 'STK-SHERU-BHAI-LAMINATED-STICKER-SHEET-%'
on conflict (variant_id) do nothing;

insert into public.product_images (product_id, url, alt, sort_order)
select p.id, '/images/stickers/' || p.slug || '/' || i.file || '.webp', i.alt, i.n
from public.products p, (
  values ('sheet', 'The whole sheet', 0), ('laptop', 'Stuck on a laptop and a phone', 1),
         ('bottle', 'Stuck on a water bottle', 2), ('bike', 'Stuck on a bike tank', 3)
  union all select file, name, n + 4 from sheru
) i(file, alt, n)
where p.slug = 'sheru-bhai-laminated-sticker-sheet'
  and not exists (select 1 from public.product_images x where x.product_id = p.id
    and x.url = '/images/stickers/' || p.slug || '/' || i.file || '.webp');

insert into public.product_collections (product_id, collection_id)
select p.id, c.id from public.products p, public.collections c
where p.slug = 'sheru-bhai-laminated-sticker-sheet' and c.slug = 'cartoon'
on conflict do nothing;

insert into public.promotion_products (promotion_id, product_id)
select pr.id, p.id from public.promotions pr, public.products p
where pr.name = 'Any 5 Stickers for Rs 400' and p.slug = 'sheru-bhai-laminated-sticker-sheet'
on conflict do nothing;

commit;

select p.name,
  (select count(*) from public.product_variants v where v.product_id = p.id) as stickers,
  (select count(*) from public.product_images i where i.product_id = p.id) as pictures,
  (select count(*) from public.promotion_products pp where pp.product_id = p.id) as in_offer
from public.products p where p.slug = 'sheru-bhai-laminated-sticker-sheet';
