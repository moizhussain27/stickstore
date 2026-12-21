-- 31 laminated sticker sheets. Each sheet is one product and each of its 5 stickers is sold on
-- its own for Rs 100. Any 5 stickers, from any sheets, cost Rs 400 (buy 4, get 1 free).
-- Adds the Cartoon and Tech themes. Run it after the site with /images/stickers/ is live.
-- Safe to run more than once: a price, name or picture changed later in Admin is kept.

begin;

insert into public.collections (slug, name, description, sort_order) values
  ('cartoon', 'Cartoon', 'Doraemon, Ben 10, Labubu and more.', 7),
  ('tech',    'Tech',    'For coders, hackers and the tech guy.', 8)
on conflict (slug) do nothing;

create temp table sheets (n int, slug text, name text, theme text) on commit drop;
insert into sheets values
  (0, 'naruto-laminated-sticker-sheet', 'Naruto Laminated Sticker Sheet', 'naruto'),
  (1, 'one-piece-laminated-sticker-sheet', 'One Piece Laminated Sticker Sheet', 'one-piece'),
  (2, 'dragon-ball-z-laminated-sticker-sheet', 'Dragon Ball Z Laminated Sticker Sheet', 'dragon-ball'),
  (3, 'jujutsu-kaisen-laminated-sticker-sheet', 'Jujutsu Kaisen Laminated Sticker Sheet', 'jujutsu-kaisen'),
  (4, 'attack-on-titan-laminated-sticker-sheet', 'Attack on Titan Laminated Sticker Sheet', 'anime'),
  (5, 'hunter-x-hunter-laminated-sticker-sheet', 'Hunter x Hunter Laminated Sticker Sheet', 'anime'),
  (6, 'bleach-laminated-sticker-sheet', 'Bleach Laminated Sticker Sheet', 'anime'),
  (7, 're-zero-laminated-sticker-sheet', 'Re Zero Laminated Sticker Sheet', 'isekai'),
  (8, 'spy-x-family-laminated-sticker-sheet', 'Spy x Family Laminated Sticker Sheet', 'anime'),
  (9, 'messi-laminated-sticker-sheet', 'Messi Laminated Sticker Sheet', 'sports'),
  (10, 'ronaldo-laminated-sticker-sheet', 'Ronaldo Laminated Sticker Sheet', 'sports'),
  (11, 'ronaldo-laminated-sticker-sheet-2', 'Ronaldo Laminated Sticker Sheet 2', 'sports'),
  (12, 'cricket-laminated-sticker-sheet', 'Cricket Laminated Sticker Sheet', 'sports'),
  (13, 'cars-laminated-sticker-sheet-1', 'Cars Laminated Sticker Sheet 1', 'cars'),
  (14, 'cars-laminated-sticker-sheet-2', 'Cars Laminated Sticker Sheet 2', 'cars'),
  (15, 'marvel-laminated-sticker-sheet', 'Marvel Laminated Sticker Sheet', 'marvel'),
  (16, 'spider-man-laminated-sticker-sheet', 'Spider-Man Laminated Sticker Sheet', 'marvel'),
  (17, 'dc-laminated-sticker-sheet', 'DC Laminated Sticker Sheet', 'dc'),
  (18, 'batman-laminated-sticker-sheet', 'Batman Laminated Sticker Sheet', 'dc'),
  (19, 'doraemon-laminated-sticker-sheet', 'Doraemon Laminated Sticker Sheet', 'cartoon'),
  (20, 'ben-10-laminated-sticker-sheet', 'Ben 10 Laminated Sticker Sheet', 'cartoon'),
  (21, 'labubu-laminated-sticker-sheet', 'Labubu Laminated Sticker Sheet', 'cartoon'),
  (22, 'aesthetic-laminated-sticker-sheet-1', 'Aesthetic Laminated Sticker Sheet 1', 'aesthetic'),
  (23, 'aesthetic-laminated-sticker-sheet-2', 'Aesthetic Laminated Sticker Sheet 2', 'aesthetic'),
  (24, 'aesthetic-laminated-sticker-sheet-3', 'Aesthetic Laminated Sticker Sheet 3', 'aesthetic'),
  (25, 'aesthetic-laminated-sticker-sheet-4', 'Aesthetic Laminated Sticker Sheet 4', 'aesthetic'),
  (26, 'aesthetic-laminated-sticker-sheet-5', 'Aesthetic Laminated Sticker Sheet 5', 'aesthetic'),
  (27, 'girly-laminated-sticker-sheet-1', 'Girly Laminated Sticker Sheet 1', 'aesthetic'),
  (28, 'girly-laminated-sticker-sheet-2', 'Girly Laminated Sticker Sheet 2', 'aesthetic'),
  (29, 'techy-laminated-sticker-sheet-1', 'Techy Laminated Sticker Sheet 1', 'tech'),
  (30, 'techy-laminated-sticker-sheet-2', 'Techy Laminated Sticker Sheet 2', 'tech');

