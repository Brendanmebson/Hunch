-- Player profile: a character to dress, and the club the player supports.
-- The wardrobe lives in @hunch/scoring (avatar.ts); its paid pieces are shop items
-- of category 'wear', so buy_item takes the coins and records ownership as usual.

alter table hunch.shop_items drop constraint if exists shop_items_category_check;
alter table hunch.shop_items
  add constraint shop_items_category_check check (category in ('look', 'chat', 'group', 'help', 'gift', 'wear'));

insert into hunch.shop_items (id, category, name, price) values
  ('top-stripes', 'wear', 'Retro stripes kit', 200),
  ('top-keeper', 'wear', 'Keeper jersey', 180),
  ('top-ankara', 'wear', 'Ankara shirt', 250),
  ('top-puffer', 'wear', 'Touchline puffer', 300),
  ('top-gold', 'wear', 'Gold kit', 400),
  ('bot-cargo', 'wear', 'Cargo shorts', 120),
  ('bot-track', 'wear', 'Track pants', 150),
  ('boot-slides', 'wear', 'Slides and socks', 90),
  ('boot-neon', 'wear', 'Neon boots', 160),
  ('boot-gold', 'wear', 'Golden boots', 250),
  ('ex-shades', 'wear', 'Shades', 120),
  ('ex-bucket', 'wear', 'Bucket hat', 140),
  ('ex-armband', 'wear', 'Captain’s armband', 150),
  ('ex-chain', 'wear', 'Gold chain', 200),
  ('ex-crown', 'wear', 'Crown', 500),
  ('bg-sunset', 'wear', 'Lagos sunset', 150),
  ('bg-floodlights', 'wear', 'Under the lights', 200),
  ('bg-confetti', 'wear', 'Trophy night', 300)
on conflict (id) do update set category = excluded.category, name = excluded.name, price = excluded.price;

alter table hunch.profiles
  add column if not exists favourite_club text check (char_length(favourite_club) between 1 and 40),
  -- Ids per slot, e.g. {"top": "top-club", "hair": "hs-fade"}. Read through parseOutfit.
  add column if not exists avatar jsonb not null default '{}'::jsonb;

-- The clubs a player can pick: the same names as CLUBS in @hunch/scoring (clubs.ts).
create or replace function hunch.set_favourite_club(p_club text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if p_club is null or not (p_club = any (array[
    'Arsenal',
    'Aston Villa',
    'Brighton',
    'Chelsea',
    'Fulham',
    'Liverpool',
    'Man City',
    'Man United',
    'Newcastle',
    'Tottenham',
    'Athletic Club',
    'Atlético Madrid',
    'Barcelona',
    'Getafe',
    'Real Madrid',
    'Real Sociedad',
    'Sevilla',
    'Villarreal',
    'AC Milan',
    'Atalanta',
    'Inter',
    'Lazio',
    'Napoli',
    'Roma',
    'Torino',
    'Bayern',
    'Dortmund',
    'Freiburg',
    'RB Leipzig',
    'Wolfsburg',
    'Lyon',
    'Marseille',
    'PSG',
    'Enyimba',
    'Kano Pillars',
    'Kwara United',
    'Rangers Int.',
    'Remo Stars',
    'Rivers United',
    'Shooting Stars'
  ])) then
    raise exception 'unknown_club' using errcode = '22023';
  end if;
  update hunch.profiles set favourite_club = p_club where id = v_user;
end;
$$;

-- Saves what the character wears. Only known slots, string ids, and paid pieces the player owns.
create or replace function hunch.save_outfit(p_outfit jsonb) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if jsonb_typeof(p_outfit) <> 'object'
     or exists (
       select 1 from jsonb_each(p_outfit) e
       where e.key not in ('skin', 'hair', 'hairColour', 'top', 'bottom', 'boots', 'extra', 'backdrop')
          or jsonb_typeof(e.value) <> 'string'
          or char_length(e.value #>> '{}') > 40
     ) then
    raise exception 'invalid_outfit' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_each_text(p_outfit) e
    join hunch.shop_items s on s.id = e.value and s.category = 'wear'
    where not exists (select 1 from hunch.owned_items o where o.user_id = v_user and o.item_id = s.id)
  ) then
    raise exception 'not_owned' using errcode = 'P0001';
  end if;
  update hunch.profiles set avatar = p_outfit where id = v_user;
end;
$$;
