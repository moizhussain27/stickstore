-- Show the coloring books in the themes their characters belong to, so they turn up on
-- the Anime, Naruto, One Piece, Dragon Ball, Jujutsu Kaisen and Cartoon pages too.
-- Safe to run again.

insert into public.product_collections (product_id, collection_id)
select p.id, c.id
from public.products p
join public.collections c
  on c.slug in ('anime', 'naruto', 'one-piece', 'dragon-ball', 'jujutsu-kaisen', 'cartoon')
where p.slug = 'coloring-book-pack'
on conflict do nothing;

select c.slug as theme
from public.product_collections pc
join public.collections c on c.id = pc.collection_id
join public.products p on p.id = pc.product_id
where p.slug = 'coloring-book-pack'
order by c.slug;