create temp table sheet_stickers (sheet text, n int, name text, file text) on commit drop;
insert into sheet_stickers values
  ('naruto-laminated-sticker-sheet', 0, 'Naruto', 'naruto'),
  ('naruto-laminated-sticker-sheet', 1, 'Sasuke', 'sasuke'),
  ('naruto-laminated-sticker-sheet', 2, 'Itachi', 'itachi'),
  ('naruto-laminated-sticker-sheet', 3, 'Minato', 'minato'),
  ('naruto-laminated-sticker-sheet', 4, 'Madara', 'madara'),
  ('one-piece-laminated-sticker-sheet', 0, 'Luffy', 'luffy'),
  ('one-piece-laminated-sticker-sheet', 1, 'Gear 5 Luffy', 'gear-5-luffy'),
  ('one-piece-laminated-sticker-sheet', 2, 'Zoro', 'zoro'),
  ('one-piece-laminated-sticker-sheet', 3, 'Sanji', 'sanji'),
  ('one-piece-laminated-sticker-sheet', 4, 'Trafalgar Law', 'trafalgar-law'),
  ('dragon-ball-z-laminated-sticker-sheet', 0, 'Goku', 'goku'),
  ('dragon-ball-z-laminated-sticker-sheet', 1, 'Super Saiyan Goku', 'super-saiyan-goku'),
  ('dragon-ball-z-laminated-sticker-sheet', 2, 'Vegeta', 'vegeta'),
  ('dragon-ball-z-laminated-sticker-sheet', 3, 'Majin Vegeta', 'majin-vegeta'),
  ('dragon-ball-z-laminated-sticker-sheet', 4, 'Kid Buu', 'kid-buu'),
  ('jujutsu-kaisen-laminated-sticker-sheet', 0, 'Gojo', 'gojo'),
  ('jujutsu-kaisen-laminated-sticker-sheet', 1, 'Sukuna', 'sukuna'),
  ('jujutsu-kaisen-laminated-sticker-sheet', 2, 'Yuji Itadori', 'yuji-itadori'),
  ('jujutsu-kaisen-laminated-sticker-sheet', 3, 'Sukuna Domain', 'sukuna-domain'),
  ('jujutsu-kaisen-laminated-sticker-sheet', 4, 'Chibi Sukuna', 'chibi-sukuna'),
  ('attack-on-titan-laminated-sticker-sheet', 0, 'Levi', 'levi'),
  ('attack-on-titan-laminated-sticker-sheet', 1, 'Levi Action', 'levi-action'),
  ('attack-on-titan-laminated-sticker-sheet', 2, 'Eren', 'eren'),
  ('attack-on-titan-laminated-sticker-sheet', 3, 'Eren Rage', 'eren-rage'),
  ('attack-on-titan-laminated-sticker-sheet', 4, 'Mikasa', 'mikasa'),
  ('hunter-x-hunter-laminated-sticker-sheet', 0, 'Killua', 'killua'),
  ('hunter-x-hunter-laminated-sticker-sheet', 1, 'Gon', 'gon'),
  ('hunter-x-hunter-laminated-sticker-sheet', 2, 'Gon and Killua', 'gon-and-killua'),
  ('hunter-x-hunter-laminated-sticker-sheet', 3, 'Killua Godspeed', 'killua-godspeed'),
  ('hunter-x-hunter-laminated-sticker-sheet', 4, 'Gon Rage', 'gon-rage'),
  ('bleach-laminated-sticker-sheet', 0, 'Ichigo', 'ichigo'),
  ('bleach-laminated-sticker-sheet', 1, 'Ichigo Bankai', 'ichigo-bankai'),
  ('bleach-laminated-sticker-sheet', 2, 'Byakuya', 'byakuya'),
  ('bleach-laminated-sticker-sheet', 3, 'Toshiro', 'toshiro'),
  ('bleach-laminated-sticker-sheet', 4, 'Rukia', 'rukia'),
  ('re-zero-laminated-sticker-sheet', 0, 'Emilia', 'emilia'),
  ('re-zero-laminated-sticker-sheet', 1, 'Rem', 'rem'),
  ('re-zero-laminated-sticker-sheet', 2, 'Ram', 'ram'),
  ('re-zero-laminated-sticker-sheet', 3, 'Rem and Ram', 'rem-and-ram'),
  ('re-zero-laminated-sticker-sheet', 4, 'Chibi Emilia', 'chibi-emilia'),
  ('spy-x-family-laminated-sticker-sheet', 0, 'Forger Family', 'forger-family'),
  ('spy-x-family-laminated-sticker-sheet', 1, 'Loid and Yor', 'loid-and-yor'),
  ('spy-x-family-laminated-sticker-sheet', 2, 'Chibi Forgers', 'chibi-forgers'),
  ('spy-x-family-laminated-sticker-sheet', 3, 'Yor and Anya', 'yor-and-anya'),
  ('spy-x-family-laminated-sticker-sheet', 4, 'Anya and Loid', 'anya-and-loid'),
  ('messi-laminated-sticker-sheet', 0, 'Ronaldo Messi Neymar', 'ronaldo-messi-neymar'),
  ('messi-laminated-sticker-sheet', 1, 'Messi Celebration', 'messi-celebration'),
  ('messi-laminated-sticker-sheet', 2, 'Messi Kick', 'messi-kick'),
  ('messi-laminated-sticker-sheet', 3, 'Messi Smile', 'messi-smile'),
  ('messi-laminated-sticker-sheet', 4, 'Messi Barcelona', 'messi-barcelona'),
  ('ronaldo-laminated-sticker-sheet', 0, 'Ronaldo Siuu', 'ronaldo-siuu'),
  ('ronaldo-laminated-sticker-sheet', 1, 'Ronaldo Portugal Roar', 'ronaldo-portugal-roar'),
  ('ronaldo-laminated-sticker-sheet', 2, 'Ronaldo Bicycle Kick', 'ronaldo-bicycle-kick'),
  ('ronaldo-laminated-sticker-sheet', 3, 'Ronaldo UCL Trophy', 'ronaldo-ucl-trophy'),
  ('ronaldo-laminated-sticker-sheet', 4, 'Ronaldo Al Nassr', 'ronaldo-al-nassr'),
  ('ronaldo-laminated-sticker-sheet-2', 0, 'Ronaldo Portugal Fist', 'ronaldo-portugal-fist'),
  ('ronaldo-laminated-sticker-sheet-2', 1, 'Ronaldo Man United', 'ronaldo-man-united'),
  ('ronaldo-laminated-sticker-sheet-2', 2, 'Ronaldo Madrid Trophy', 'ronaldo-madrid-trophy'),
  ('ronaldo-laminated-sticker-sheet-2', 3, 'Ronaldo Heart', 'ronaldo-heart'),
  ('ronaldo-laminated-sticker-sheet-2', 4, 'Ronaldo Madrid Run', 'ronaldo-madrid-run'),
  ('cricket-laminated-sticker-sheet', 0, 'Babar Azam', 'babar-azam'),
  ('cricket-laminated-sticker-sheet', 1, 'Babar Azam Bat', 'babar-azam-bat'),
  ('cricket-laminated-sticker-sheet', 2, 'Babar Azam Green', 'babar-azam-green'),
  ('cricket-laminated-sticker-sheet', 3, 'Virat Kohli', 'virat-kohli'),
  ('cricket-laminated-sticker-sheet', 4, 'Babar Azam Batting', 'babar-azam-batting'),
  ('cars-laminated-sticker-sheet-1', 0, 'Supra Sun', 'supra-sun'),
  ('cars-laminated-sticker-sheet-1', 1, 'Skyline R34', 'skyline-r34'),
  ('cars-laminated-sticker-sheet-1', 2, 'Supra MK4', 'supra-mk4'),
  ('cars-laminated-sticker-sheet-1', 3, 'GTR Drift', 'gtr-drift'),
  ('cars-laminated-sticker-sheet-1', 4, 'JDM Cherry Blossom', 'jdm-cherry-blossom'),
  ('cars-laminated-sticker-sheet-2', 0, 'Black Supra', 'black-supra'),
  ('cars-laminated-sticker-sheet-2', 1, 'White Supra', 'white-supra'),
  ('cars-laminated-sticker-sheet-2', 2, 'Red Supra', 'red-supra'),
  ('cars-laminated-sticker-sheet-2', 3, 'Supra GR Racing', 'supra-gr-racing'),
  ('cars-laminated-sticker-sheet-2', 4, 'GTR White', 'gtr-white'),
  ('marvel-laminated-sticker-sheet', 0, 'Captain America', 'captain-america'),
  ('marvel-laminated-sticker-sheet', 1, 'Black Panther', 'black-panther'),
  ('marvel-laminated-sticker-sheet', 2, 'Chibi Avengers', 'chibi-avengers'),
  ('marvel-laminated-sticker-sheet', 3, 'Avengers Team', 'avengers-team'),
  ('marvel-laminated-sticker-sheet', 4, 'Iron Man and Captain America', 'iron-man-and-captain-america'),
  ('spider-man-laminated-sticker-sheet', 0, 'Spiderman Crouch', 'spiderman-crouch'),
  ('spider-man-laminated-sticker-sheet', 1, 'Spiderman Swing', 'spiderman-swing'),
  ('spider-man-laminated-sticker-sheet', 2, 'Spiderman Standing', 'spiderman-standing'),
  ('spider-man-laminated-sticker-sheet', 3, 'Spiderman Jump', 'spiderman-jump'),
  ('spider-man-laminated-sticker-sheet', 4, 'Spiderman Web', 'spiderman-web'),
  ('dc-laminated-sticker-sheet', 0, 'Wonder Woman Superman Batman', 'wonder-woman-superman-batman'),
  ('dc-laminated-sticker-sheet', 1, 'Justice League', 'justice-league'),
  ('dc-laminated-sticker-sheet', 2, 'DC Trinity', 'dc-trinity'),
  ('dc-laminated-sticker-sheet', 3, 'Superman and Batman', 'superman-and-batman'),
  ('dc-laminated-sticker-sheet', 4, 'Batman and Robin', 'batman-and-robin'),
  ('batman-laminated-sticker-sheet', 0, 'Batman Dark Knight', 'batman-dark-knight'),
  ('batman-laminated-sticker-sheet', 1, 'Batman Arms Crossed', 'batman-arms-crossed'),
  ('batman-laminated-sticker-sheet', 2, 'Batman Comic', 'batman-comic'),
  ('batman-laminated-sticker-sheet', 3, 'Batman Classic', 'batman-classic'),
  ('batman-laminated-sticker-sheet', 4, 'Batman Shadow', 'batman-shadow'),
  ('doraemon-laminated-sticker-sheet', 0, 'Doraemon', 'doraemon'),
  ('doraemon-laminated-sticker-sheet', 1, 'Doraemon Cowboys', 'doraemon-cowboys'),
  ('doraemon-laminated-sticker-sheet', 2, 'Doraemon and Nobita', 'doraemon-and-nobita'),
  ('doraemon-laminated-sticker-sheet', 3, 'Nobita', 'nobita'),
  ('doraemon-laminated-sticker-sheet', 4, 'Flying Nobita', 'flying-nobita'),
  ('ben-10-laminated-sticker-sheet', 0, 'Ben Tennyson', 'ben-tennyson'),
  ('ben-10-laminated-sticker-sheet', 1, 'Grey Matter', 'grey-matter'),
  ('ben-10-laminated-sticker-sheet', 2, 'Rath', 'rath'),
  ('ben-10-laminated-sticker-sheet', 3, 'Diamondhead', 'diamondhead'),
  ('ben-10-laminated-sticker-sheet', 4, 'Goop', 'goop'),
  ('labubu-laminated-sticker-sheet', 0, 'Pink Labubu', 'pink-labubu'),
  ('labubu-laminated-sticker-sheet', 1, 'Toast Labubu', 'toast-labubu'),
  ('labubu-laminated-sticker-sheet', 2, 'Avocado Labubu', 'avocado-labubu'),
  ('labubu-laminated-sticker-sheet', 3, 'Yellow Labubu', 'yellow-labubu'),
  ('labubu-laminated-sticker-sheet', 4, 'Cream Labubu', 'cream-labubu'),
  ('aesthetic-laminated-sticker-sheet-1', 0, 'This Is Not AI', 'this-is-not-ai'),
  ('aesthetic-laminated-sticker-sheet-1', 1, 'Not Old Vintage', 'not-old-vintage'),
  ('aesthetic-laminated-sticker-sheet-1', 2, 'Good Things Take Time', 'good-things-take-time'),
  ('aesthetic-laminated-sticker-sheet-1', 3, 'Dream', 'dream'),
  ('aesthetic-laminated-sticker-sheet-1', 4, 'Collecting Moments', 'collecting-moments'),
  ('aesthetic-laminated-sticker-sheet-2', 0, 'Beauty Begins', 'beauty-begins'),
  ('aesthetic-laminated-sticker-sheet-2', 1, 'Darkest Night', 'darkest-night'),
  ('aesthetic-laminated-sticker-sheet-2', 2, 'Comfort Zones', 'comfort-zones'),
  ('aesthetic-laminated-sticker-sheet-2', 3, 'Ticket To Anywhere', 'ticket-to-anywhere'),
  ('aesthetic-laminated-sticker-sheet-2', 4, 'Vintage Globe', 'vintage-globe'),
  ('aesthetic-laminated-sticker-sheet-3', 0, 'I Love You', 'i-love-you'),
  ('aesthetic-laminated-sticker-sheet-3', 1, 'Favorite Person', 'favorite-person'),
  ('aesthetic-laminated-sticker-sheet-3', 2, 'Love Yourself', 'love-yourself'),
  ('aesthetic-laminated-sticker-sheet-3', 3, 'Happiness', 'happiness'),
  ('aesthetic-laminated-sticker-sheet-3', 4, 'Romanticize The Stars', 'romanticize-the-stars'),
  ('aesthetic-laminated-sticker-sheet-4', 0, 'Teddy Bear', 'teddy-bear'),
  ('aesthetic-laminated-sticker-sheet-4', 1, 'Pink Cherries', 'pink-cherries'),
  ('aesthetic-laminated-sticker-sheet-4', 2, 'Disco Bow', 'disco-bow'),
  ('aesthetic-laminated-sticker-sheet-4', 3, 'Instant Camera', 'instant-camera'),
  ('aesthetic-laminated-sticker-sheet-4', 4, 'Pink Tulips', 'pink-tulips'),
  ('aesthetic-laminated-sticker-sheet-5', 0, 'Pink Camera', 'pink-camera'),
  ('aesthetic-laminated-sticker-sheet-5', 1, 'Girl Gang', 'girl-gang'),
  ('aesthetic-laminated-sticker-sheet-5', 2, 'Balloon Dog', 'balloon-dog'),
  ('aesthetic-laminated-sticker-sheet-5', 3, 'Cozy Boots', 'cozy-boots'),
  ('aesthetic-laminated-sticker-sheet-5', 4, 'Pink Telephone', 'pink-telephone'),
  ('girly-laminated-sticker-sheet-1', 0, 'Pink Butterfly', 'pink-butterfly'),
  ('girly-laminated-sticker-sheet-1', 1, 'Cherry Bow', 'cherry-bow'),
  ('girly-laminated-sticker-sheet-1', 2, 'Hello Kitty Tulips', 'hello-kitty-tulips'),
  ('girly-laminated-sticker-sheet-1', 3, 'Bow Kitten', 'bow-kitten'),
  ('girly-laminated-sticker-sheet-1', 4, 'Tulip Bouquet', 'tulip-bouquet'),
  ('girly-laminated-sticker-sheet-2', 0, 'Satin Bow', 'satin-bow'),
  ('girly-laminated-sticker-sheet-2', 1, 'Gingham Bow', 'gingham-bow'),
  ('girly-laminated-sticker-sheet-2', 2, 'Soft Pink Bow', 'soft-pink-bow'),
  ('girly-laminated-sticker-sheet-2', 3, 'Burgundy Bow', 'burgundy-bow'),
  ('girly-laminated-sticker-sheet-2', 4, 'Mini Bow', 'mini-bow'),
  ('techy-laminated-sticker-sheet-1', 0, 'Coding Laptop', 'coding-laptop'),
  ('techy-laminated-sticker-sheet-1', 1, 'Just Code It', 'just-code-it'),
  ('techy-laminated-sticker-sheet-1', 2, 'Vibe Coding', 'vibe-coding'),
  ('techy-laminated-sticker-sheet-1', 3, 'Everything Under Ctrl', 'everything-under-ctrl'),
  ('techy-laminated-sticker-sheet-1', 4, 'Hacker Skull', 'hacker-skull'),
  ('techy-laminated-sticker-sheet-2', 0, 'Trust Me Tech Guy', 'trust-me-tech-guy'),
  ('techy-laminated-sticker-sheet-2', 1, 'I Code In The Dark', 'i-code-in-the-dark'),
  ('techy-laminated-sticker-sheet-2', 2, 'Binary I Am A Hacker', 'binary-i-am-a-hacker'),
  ('techy-laminated-sticker-sheet-2', 3, 'Laptop Code', 'laptop-code'),
  ('techy-laminated-sticker-sheet-2', 4, 'I Love Programming', 'i-love-programming');

