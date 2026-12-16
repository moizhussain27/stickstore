-- STICKSTORE — two more "Shop by" themes. Safe to re-run.
insert into public.collections (slug, name, description, sort_order) values
  ('islamic',   'Islamic',   'Arabic calligraphy and geometric art.', 3),
  ('aesthetic', 'Aesthetic', 'Soft tones and clean, calm layouts.',   4)
on conflict (slug) do nothing;
