-- Adds 6 aesthetic posters (A4 Rs 300, A5 Rs 150) with the same offers as the other posters.
-- Run it after the site with /images/aesthetic/ is live. Safe to run more than once: a price,
-- name or picture changed later in Admin is kept.

begin;

insert into public.collections (slug, name, description, sort_order) values
  ('aesthetic', 'Aesthetic', 'Soft colours, flowers and good moods.', 7)
on conflict (slug) do nothing;

create temp table aes (n int, slug text, name text, about text) on commit drop;
insert into aes values
  (0, 'aura-this-too-shall-pass-poster', 'This Too Shall Pass Aura Poster', 'A warm orange and pink aura glow with the words "this too shall pass".'),
  (1, 'sea-view-karachi-poster', 'Sea View Karachi Poster', 'A retro sunset over the waves at Sea View, Karachi.'),
  (2, 'checkered-daisies-poster', 'Checkered Daisies Poster', 'Big white daisies on a pink and cream check.'),
  (3, 'garden-cut-outs-poster', 'Garden Cut-Outs Poster', 'Bold leaf shapes in coral, blue, yellow, pink and green, in a paper cut-out style.'),
  (4, 'chai-first-poster', 'Chai First Poster', 'A steaming cup of doodh patti and the words "Chai first, then we talk".'),
  (5, 'dream-loud-moon-poster', 'Dream Loud Moon Poster', 'A full moon over soft clouds with the words "dream loud".');

insert into public.products (category_id, slug, name, description, base_price, promo_group, sort_order)
select c.id, a.slug, a.name, a.about || ' Glossy, full-colour print in A4 or A5. Free double-sided tape included, so it''s ready to stick up.', 300, 'poster', 220 + a.n
from aes a, public.categories c
where c.slug = 'posters'
on conflict (slug) do nothing;

insert into public.product_variants (product_id, name, sku, options, price, sort_order)
select p.id, z.size, 'AEP-' || lpad((a.n + 1)::text, 2, '0') || '-' || z.size, jsonb_build_object('Size', z.size), z.price, z.n
from aes a join public.products p on p.slug = a.slug, (values ('A4', 300, 0), ('A5', 150, 1)) z(size, price, n)
on conflict (sku) do nothing;

-- Printed to order, so there is no stock count to run out.
insert into public.inventory (variant_id, track_stock, quantity)
select v.id, false, 0
from public.product_variants v join public.products p on p.id = v.product_id join aes a on a.slug = p.slug
on conflict (variant_id) do nothing;

insert into public.product_images (product_id, url, alt, sort_order)
select p.id, '/images/aesthetic/' || a.slug || '.webp', a.name || ' on a wall', 0
from aes a join public.products p on p.slug = a.slug
where not exists (select 1 from public.product_images x where x.product_id = p.id);

insert into public.product_collections (product_id, collection_id)
select p.id, c.id
from aes a join public.products p on p.slug = a.slug join public.collections c on c.slug = 'aesthetic'
on conflict do nothing;

-- The same offers as the store's other design posters.
insert into public.promotion_products (promotion_id, product_id)
select pp.promotion_id, p.id
from public.promotion_products pp join public.products ref on ref.id = pp.product_id and ref.slug = 'luffy-gear-5-poster',
     aes a join public.products p on p.slug = a.slug
on conflict do nothing;

commit;
