-- Take the mix packs and the blank custom keychain off the store (owner's ask, 2026-12-21).
-- Nothing is deleted: the rows are only switched off, so old orders keep their products
-- and setting is_active back to true brings any of them back.

update public.products
set is_active = false
where slug in ('mix-pack-21', 'mix-pack-50', 'mix-pack-100', 'keychain-pvc-card')
   or category_id in (select id from public.categories where slug = 'mix-packs');

update public.categories
set is_active = false
where slug = 'mix-packs';

select
  (select count(*) from public.products where is_active = false
     and (slug in ('mix-pack-21', 'mix-pack-50', 'mix-pack-100', 'keychain-pvc-card')
          or category_id in (select id from public.categories where slug = 'mix-packs'))) as products_hidden,
  (select count(*) from public.categories where slug = 'mix-packs' and is_active = false) as category_hidden;
