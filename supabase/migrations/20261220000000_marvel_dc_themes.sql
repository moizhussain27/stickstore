-- STICKSTORE — Marvel and DC "Shop by" themes. Safe to re-run.
insert into public.collections (slug, name, description, sort_order) values
  ('marvel', 'Marvel', 'Heroes, villains and the multiverse.', 5),
  ('dc',     'DC',     'Gotham, Metropolis and beyond.',       6)
on conflict (slug) do nothing;