insert into public.products (category_id, slug, name, tagline, description, base_price, promo_group, sort_order)
select c.id, s.slug, s.name, 'Laminated. Rs 100 a sticker.',
  'Five laminated die-cut stickers. Pick the ones you like for Rs 100 each, or any 5 from any sheets for Rs 400.',
  100, 'sticker', 100 + s.n
from sheets s, public.categories c
where c.slug = 'sticker-packs'
on conflict (slug) do nothing;

insert into public.product_variants (product_id, name, sku, options, sort_order)
select p.id, t.name, 'STK-' || upper(t.sheet) || '-' || (t.n + 1), jsonb_build_object('Sticker', t.name), t.n
from sheet_stickers t join public.products p on p.slug = t.sheet
on conflict (sku) do nothing;

-- Printed to order, so there is no stock count to run out.
insert into public.inventory (variant_id, track_stock, quantity)
select v.id, false, 0
from public.product_variants v join sheet_stickers t on v.sku = 'STK-' || upper(t.sheet) || '-' || (t.n + 1)
on conflict (variant_id) do nothing;

-- First the whole sheet (shop cards), then the sheet in use, then each sticker by its name.
insert into public.product_images (product_id, url, alt, sort_order)
select p.id, i.url, i.alt, i.n
from public.products p join (
  select slug, '/images/stickers/' || slug || '/sheet.webp' url, 'The whole sheet' alt, 0 n from sheets
  union all select slug, '/images/stickers/' || slug || '/laptop.webp', 'Stuck on a laptop and a phone', 1 from sheets
  union all select slug, '/images/stickers/' || slug || '/bottle.webp', 'Stuck on a water bottle', 2 from sheets
  union all select slug, '/images/stickers/' || slug || '/bike.webp', 'Stuck on a bike tank', 3 from sheets
  union all select sheet, '/images/stickers/' || sheet || '/' || file || '.webp', name, n + 4 from sheet_stickers
) i on i.slug = p.slug
where not exists (select 1 from public.product_images x where x.product_id = p.id and x.url = i.url);

insert into public.product_collections (product_id, collection_id)
select p.id, c.id
from sheets s join public.products p on p.slug = s.slug join public.collections c on c.slug = s.theme
on conflict do nothing;

insert into public.promotions (name, description, buy_quantity, free_quantity)
select 'Any 5 Stickers for Rs 400', 'Mix stickers from any sheets.', 4, 1
where not exists (select 1 from public.promotions where name = 'Any 5 Stickers for Rs 400');

insert into public.promotion_products (promotion_id, product_id)
select pr.id, p.id
from public.promotions pr, sheets s join public.products p on p.slug = s.slug
where pr.name = 'Any 5 Stickers for Rs 400'
on conflict do nothing;

commit;

select count(*) as sheets,
  (select count(*) from public.product_variants v join public.products p on p.id = v.product_id where p.promo_group = 'sticker') as stickers,
  (select count(*) from public.promotion_products pp join public.promotions pr on pr.id = pp.promotion_id where pr.name = 'Any 5 Stickers for Rs 400') as in_offer
from public.products where promo_group = 'sticker';
