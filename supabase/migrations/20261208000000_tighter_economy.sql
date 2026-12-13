-- Tighter economy: coins are harder to earn for free, so paying for them means something.
-- Earn rates and the starting balance come down; the Pro grant and shop prices stay.
--
-- The numbers match packages/scoring: rewards.ts (COIN_REWARDS, STARTING_COINS),
-- season-pass.ts (the free track's coin tiers) and economy.ts (the starter pack is
-- client-side only, so nothing here). Change both together.
--
-- Changes, all replacing functions from earlier migrations with the same bodies:
--   welcome coins      350 -> 100   (join_hunch)
--   invite reward      100 -> 50    (join_group)
--   daily check-in      20 -> 5     (claim_reward; 40 -> 10 with a Double check-in)
--   right pick          10 -> 3     (claim_reward)
--   3-day streak bonus  50 -> 20    (claim_reward)
--   free pass coins  60/120/150 -> 20/40/50 on tiers 1, 5 and 7 (claim_pass_reward)

-- Welcome: a profile, 100 welcome coins and a place in Global, the first time only.
create or replace function hunch.join_hunch() returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  insert into hunch.profiles (id, display_name)
  values (v_user, coalesce(nullif(left(btrim(auth.jwt() -> 'user_metadata' ->> 'full_name'), 32), ''), 'Player'))
  on conflict (id) do nothing;
  if not found then return; end if;
  insert into hunch.coin_ledger (user_id, delta, reason, reference) values (v_user, 100, 'welcome', 'welcome')
  on conflict (user_id, reason, reference) do nothing;
  insert into hunch.group_members (group_id, user_id) values (hunch.global_group_id(), v_user)
  on conflict (group_id, user_id) do nothing;
end;
$$;

-- Joining a private group by code: the owner gets 50 coins for each new member.
create or replace function hunch.join_group(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_group hunch.groups;
  v_members integer;
begin
  select * into v_group from hunch.groups where invite_code = upper(btrim(p_code)) and kind = 'private';
  if not found then return jsonb_build_object('status', 'not_found'); end if;
  if exists (select 1 from hunch.group_members where group_id = v_group.id and user_id = v_user) then
    return jsonb_build_object('status', 'already_member', 'group_id', v_group.id);
  end if;
  select count(*) into v_members from hunch.group_members where group_id = v_group.id;
  if v_members >= v_group.max_members and not exists (
    select 1 from hunch.group_perks where group_id = v_group.id and item_id = 'gp-big'
  ) then
    return jsonb_build_object('status', 'group_full');
  end if;
  insert into hunch.group_members (group_id, user_id) values (v_group.id, v_user);
  if v_group.owner_id is not null and v_group.owner_id <> v_user then
    insert into hunch.coin_ledger (user_id, delta, reason, reference)
    values (v_group.owner_id, 50, 'invite_reward', v_user::text)
    on conflict (user_id, reason, reference) do nothing;
  end if;
  return jsonb_build_object('status', 'joined', 'group_id', v_group.id);
end;
$$;

-- Rewards: daily check-in 5 coins (10 with a Double check-in), 3 per right pick,
-- 20 for the 3-day streak. Everything else is as in the economy migration.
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
    v_coins := 5;
    if exists (select 1 from hunch.inventory where user_id = v_user and item_id = 'h-double' and quantity > 0) then
      update hunch.inventory set quantity = quantity - 1 where user_id = v_user and item_id = 'h-double';
      v_coins := 10;
    end if;
    insert into hunch.coin_ledger (user_id, delta, reason, reference) values (v_user, v_coins, 'daily_check_in', v_today::text);
  elsif p_reward_id = 'streak-bonus' then
    if v_profile.streak_days < 3 then raise exception 'reward_not_ready' using errcode = 'P0001'; end if;
    v_coins := 20;
    insert into hunch.coin_ledger (user_id, delta, reason, reference) values (v_user, v_coins, 'streak_bonus', 'streak-3');
  elsif p_reward_id like 'right-%' then
    v_fixture := substr(p_reward_id, 7);
    select 3 * count(*) into v_coins from hunch.settlements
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

-- Season pass: the same tiers as packages/scoring/src/season-pass.ts. The free track's
-- coin tiers are 20, 40 and 50. XP is still counted by hunch.pass_xp.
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
    ('free', 1, 'coins', '20'),        ('pro', 1, 'coins', '200'),
    ('free', 2, 'helper', 'h-stats'),  ('pro', 2, 'item', 'st-terrace'),
    ('free', 3, 'item', 'ex-wristband'), ('pro', 3, 'helper', 'h-shield'),
    ('free', 4, 'helper', 'h-shield'), ('pro', 4, 'coins', '300'),
    ('free', 5, 'coins', '40'),        ('pro', 5, 'item', 'nc-yel'),
    ('free', 6, 'item', 'bg-stadium'), ('pro', 6, 'item', 'ex-glasses'),
    ('free', 7, 'coins', '50'),        ('pro', 7, 'coins', '400'),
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
