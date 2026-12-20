-- The coloring book pack becomes 21 single books: Rs 280 each, Rs 270 each from five books on.
-- Run it after the site with /images/coloring-books/ is live. Safe to run more than once, and
-- a price, name or stock changed later in Admin is kept. The old pack is hidden, not deleted.

begin;

create temp table books (n int, title text, file text) on commit drop;
insert into books values
  (0, 'Naruto', 'naruto'),
  (1, 'One Piece', 'one-piece'),
  (2, 'Dragon Ball', 'dragon-ball'),
  (3, 'Demon Slayer', 'demon-slayer'),
  (4, 'Jujutsu Kaisen', 'jujutsu-kaisen'),
  (5, 'Attack on Titan', 'attack-on-titan'),
  (6, 'Hunter x Hunter', 'hunter-x-hunter'),
  (7, 'Bleach', 'bleach'),
  (8, 'Black Clover', 'black-clover'),
  (9, 'Blue Lock', 'blue-lock'),
  (10, 'Dr. Stone', 'dr-stone'),
  (11, 'Death Note', 'death-note'),
  (12, 'Spy x Family', 'spy-x-family'),
  (13, 'Tokyo Revengers', 'tokyo-revengers'),
  (14, 'Anime Girls 1', 'anime-girls-1'),
  (15, 'Anime Girls 2', 'anime-girls-2'),
  (16, 'Doraemon', 'doraemon'),
  (17, 'Kuromi', 'kuromi'),
  (18, 'Labubu', 'labubu'),
  (19, 'Cartoon Mix', 'cartoon-mix'),
  (20, 'Free Fire', 'free-fire');

insert into public.product_variants (product_id, name, sku, options, sort_order)
select p.id, b.title, 'CB-' || upper(b.file), jsonb_build_object('Book', b.title), b.n
from public.products p, books b
where p.slug = 'coloring-book-pack'
on conflict (sku) do nothing;

-- Printed to order, so there is no stock count to run out.
insert into public.inventory (variant_id, track_stock, quantity)
select v.id, false, 0
from public.product_variants v join books b on v.sku = 'CB-' || upper(b.file)
on conflict (variant_id) do nothing;

-- The first picture is the whole set (shop cards). Each book finds its own by the description.
insert into public.product_images (product_id, url, alt, sort_order)
select p.id, i.url, i.alt, i.n
from public.products p,
  (select '/images/coloring-books/all.webp' url, 'Covers of our coloring books' alt, 0 n
   union all select '/images/coloring-books/' || file || '.webp', title, n + 1 from books) i
where p.slug = 'coloring-book-pack'
  and not exists (select 1 from public.product_images x where x.product_id = p.id and x.url = i.url);

-- The first run only: switch the product over from the pack.
update public.product_variants v
set is_active = false
from public.products p
where v.product_id = p.id and p.slug = 'coloring-book-pack'
  and p.promo_group is distinct from 'coloring-book'
  and (v.sku is null or v.sku not in (select 'CB-' || upper(file) from books));

delete from public.product_images i
using public.products p
where i.product_id = p.id and p.slug = 'coloring-book-pack'
  and p.promo_group is distinct from 'coloring-book'
  and i.url not like '/images/coloring-books/%';

update public.categories
set description = 'Pick your characters. Five or more books come with a free color box.',
    image_url = '/images/coloring-books/all.webp'
where slug = 'coloring-books'
  and exists (select 1 from public.products where slug = 'coloring-book-pack' and promo_group is distinct from 'coloring-book');

update public.products
set name = 'Coloring Books',
    tagline = 'Pick your characters.',
    description = 'Choose one or more. Mix the characters however you like.',
    base_price = 280,
    compare_at_price = null,
    promo_group = 'coloring-book',
    updated_at = now()
where slug = 'coloring-book-pack' and promo_group is distinct from 'coloring-book';

commit;

select p.name, p.base_price, p.promo_group,
  (select count(*) from public.product_variants v where v.product_id = p.id and v.is_active) as books,
  (select count(*) from public.product_images i where i.product_id = p.id) as pictures
from public.products p where p.slug = 'coloring-book-pack';
