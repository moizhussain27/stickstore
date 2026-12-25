-- Keychains / PVC cards come only with or without a chain. The laminated ones are switched off
-- (not deleted, so old orders keep their link) and the others drop "Normal" from their name.
-- Prices don't change. Safe to run more than once.

begin;

update public.product_variants v
set is_active = false
from public.products p
where p.id = v.product_id and p.promo_group = 'keychain'
  and v.options->>'Finish' = 'Laminated';

update public.product_variants v
set name = v.options->>'Chain', options = v.options - 'Finish'
from public.products p
where p.id = v.product_id and p.promo_group = 'keychain'
  and v.options->>'Finish' = 'Normal' and v.options ? 'Chain';

update public.categories
set description = 'Pocket-sized prints. With or without chain.'
where slug = 'keychains-pvc-cards' and description ilike '%laminated%';

update public.products
set description = 'Sturdy PVC card printed both sides. Choose with or without a ball chain.'
where slug = 'keychain-pvc-card' and description ilike '%laminated%';

commit;

select
  (select count(distinct p.id) from public.products p join public.product_variants v on v.product_id = p.id
    where p.promo_group = 'keychain' and p.is_active and v.is_active) as keychains,
  (select string_agg(distinct v.name, ', ' order by v.name) from public.products p join public.product_variants v on v.product_id = p.id
    where p.promo_group = 'keychain' and p.is_active and v.is_active) as options_left,
  (select count(*) from public.products p where p.promo_group = 'keychain' and p.is_active
    and 2 <> (select count(*) from public.product_variants v where v.product_id = p.id and v.is_active)) as keychains_to_check,
  (select count(*) from public.products p left join public.categories c on c.id = p.category_id
    where p.promo_group = 'keychain' and (p.description || coalesce(p.tagline, '') || coalesce(c.description, '')) ilike '%laminated%') as still_says_laminated;
