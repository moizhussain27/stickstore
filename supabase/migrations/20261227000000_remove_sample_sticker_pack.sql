-- Take the starter "Sticker Pack" sample off the store (owner's ask, 2026-12-21), and make sure the
-- blank custom keychain stays off. Nothing is deleted; set is_active back to true to undo.

update public.products
set is_active = false
where slug in ('sticker-pack', 'keychain-pvc-card');

select slug, is_active from public.products
where slug in ('sticker-pack', 'keychain-pvc-card')
order by slug;
