-- The male character can grow a beard, and there are more hairstyles.
-- save_outfit now accepts the 'beard' key; otherwise unchanged from the character pose migration.
-- Prices match packages/scoring: avatar.ts. Change them together.

insert into hunch.shop_items (id, category, name, price, slot) values
  ('hs-fringe', 'wear', 'Heavy fringe', 800, null),
  ('hs-parted', 'wear', 'Centre part', 800, null),
  ('hs-bowl', 'wear', 'Bowl cut', 900, null),
  ('hs-messy', 'wear', 'Messy top', 1000, null),
  ('hs-receding', 'wear', 'Receding', 1000, null),
  ('hs-blunt', 'wear', 'Blunt cut', 1200, null),
  ('hs-shag', 'wear', 'Shag', 1400, null),
  ('hs-highpony', 'wear', 'High ponytail', 1500, null),
  ('hs-sidebraid', 'wear', 'Side braid', 1700, null),
  ('hs-curlylong', 'wear', 'Long curls', 2000, null),
  ('hs-pixie', 'wear', 'Pixie', 700, null),
  ('hs-horseshoe', 'wear', 'Horseshoe', 700, null),
  ('hs-lob', 'wear', 'Long bob', 900, null),
  ('hs-curtain', 'wear', 'Curtain bangs', 1000, null),
  ('hs-hime', 'wear', 'Hime cut', 1100, null),
  ('hs-curlyfade', 'wear', 'Curly fade', 1200, null),
  ('hs-bantu', 'wear', 'Bantu knots', 1300, null),
  ('hs-afrofade', 'wear', 'Afro fade', 1300, null),
  ('hs-lowtail', 'wear', 'Low ponytail', 1400, null),
  ('hs-halfup', 'wear', 'Half up', 1500, null),
  ('hs-braidpair', 'wear', 'Twin braids', 1600, null),
  ('hs-messybun', 'wear', 'Messy bun', 1600, null),
  ('hs-wolf', 'wear', 'Wolf cut', 1800, null),
  ('hs-longwaves', 'wear', 'Long waves', 1900, null),
  ('hs-undercutbun', 'wear', 'Undercut bun', 2000, null),
  ('hs-dreadtop', 'wear', 'Dread top', 2200, null),
  ('hs-pomp', 'wear', 'Pompadour', 2400, null)
on conflict (id) do nothing;

create or replace function hunch.save_outfit(p_outfit jsonb) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if jsonb_typeof(p_outfit) <> 'object'
     or exists (
       select 1 from jsonb_each(p_outfit) e
       where e.key not in (
         'body', 'skin', 'hair', 'hairColour', 'face', 'eyes', 'eyeColour', 'brows', 'nose', 'mouth',
         'beard', 'ears', 'earrings', 'sleeves', 'tuck', 'pose', 'top', 'bottom', 'boots', 'backdrop', 'extras'
       )
     )
     or exists (
       select 1 from jsonb_each(p_outfit) e
       where e.key <> 'extras'
         and (jsonb_typeof(e.value) <> 'string' or char_length(e.value #>> '{}') > 40)
     )
     or jsonb_typeof(coalesce(p_outfit -> 'extras', '[]'::jsonb)) <> 'array'
     or jsonb_array_length(coalesce(p_outfit -> 'extras', '[]'::jsonb)) > 8 then
    raise exception 'invalid_outfit' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(coalesce(p_outfit -> 'extras', '[]'::jsonb)) as x (value)
    where jsonb_typeof(x.value) <> 'string' or hunch.extra_zone(x.value #>> '{}') is null
  ) then
    raise exception 'invalid_outfit' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements_text(coalesce(p_outfit -> 'extras', '[]'::jsonb)) as x (id)
    group by hunch.extra_zone(x.id) having count(*) > 1
  ) then
    raise exception 'zone_clash' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from (
      select e.value #>> '{}' as id from jsonb_each(p_outfit) e where e.key <> 'extras'
      union all
      select x.id from jsonb_array_elements_text(coalesce(p_outfit -> 'extras', '[]'::jsonb)) as x (id)
    ) worn
    join hunch.shop_items s on s.id = worn.id and s.category = 'wear'
    where not exists (select 1 from hunch.owned_items o where o.user_id = v_user and o.item_id = s.id)
  ) then
    raise exception 'not_owned' using errcode = 'P0001';
  end if;
  update hunch.profiles set avatar = p_outfit where id = v_user;
end;
$$;
