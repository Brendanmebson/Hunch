-- Economy and wardrobe, round two: higher prices, more looks, chat packs, gifts and
-- helpers, a Double check-in helper, more hairstyles and clothes, accessories that can
-- be worn together (one per placement zone), accessories on the season pass, a Global
-- chat, and the head-to-head history.
--
-- The numbers match packages/scoring: catalogue.ts (shop, gifts), avatar.ts (wardrobe,
-- hairstyles, zones), season-pass.ts (tiers) and rewards.ts. Change both together.

-- Prices, looks, chat packs, helpers and gifts. Paid wardrobe pieces are 'wear' items,
-- so buy_item takes the coins and records ownership like any other item.
insert into hunch.shop_items (id, category, name, price, slot, stickers) values
  ('fr-gold', 'look', 'Gold frame', 600, 'frame', null),
  ('fr-chalk', 'look', 'Chalk line frame', 300, 'frame', null),
  ('fr-silver', 'look', 'Silver frame', 380, 'frame', null),
  ('fr-neon', 'look', 'Neon frame', 500, 'frame', null),
  ('nc-yel', 'look', 'Floodlight name', 240, 'name', null),
  ('nc-red', 'look', 'Derby red name', 240, 'name', null),
  ('nc-green', 'look', 'Pitch green name', 280, 'name', null),
  ('nc-blue', 'look', 'Sky blue name', 280, 'name', null),
  ('cr-retro', 'look', 'Retro crests', 400, 'crest', null),
  ('th-night', 'look', 'Night match slip', 360, 'theme', null),
  ('th-derby', 'look', 'Derby day slip', 360, 'theme', null),
  ('th-pitch', 'look', 'Pitch slip', 320, 'theme', null),
  ('th-sunset', 'look', 'Sunset slip', 320, 'theme', null),
  ('st-pidgin', 'chat', 'Pidgin banter stickers', 300, null, array['Na so!', 'E don cast', 'Omo!', 'We move', 'Free money', 'Who send you?']::text[]),
  ('st-match', 'chat', 'Matchday stickers', 300, null, array['GOAL!', 'VAR check', 'Fraud!', 'Cooked', 'Park the bus', 'Ref, abeg']::text[]),
  ('st-wahala', 'chat', 'Wahala stickers', 350, null, array['Wahala!', 'Ehen!', 'Wetin dey happen', 'E no go better', 'Sharp sharp', 'Shey you see?']::text[]),
  ('st-terrace', 'chat', 'Terrace stickers', 350, null, array['Ole!', 'Sing up!', 'Dey play!', 'Chant am', 'Man of the match', 'Jersey don soak']::text[]),
  ('st-tactics', 'chat', 'Tactics stickers', 350, null, array['Hot take', 'Overrated', 'Send him off', 'Brain fart', 'Clean sheet', 'Pure luck']::text[]),
  ('gp-big', 'group', 'Bigger group', 800, null, null),
  ('gp-crest', 'group', 'Custom group crest', 500, null, null),
  ('gp-score', 'group', 'Custom scoring', 600, null, null),
  ('gp-league', 'group', 'Season league', 1000, null, null),
  ('h-shield', 'help', 'Streak shield', 240, null, null),
  ('h-double', 'help', 'Double check-in', 180, null, null),
  ('h-stats', 'help', 'Stats pack', 80, null, null),
  ('gift-trophy', 'gift', 'You called it trophy', 90, null, null),
  ('gift-boot', 'gift', 'Golden boot', 140, null, null),
  ('gift-glove', 'gift', 'Golden glove', 120, null, null),
  ('gift-hattrick', 'gift', 'Hat-trick ball', 200, null, null),
  ('gift-redcard', 'gift', 'Red card', 60, null, null),
  ('gift-spoon', 'gift', 'Wooden spoon', 50, null, null),
  ('hs-waves', 'wear', 'Waves', 200, null, null),
  ('hs-twists', 'wear', 'Twists', 260, null, null),
  ('hs-curly', 'wear', 'Curly top', 320, null, null),
  ('hs-mohawk', 'wear', 'Mohawk', 400, null, null),
  ('top-hoops', 'wear', 'Hooped kit', 260, null, null),
  ('top-denim', 'wear', 'Denim jacket', 340, null, null),
  ('top-keeper', 'wear', 'Keeper jersey', 360, null, null),
  ('top-stripes', 'wear', 'Retro stripes kit', 400, null, null),
  ('top-ankara', 'wear', 'Ankara shirt', 500, null, null),
  ('top-puffer', 'wear', 'Touchline puffer', 600, null, null),
  ('top-flame', 'wear', 'Matchday fire kit', 700, null, null),
  ('top-gold', 'wear', 'Gold kit', 800, null, null),
  ('top-diamond', 'wear', 'Diamond kit', 1000, null, null),
  ('bot-denim', 'wear', 'Denim shorts', 200, null, null),
  ('bot-cargo', 'wear', 'Cargo shorts', 240, null, null),
  ('bot-track', 'wear', 'Track pants', 300, null, null),
  ('bot-tailored', 'wear', 'Tailored trousers', 420, null, null),
  ('bot-gold', 'wear', 'Gold shorts', 600, null, null),
  ('boot-slides', 'wear', 'Slides and socks', 180, null, null),
  ('boot-red', 'wear', 'Red boots', 280, null, null),
  ('boot-neon', 'wear', 'Neon boots', 320, null, null),
  ('boot-blaze', 'wear', 'Blaze boots', 380, null, null),
  ('boot-studs', 'wear', 'Metal studs', 420, null, null),
  ('boot-gold', 'wear', 'Golden boots', 500, null, null),
  ('boot-diamond', 'wear', 'Diamond boots', 800, null, null),
  ('ex-cap', 'wear', 'Snapback cap', 200, null, null),
  ('ex-bucket', 'wear', 'Bucket hat', 280, null, null),
  ('ex-crown', 'wear', 'Crown', 1000, null, null),
  ('ex-shades', 'wear', 'Shades', 240, null, null),
  ('ex-glasses', 'wear', 'Glasses', 180, null, null),
  ('ex-chain', 'wear', 'Gold chain', 400, null, null),
  ('ex-scarf', 'wear', 'Club scarf', 260, null, null),
  ('ex-armband', 'wear', 'Captain’s armband', 300, null, null),
  ('ex-wristband', 'wear', 'Sweatband', 160, null, null),
  ('ex-watch', 'wear', 'Match watch', 320, null, null),
  ('bg-sunset', 'wear', 'Lagos sunset', 300, null, null),
  ('bg-floodlights', 'wear', 'Under the lights', 400, null, null),
  ('bg-stadium', 'wear', 'Stadium at dusk', 450, null, null),
  ('bg-confetti', 'wear', 'Trophy night', 600, null, null),
  ('bg-neon', 'wear', 'Neon city', 800, null, null)
