-- Face features, sleeves and tucking can be chosen, and there are more hairstyles.
--
-- Prices match packages/scoring: avatar.ts. Change them together.

insert into hunch.shop_items (id, category, name, price, slot) values
  ('hs-topknot', 'wear', 'Top knot', 1200, null),
  ('hs-lightning', 'wear', 'Lightning cut', 1500, null),
  ('hs-mullet', 'wear', 'Mullet', 1700, null),
  ('hs-spacebuns', 'wear', 'Space buns', 1900, null),
  ('hs-pineapple', 'wear', 'Pineapple', 2100, null),
  ('hs-tuft', 'wear', 'World Cup tuft', 2800, null),
  ('hs-half', 'wear', 'Half and half', 3200, null),
  ('hs-liberty', 'wear', 'Liberty spikes', 4000, null),
  ('hs-rainbow', 'wear', 'Rainbow mohawk', 4500, null),
  ('hs-candy', 'wear', 'Candy floss', 5500, null)
on conflict (id) do nothing;

-- save_outfit accepts the new keys. Otherwise unchanged.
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
         'ears', 'earrings', 'sleeves', 'tuck', 'top', 'bottom', 'boots', 'backdrop', 'extras'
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
