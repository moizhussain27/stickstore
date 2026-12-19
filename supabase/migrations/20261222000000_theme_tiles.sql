-- Order of the "Shop by theme" tiles, and the new Cars poster.
-- Safe to run more than once: it only changes the original order and the old Cars picture,
-- so anything set later in Admin stays.

update public.collections c
set sort_order = n.sort_order
from (values ('anime', 0), ('marvel', 1), ('dc', 2), ('cars', 3), ('sports', 4), ('islamic', 5), ('aesthetic', 6))
  as n(slug, sort_order)
where c.slug = n.slug
  and c.parent_id is null
  and (select o.sort_order from public.collections o where o.slug = 'cars') = 0;

-- With no picture of its own, Cars uses the poster that ships with the site.
update public.collections
set image_url = null
where slug = 'cars'
  and image_url like '%6160101e-4897-401c-9d84-c7abbda5a0e3%';