on conflict (id) do update set
  category = excluded.category,
  name = excluded.name,
  price = excluded.price,
  slot = excluded.slot,
  stickers = excluded.stickers;

-- The placement zone of each accessory. Two worn at once can't share a zone. Free
-- accessories are listed too, so a free headband still blocks a paid hat.
create or replace function hunch.extra_zone(p_id text) returns text
language sql immutable set search_path = '' as $$
  select z.zone from (values
    ('ex-headband', 'head'), ('ex-cap', 'head'), ('ex-bucket', 'head'), ('ex-crown', 'head'),
    ('ex-shades', 'face'), ('ex-glasses', 'face'),
    ('ex-chain', 'neck'), ('ex-scarf', 'neck'),
    ('ex-armband', 'arm'),
    ('ex-wristband', 'wrist'), ('ex-watch', 'wrist')
  ) as z (id, zone)
  where z.id = p_id;
$$;

-- Saves what the character wears. Known keys only; one string per clothing slot and a
-- list of accessories with no two in the same zone; every paid piece must be owned.
create or replace function hunch.save_outfit(p_outfit jsonb) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if jsonb_typeof(p_outfit) <> 'object'
     or exists (
       select 1 from jsonb_each(p_outfit) e
       where e.key not in ('skin', 'hair', 'hairColour', 'top', 'bottom', 'boots', 'backdrop', 'extras')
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

-- Season pass: the same ten tiers as packages/scoring/src/season-pass.ts. XP is still
-- counted by hunch.pass_xp in the season pass migration.
create or replace function hunch.claim_pass_reward(p_track text, p_tier integer) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_season constant text := '2026-27';
  v_kind text;
  v_value text;
  v_price integer;
  v_reference text := '2026-27:' || p_track || ':' || p_tier;
begin
  select r.kind, r.value into v_kind, v_value
  from (values
    ('free', 1, 'coins', '60'),        ('pro', 1, 'coins', '200'),
    ('free', 2, 'helper', 'h-stats'),  ('pro', 2, 'item', 'st-terrace'),
    ('free', 3, 'item', 'ex-wristband'), ('pro', 3, 'helper', 'h-shield'),
    ('free', 4, 'helper', 'h-shield'), ('pro', 4, 'coins', '300'),
    ('free', 5, 'coins', '120'),       ('pro', 5, 'item', 'nc-yel'),
    ('free', 6, 'item', 'bg-stadium'), ('pro', 6, 'item', 'ex-glasses'),
    ('free', 7, 'coins', '150'),       ('pro', 7, 'coins', '400'),
    ('free', 8, 'helper', 'h-shield'), ('pro', 8, 'item', 'th-night'),
    ('free', 9, 'item', 'ex-cap'),     ('pro', 9, 'item', 'ex-scarf'),
    ('free', 10, 'item', 'fr-chalk'),  ('pro', 10, 'item', 'ex-crown')
  ) as r (track, tier, kind, value)
  where r.track = p_track and r.tier = p_tier;
  if not found then raise exception 'reward_not_ready' using errcode = 'P0001'; end if;

  perform hunch.lock_wallet(v_user);
  if least(10, hunch.pass_xp(v_user) / 150) < p_tier then
    raise exception 'reward_not_ready' using errcode = 'P0001';
  end if;
  if p_track = 'pro' and not hunch.has_pro(v_user) then
    raise exception 'needs_pro' using errcode = 'P0001';
  end if;

  insert into hunch.pass_claims (user_id, season, track, tier) values (v_user, v_season, p_track, p_tier);

  if v_kind = 'coins' then
    insert into hunch.coin_ledger (user_id, delta, reason, reference)
    values (v_user, v_value::integer, 'pass_reward', v_reference);
  elsif v_kind = 'helper' then
    insert into hunch.inventory as i (user_id, item_id, quantity) values (v_user, v_value, 1)
    on conflict (user_id, item_id) do update set quantity = i.quantity + 1;
  elsif exists (select 1 from hunch.owned_items where user_id = v_user and item_id = v_value) then
    select price into v_price from hunch.shop_items where id = v_value;
    insert into hunch.coin_ledger (user_id, delta, reason, reference)
    values (v_user, v_price, 'pass_reward', v_reference);
  else
    insert into hunch.owned_items (user_id, item_id) values (v_user, v_value);
  end if;
exception when unique_violation then
  raise exception 'reward_not_ready' using errcode = 'P0001', detail = 'Already claimed';
end;
$$;

-- Daily check-in pays 20 coins, or 40 when a Double check-in helper is spent on it.
-- Everything else in claim_reward is unchanged from the economy migration.
create or replace function hunch.claim_reward(p_reward_id text) returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_profile hunch.profiles;
  v_today date := (now() at time zone 'Africa/Lagos')::date;
  v_coins integer;
  v_fixture text;
begin
  perform hunch.lock_wallet(v_user);
  select * into v_profile from hunch.profiles where id = v_user for update;

  if p_reward_id = 'check-in' then
    if v_profile.last_check_in = v_today then raise exception 'reward_not_ready' using errcode = 'P0001'; end if;
    if v_profile.last_check_in is null or v_today - v_profile.last_check_in <= 1 then
      update hunch.profiles set streak_days = streak_days + 1, last_check_in = v_today where id = v_user;
    elsif exists (select 1 from hunch.inventory where user_id = v_user and item_id = 'h-shield' and quantity > 0) then
      update hunch.inventory set quantity = quantity - 1 where user_id = v_user and item_id = 'h-shield';
      update hunch.profiles set streak_days = streak_days + 1, last_check_in = v_today where id = v_user;
    else
      update hunch.profiles set streak_days = 1, last_check_in = v_today where id = v_user;
    end if;
    v_coins := 20;
    if exists (select 1 from hunch.inventory where user_id = v_user and item_id = 'h-double' and quantity > 0) then
      update hunch.inventory set quantity = quantity - 1 where user_id = v_user and item_id = 'h-double';
      v_coins := 40;
    end if;
    insert into hunch.coin_ledger (user_id, delta, reason, reference) values (v_user, v_coins, 'daily_check_in', v_today::text);
  elsif p_reward_id = 'streak-bonus' then
    if v_profile.streak_days < 3 then raise exception 'reward_not_ready' using errcode = 'P0001'; end if;
    v_coins := 50;
    insert into hunch.coin_ledger (user_id, delta, reason, reference) values (v_user, v_coins, 'streak_bonus', 'streak-3');
  elsif p_reward_id like 'right-%' then
    v_fixture := substr(p_reward_id, 7);
    select 10 * count(*) into v_coins from hunch.settlements
    where user_id = v_user and fixture_id = v_fixture and verdict = 'right';
    if v_coins = 0 then raise exception 'reward_not_ready' using errcode = 'P0001'; end if;
    insert into hunch.coin_ledger (user_id, delta, reason, reference) values (v_user, v_coins, 'right_picks_reward', v_fixture);
  else
    -- Invite rewards are paid automatically when a friend joins; the season reward pays out in May.
    raise exception 'reward_not_ready' using errcode = 'P0001';
  end if;
  return v_coins;
exception when unique_violation then
  raise exception 'reward_not_ready' using errcode = 'P0001', detail = 'Already claimed';
end;
$$;

-- Global chat: everyone can read and post in it, like a private group. Gifts stay private.
drop policy if exists "Read your groups' chat" on hunch.messages;
create policy "Read your groups' chat" on hunch.messages
  for select to authenticated using (hunch.is_group_member(group_id));

drop policy if exists "Post in your groups' chat" on hunch.messages;
create policy "Post in your groups' chat" on hunch.messages
  for insert to authenticated with check (
    author_id = auth.uid()
    and hunch.is_group_member(group_id)
    and body ->> 'kind' in ('text', 'slip', 'sticker')
  );

-- my_progress, now with the last ten weeks' head-to-heads as well as this week's.
create or replace function hunch.my_progress() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_member hunch.division_members;
  v_current integer := 0;
  v_best integer := 0;
  v_pick record;
begin
  v_member := hunch.ensure_division(v_user);

  for v_pick in
    select s.verdict from hunch.settlements s join hunch.fixtures f on f.id = s.fixture_id
    where s.user_id = v_user and s.verdict <> 'void'
    order by f.kickoff_at, s.fixture_id, s.market_key
  loop
    v_current := case when v_pick.verdict = 'right' then v_current + 1 else 0 end;
    v_best := greatest(v_best, v_current);
  end loop;

  return jsonb_build_object(
    'tier', v_member.tier,
    'week_start', v_member.week_start,
    'ends_at', ((v_member.week_start + 7)::timestamp at time zone 'Africa/Lagos'),
    'rows', coalesce((
      select jsonb_agg(jsonb_build_object(
        'player_name', t.player_name, 'is_you', t.user_id = v_user, 'rank', t.rank, 'points', t.points,
        'right', t.right_picks, 'called_it', t.called_it, 'total', t.total, 'zone', t.zone
      ) order by t.rank)
      from hunch.division_table(v_member.week_start, v_member.tier, v_member.division_no) t
    ), '[]'::jsonb),
    'streak', jsonb_build_object('current', v_current, 'best', v_best),
    'called_it', coalesce((
      select jsonb_agg(jsonb_build_object(
        'fixture_id', s.fixture_id, 'market_key', s.market_key, 'option_key', s.option_key, 'share', s.backed_share
      ) order by f.kickoff_at)
      from hunch.settlements s join hunch.fixtures f on f.id = s.fixture_id
      where s.user_id = v_user and s.called_it and hunch.division_week_start(f.kickoff_at) = v_member.week_start
    ), '[]'::jsonb),
    'head_to_head', hunch.head_to_head(v_user, v_member),
    'head_to_head_history', coalesce((
      select jsonb_agg(
        hunch.head_to_head(v_user, pm) || jsonb_build_object('week_start', pm.week_start)
        order by pm.week_start desc
      )
      from hunch.division_members pm
      where pm.user_id = v_user
        and pm.week_start in (
          select recent.week_start from hunch.division_members recent
          where recent.user_id = v_user and recent.week_start < v_member.week_start
          order by recent.week_start desc
          limit 10
        )
    ), '[]'::jsonb)
  );
end;
$$;
