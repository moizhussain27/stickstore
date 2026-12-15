-- ════════════════════════════════════════════════════════════════════════════
-- STICKSTORE — A4 / A5 sizes for design posters (data change, Dec 2026)
-- Each design poster becomes one product with two size variants:
--   A4 (keeps the product price, Rs 300) and A5 (Rs 150).
-- Offers apply per size via the "Size" variant option (A4 unlocks A4, A5 unlocks A5).
-- Product slugs (page links) are unchanged. Idempotent: safe to re-run.
-- ════════════════════════════════════════════════════════════════════════════
begin;

-- 1. Existing single variant becomes the A4 size.
update public.product_variants v
   set name = 'A4', options = '{"Size": "A4"}'::jsonb, sort_order = 0
  from public.products p
 where v.product_id = p.id
   and p.slug in ('vegeta-ssj2-a4-poster', 'gohan-vs-cell-a4-poster', 'future-trunks-saga-a4-poster',
                  'saiyan-saga-a4-poster', 'frieza-arc-a4-poster', 'android-saga-a4-poster')
   and not (v.options ? 'Size');

-- 2. Add the A5 size (Rs 150) where missing.
insert into public.product_variants (product_id, name, options, price, sort_order)
select p.id, 'A5', '{"Size": "A5"}'::jsonb, 150, 1
  from public.products p
 where p.slug in ('vegeta-ssj2-a4-poster', 'gohan-vs-cell-a4-poster', 'future-trunks-saga-a4-poster',
                  'saiyan-saga-a4-poster', 'frieza-arc-a4-poster', 'android-saga-a4-poster')
   and not exists (select 1 from public.product_variants v where v.product_id = p.id and v.options->>'Size' = 'A5');

insert into public.inventory (variant_id, track_stock, quantity)
select v.id, false, 0
  from public.product_variants v
 where v.options->>'Size' = 'A5'
   and not exists (select 1 from public.inventory i where i.variant_id = v.id);

-- 3. Names no longer say "A4"; offer group becomes size-neutral.
update public.products
   set name = replace(name, ' — A4 Poster', ' Poster'), promo_group = 'poster'
 where slug in ('vegeta-ssj2-a4-poster', 'gohan-vs-cell-a4-poster', 'future-trunks-saga-a4-poster',
                'saiyan-saga-a4-poster', 'frieza-arc-a4-poster', 'android-saga-a4-poster');

-- 4. Mix & match: the generic A4 / A5 Poster products join the same offer groups.
update public.product_variants v
   set name = case p.slug when 'a4-poster' then 'A4' else 'A5' end,
       options = v.options || jsonb_build_object('Size', case p.slug when 'a4-poster' then 'A4' else 'A5' end)
  from public.products p
 where v.product_id = p.id and p.slug in ('a4-poster', 'a5-poster') and not (v.options ? 'Size');
update public.products set promo_group = 'poster' where slug in ('a4-poster', 'a5-poster');

commit;
