-- More hairstyles, clothes, accessories and looks, including premium pieces.
--
-- Prices and zones match packages/scoring: avatar.ts and catalogue.ts. Change them together.

insert into hunch.shop_items (id, category, name, price, slot) values
  ('hs-sidepart', 'wear', 'Side part', 900, null),
  ('hs-flattop', 'wear', 'Flat top', 1100, null),
  ('hs-ponytail', 'wear', 'Ponytail', 1400, null),
  ('hs-spikes', 'wear', 'Spikes', 1500, null),
  ('hs-quiff', 'wear', 'Quiff', 1800, null),
  ('hs-long', 'wear', 'Long and loose', 2200, null),
  ('hs-puffs', 'wear', 'Afro puffs', 2400, null),
  ('hs-boxbraids', 'wear', 'Box braids', 2600, null),
  ('hs-goldtips', 'wear', 'Gold tips', 5000, null),
  ('hs-flame', 'wear', 'Flame hawk', 6000, null),
  ('top-track', 'wear', 'Track jacket', 2200, null),
  ('top-hoodie', 'wear', 'Street hoodie', 2400, null),
  ('top-galaxy', 'wear', 'Galaxy kit', 5500, null),
  ('top-tux', 'wear', 'Ballon d’Or tux', 6000, null),
  ('top-royal', 'wear', 'Royal agbada', 6500, null),
  ('top-legend', 'wear', 'Legend kit', 7000, null),
  ('bot-camo', 'wear', 'Camo shorts', 1800, null),
  ('bot-galaxy', 'wear', 'Galaxy joggers', 5000, null),
  ('bot-royal', 'wear', 'Royal trousers', 5500, null),
  ('boot-flame', 'wear', 'Fire boots', 5000, null),
  ('boot-galaxy', 'wear', 'Galaxy boots', 5500, null),
  ('boot-wings', 'wear', 'Winged boots', 7000, null),
  ('ex-beanie', 'wear', 'Beanie', 1100, null),
  ('ex-headphones', 'wear', 'Headphones', 2500, null),
  ('ex-halo', 'wear', 'Halo', 7000, null),
  ('ex-goldshades', 'wear', 'Gold shades', 5000, null),
  ('ex-medal', 'wear', 'Winner’s medal', 5500, null),
  ('ex-goldwatch', 'wear', 'Diamond watch', 6000, null),
  ('ex-trophy', 'wear', 'Golden trophy', 7000, null),
  ('ex-cape', 'wear', 'Champion’s cape', 6000, null),
  ('ex-wings', 'wear', 'Golden wings', 7000, null),
  ('bg-champions', 'wear', 'Champions fireworks', 5000, null),
  ('bg-space', 'wear', 'Out of this world', 6000, null),
  ('bg-gold', 'wear', 'Hall of fame', 7000, null),
  ('fr-fire', 'look', 'Fire frame', 5000, 'frame'),
  ('fr-diamond', 'look', 'Diamond frame', 7000, 'frame'),
  ('nc-purple', 'look', 'Royal purple name', 3000, 'name'),
  ('th-gold', 'look', 'Black and gold slip', 5000, 'theme')
on conflict (id) do update set name = excluded.name, price = excluded.price, slot = excluded.slot;

-- Adds the hand and back zones, and the new accessories.
create or replace function hunch.extra_zone(p_id text) returns text
language sql immutable set search_path = '' as $$
  select z.zone from (values
    ('ex-headband', 'head'),
    ('ex-cap', 'head'),
    ('ex-bucket', 'head'),
    ('ex-crown', 'head'),
    ('ex-shades', 'face'),
    ('ex-glasses', 'face'),
    ('ex-chain', 'neck'),
    ('ex-scarf', 'neck'),
    ('ex-armband', 'arm'),
    ('ex-wristband', 'wrist'),
    ('ex-watch', 'wrist'),
    ('ex-beanie', 'head'),
    ('ex-headphones', 'head'),
    ('ex-halo', 'head'),
    ('ex-goldshades', 'face'),
    ('ex-medal', 'neck'),
    ('ex-goldwatch', 'wrist'),
    ('ex-trophy', 'hand'),
    ('ex-cape', 'back'),
    ('ex-wings', 'back')
  ) as z (id, zone)
  where z.id = p_id;
$$;
