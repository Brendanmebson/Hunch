-- Helper functions, triggers and the RPCs the apps call. Functions that change
-- coins are SECURITY DEFINER with an empty search_path, take every price and
-- amount from tables (never from the caller), and lock the player's ledger so
-- two taps can't spend the same coins twice.

-- Constants --------------------------------------------------------------------

create or replace function hunch.global_group_id() returns uuid
language sql immutable as $$ select '00000000-0000-0000-0000-000000000001'::uuid $$;

-- Helpers used by row level security ---------------------------------------------

create or replace function hunch.is_group_member(p_group_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from hunch.group_members m where m.group_id = p_group_id and m.user_id = auth.uid()
  );
$$;

create or replace function hunch.shares_group_with(p_user_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_user_id = auth.uid() or exists (
    select 1
    from hunch.group_members mine
    join hunch.group_members theirs on theirs.group_id = mine.group_id
    join hunch.groups g on g.id = mine.group_id
    where mine.user_id = auth.uid() and theirs.user_id = p_user_id and g.kind = 'private'
  );
$$;

-- Picks close at the matchweek deadline if there is one, otherwise at kick-off,
-- and never once a match has started. Same rule as isPickWindowOpen in @hunch/scoring.
create or replace function hunch.fixture_open(p_fixture_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from hunch.fixtures f
    where f.id = p_fixture_id and f.status = 'scheduled' and now() < coalesce(f.lock_at, f.kickoff_at)
  );
$$;

create or replace function hunch.has_pro(p_user_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from hunch.subscriptions s where s.user_id = p_user_id and s.status in ('active', 'non_renewing')
  ) or exists (
    -- Group Pro gives everyone in that group Pro.
    select 1
    from hunch.subscriptions s
    join hunch.group_members m on m.group_id = s.group_id
    where s.plan = 'group_pro' and s.status in ('active', 'non_renewing') and m.user_id = p_user_id
  );
$$;

-- Whether the viewer may see a group's call on a fixture: members only, and in
-- hide-until-pick groups only once they've picked or the match has started.
create or replace function hunch.can_see_group_call(p_group_id uuid, p_fixture_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select hunch.is_group_member(p_group_id) and (
    not (select g.hide_until_pick from hunch.groups g where g.id = p_group_id)
    or exists (select 1 from hunch.picks p where p.user_id = auth.uid() and p.fixture_id = p_fixture_id)
    or exists (select 1 from hunch.fixtures f where f.id = p_fixture_id and f.status <> 'scheduled')
  );
$$;

create or replace function hunch.coin_balance(p_user_id uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(l.delta), 0)::integer from hunch.coin_ledger l where l.user_id = p_user_id;
$$;

-- Serialises every coin change for one player inside the current transaction.
create or replace function hunch.lock_wallet(p_user_id uuid) returns void
language sql volatile security definer set search_path = '' as $$
  select pg_advisory_xact_lock(hashtextextended('wallet:' || p_user_id::text, 0));
$$;

create or replace function hunch.spend_coins(p_user_id uuid, p_amount integer, p_reason text, p_reference text)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  perform hunch.lock_wallet(p_user_id);
  if hunch.coin_balance(p_user_id) < p_amount then
    raise exception 'insufficient_coins' using errcode = 'P0001', detail = format('Needs %s coins', p_amount);
  end if;
  insert into hunch.coin_ledger (user_id, delta, reason, reference) values (p_user_id, -p_amount, p_reason, p_reference);
end;
$$;

create or replace function hunch.require_user() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'signed_out' using errcode = '28000'; end if;
  return auth.uid();
end;
$$;

-- New players ---------------------------------------------------------------------

-- The project's accounts are shared with other apps, so nobody joins Hunch at sign-up.
-- The app calls this once a player is signed in: a profile, 350 welcome coins and a
-- place in Global, the first time only.
create or replace function hunch.join_hunch() returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  insert into hunch.profiles (id, display_name)
  values (v_user, coalesce(nullif(left(btrim(auth.jwt() -> 'user_metadata' ->> 'full_name'), 32), ''), 'Player'))
  on conflict (id) do nothing;
  if not found then return; end if;
  insert into hunch.coin_ledger (user_id, delta, reason, reference) values (v_user, 350, 'welcome', 'welcome')
  on conflict (user_id, reason, reference) do nothing;
  insert into hunch.group_members (group_id, user_id) values (hunch.global_group_id(), v_user)
  on conflict (group_id, user_id) do nothing;
end;
$$;

-- Pick locking (enforced for every write, whatever the client) ----------------------

create or replace function hunch.enforce_pick_window() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not hunch.fixture_open(coalesce(new.fixture_id, old.fixture_id)) then
    raise exception 'picks_locked' using errcode = 'P0001', detail = 'Picks closed at kick-off';
  end if;
  return coalesce(new, old);
end;
$$;

create trigger picks_locked_at_kickoff before insert or update or delete on hunch.picks
  for each row execute function hunch.enforce_pick_window();

-- Group call tallies ---------------------------------------------------------------

-- Takes one backer off an option, removing the row when nobody is left on it.
create or replace function hunch.decrement_tally(p_group_id uuid, p_fixture_id text, p_market text, p_option text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from hunch.call_tallies
  where group_id = p_group_id and fixture_id = p_fixture_id and market_key = p_market and option_key = p_option
    and backers <= 1;
  if not found then
    update hunch.call_tallies set backers = backers - 1
    where group_id = p_group_id and fixture_id = p_fixture_id and market_key = p_market and option_key = p_option;
  end if;
end;
$$;

create or replace function hunch.refresh_pickers(p_group_id uuid, p_fixture_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_players integer;
begin
  select count(distinct p.user_id) into v_players
  from hunch.picks p join hunch.group_members m on m.user_id = p.user_id and m.group_id = p_group_id
  where p.fixture_id = p_fixture_id;
  if v_players = 0 then
    delete from hunch.fixture_pickers where group_id = p_group_id and fixture_id = p_fixture_id;
  else
    insert into hunch.fixture_pickers (group_id, fixture_id, players) values (p_group_id, p_fixture_id, v_players)
    on conflict (group_id, fixture_id) do update set players = excluded.players;
  end if;
end;
$$;

-- Keeps every group's call current as a member's picks change.
create or replace function hunch.tally_pick_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_group uuid;
begin
  for v_group in select m.group_id from hunch.group_members m where m.user_id = coalesce(new.user_id, old.user_id) loop
    if tg_op in ('DELETE', 'UPDATE') then
      perform hunch.decrement_tally(v_group, old.fixture_id, old.market_key, old.option_key);
    end if;
    if tg_op in ('INSERT', 'UPDATE') then
      -- An insert into a missing row starts at 1.
      insert into hunch.call_tallies as t (group_id, fixture_id, market_key, option_key, backers)
      values (v_group, new.fixture_id, new.market_key, new.option_key, 1)
      on conflict (group_id, fixture_id, market_key, option_key) do update set backers = t.backers + 1;
    end if;
    perform hunch.refresh_pickers(v_group, coalesce(new.fixture_id, old.fixture_id));
  end loop;
  return null;
end;
$$;

create trigger picks_update_group_calls after insert or update or delete on hunch.picks
  for each row execute function hunch.tally_pick_change();

-- Joining or leaving a group brings that player's picks into or out of its calls.
create or replace function hunch.tally_membership_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_pick record;
  v_member hunch.group_members;
begin
  if tg_op = 'INSERT' then v_member := new; else v_member := old; end if;
  for v_pick in select * from hunch.picks p where p.user_id = v_member.user_id loop
    if tg_op = 'INSERT' then
      insert into hunch.call_tallies as t (group_id, fixture_id, market_key, option_key, backers)
      values (v_member.group_id, v_pick.fixture_id, v_pick.market_key, v_pick.option_key, 1)
      on conflict (group_id, fixture_id, market_key, option_key) do update set backers = t.backers + 1;
    else
      perform hunch.decrement_tally(v_member.group_id, v_pick.fixture_id, v_pick.market_key, v_pick.option_key);
    end if;
    perform hunch.refresh_pickers(v_member.group_id, v_pick.fixture_id);
  end loop;
  return null;
end;
$$;

create trigger group_members_update_group_calls after insert or delete on hunch.group_members
  for each row execute function hunch.tally_membership_change();

-- RPC: picks -------------------------------------------------------------------------

-- Replaces the player's picks on one fixture. The save-picks Edge Function calls this
-- after the markets engine has checked the picks don't contradict each other; the
-- kick-off lock is enforced here and by the trigger above whoever calls it.
create or replace function hunch.save_picks(p_fixture_id text, p_picks jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if jsonb_typeof(p_picks) <> 'object' then raise exception 'invalid_picks' using errcode = '22023'; end if;
  if not hunch.fixture_open(p_fixture_id) then raise exception 'picks_locked' using errcode = 'P0001'; end if;
  delete from hunch.picks where user_id = v_user and fixture_id = p_fixture_id;
  insert into hunch.picks (user_id, fixture_id, market_key, option_key)
  select v_user, p_fixture_id, e.key, e.value from jsonb_each_text(p_picks) as e;
end;
$$;

create or replace function hunch.save_season_picks(
  p_league text, p_winner text, p_golden_boot_club text, p_top_four text[], p_relegated text[]
) returns void language plpgsql security invoker set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_league hunch.season_leagues;
begin
  select * into v_league from hunch.season_leagues where league = p_league;
  if not found then raise exception 'unknown_league' using errcode = '22023'; end if;
  if now() >= v_league.closes_at then raise exception 'season_closed' using errcode = 'P0001'; end if;
  if not (coalesce(p_top_four, '{}') <@ v_league.clubs and coalesce(p_relegated, '{}') <@ v_league.clubs
          and (p_winner is null or p_winner = any (v_league.clubs))
          and (p_golden_boot_club is null or p_golden_boot_club = any (v_league.clubs))) then
    raise exception 'unknown_club' using errcode = '22023';
  end if;
  if cardinality(p_relegated) > v_league.relegation_places or p_top_four && p_relegated
     or (p_winner is not null and p_winner = any (p_relegated)) then
    raise exception 'invalid_season_picks' using errcode = '22023';
  end if;
  insert into hunch.season_picks (user_id, league, winner, golden_boot_club, top_four, relegated, saved_at)
  values (v_user, p_league, p_winner, p_golden_boot_club, coalesce(p_top_four, '{}'), coalesce(p_relegated, '{}'), now())
  on conflict (user_id, league) do update set
    winner = excluded.winner, golden_boot_club = excluded.golden_boot_club,
    top_four = excluded.top_four, relegated = excluded.relegated, saved_at = now();
end;
$$;

-- RPC: groups -------------------------------------------------------------------------

create or replace function hunch.make_invite_code(p_name text) returns text
language plpgsql volatile set search_path = '' as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_prefix text := rpad(left(upper(regexp_replace(p_name, '[^A-Za-z]', '', 'g')), 3), 3, 'X');
  v_code text;
begin
  loop
    v_code := v_prefix || '-' || (
      select string_agg(substr(v_alphabet, 1 + floor(random() * length(v_alphabet))::integer, 1), '')
      from generate_series(1, 3)
    );
    exit when not exists (select 1 from hunch.groups where invite_code = v_code);
  end loop;
  return v_code;
end;
$$;

-- Free players can create 3 private groups; Pro removes the limit.
create or replace function hunch.create_group(p_name text, p_hide_until_pick boolean) returns hunch.groups
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_group hunch.groups;
begin
  if char_length(btrim(coalesce(p_name, ''))) not between 1 and 32 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;
  if not hunch.has_pro(v_user) and (select count(*) from hunch.groups where owner_id = v_user and kind = 'private') >= 3 then
    raise exception 'group_limit_reached' using errcode = 'P0001', detail = '3';
  end if;
  insert into hunch.groups (name, kind, invite_code, hide_until_pick, owner_id)
  values (btrim(p_name), 'private', hunch.make_invite_code(p_name), coalesce(p_hide_until_pick, false), v_user)
  returning * into v_group;
  insert into hunch.group_members (group_id, user_id) values (v_group.id, v_user);
  return v_group;
end;
$$;

-- What an invite link shows before joining: no member names.
create or replace function hunch.group_invite(p_code text)
returns table (id uuid, name text, invite_code text, member_count integer, hide_until_pick boolean)
language sql stable security definer set search_path = '' as $$
  select g.id, g.name, g.invite_code,
         (select count(*)::integer from hunch.group_members m where m.group_id = g.id),
         g.hide_until_pick
  from hunch.groups g where g.invite_code = upper(btrim(p_code)) and g.kind = 'private';
$$;

-- Joins with a code. The group's owner earns 100 coins the first time each friend joins.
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
    values (v_group.owner_id, 100, 'invite_reward', v_user::text)
    on conflict (user_id, reason, reference) do nothing;
  end if;
  return jsonb_build_object('status', 'joined', 'group_id', v_group.id);
end;
$$;

-- The group table: points from settled picks, for members only.
create or replace function hunch.group_table(p_group_id uuid)
returns table (user_id uuid, display_name text, picks integer, right_picks integer, points integer)
language sql stable security definer set search_path = '' as $$
  select m.user_id, p.display_name,
         count(s.*) filter (where s.verdict <> 'void')::integer,
         count(s.*) filter (where s.verdict = 'right')::integer,
         coalesce(sum(s.points), 0)::integer
  from hunch.group_members m
  join hunch.profiles p on p.id = m.user_id
  left join hunch.settlements s on s.user_id = m.user_id
  where m.group_id = p_group_id and hunch.is_group_member(p_group_id)
  group by m.user_id, p.display_name
  order by 5 desc, 4 desc;
$$;

-- RPC: coins and the shop -------------------------------------------------------------

create or replace function hunch.buy_item(p_item_id text, p_group_id uuid default null) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_item hunch.shop_items;
begin
  select * into v_item from hunch.shop_items where id = p_item_id and category <> 'gift';
  if not found then raise exception 'unknown_item' using errcode = '22023'; end if;
  perform hunch.lock_wallet(v_user);

  if v_item.category = 'group' then
    if not exists (select 1 from hunch.groups g join hunch.group_members m on m.group_id = g.id
                   where g.id = p_group_id and g.kind = 'private' and m.user_id = v_user) then
      raise exception 'not_your_group' using errcode = 'P0001';
    end if;
    if exists (select 1 from hunch.group_perks where group_id = p_group_id and item_id = v_item.id) then
      raise exception 'already_owned' using errcode = 'P0001';
    end if;
    perform hunch.spend_coins(v_user, v_item.price, 'shop_item', v_item.id || ':' || p_group_id::text);
    insert into hunch.group_perks (group_id, item_id, bought_by) values (p_group_id, v_item.id, v_user);
  elsif v_item.category = 'help' then
    perform hunch.spend_coins(v_user, v_item.price, 'shop_item', v_item.id || ':' || gen_random_uuid()::text);
    insert into hunch.inventory as i (user_id, item_id, quantity) values (v_user, v_item.id, 1)
    on conflict (user_id, item_id) do update set quantity = i.quantity + 1;
  else
    if exists (select 1 from hunch.owned_items where user_id = v_user and item_id = v_item.id) then
      raise exception 'already_owned' using errcode = 'P0001';
    end if;
    perform hunch.spend_coins(v_user, v_item.price, 'shop_item', v_item.id);
    insert into hunch.owned_items (user_id, item_id) values (v_user, v_item.id);
    if v_item.category = 'look' then
      insert into hunch.equipped_items (user_id, slot, item_id) values (v_user, v_item.slot, v_item.id)
      on conflict (user_id, slot) do update set item_id = excluded.item_id;
    end if;
  end if;
end;
$$;

create or replace function hunch.toggle_look(p_item_id text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_slot text;
begin
  select s.slot into v_slot from hunch.shop_items s join hunch.owned_items o on o.item_id = s.id
  where s.id = p_item_id and s.category = 'look' and o.user_id = v_user;
  if v_slot is null then raise exception 'not_owned' using errcode = 'P0001'; end if;
  if exists (select 1 from hunch.equipped_items where user_id = v_user and slot = v_slot and item_id = p_item_id) then
    delete from hunch.equipped_items where user_id = v_user and slot = v_slot;
  else
    insert into hunch.equipped_items (user_id, slot, item_id) values (v_user, v_slot, p_item_id)
    on conflict (user_id, slot) do update set item_id = excluded.item_id;
  end if;
end;
$$;

-- Deep stats on one match: a stats pack if the player has one, otherwise 40 coins.
create or replace function hunch.unlock_deep_stats(p_fixture_id text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if exists (select 1 from hunch.deep_stats_unlocks where user_id = v_user and fixture_id = p_fixture_id) then return; end if;
  perform hunch.lock_wallet(v_user);
  update hunch.inventory set quantity = quantity - 1
  where user_id = v_user and item_id = 'h-stats' and quantity > 0;
  if not found then
    perform hunch.spend_coins(v_user, (select price from hunch.shop_items where id = 'h-stats'), 'stats_pack', p_fixture_id);
  end if;
  insert into hunch.deep_stats_unlocks (user_id, fixture_id) values (v_user, p_fixture_id);
end;
$$;

create or replace function hunch.send_gift(p_group_id uuid, p_recipient uuid, p_gift_id text) returns hunch.messages
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_gift hunch.shop_items;
  v_message hunch.messages;
begin
  select * into v_gift from hunch.shop_items where id = p_gift_id and category = 'gift';
  if not found then raise exception 'unknown_gift' using errcode = '22023'; end if;
  if not exists (select 1 from hunch.groups g where g.id = p_group_id and g.kind = 'private')
     or not hunch.is_group_member(p_group_id)
     or not exists (select 1 from hunch.group_members where group_id = p_group_id and user_id = p_recipient)
     or p_recipient = v_user then
    raise exception 'not_in_group' using errcode = 'P0001';
  end if;
  perform hunch.spend_coins(v_user, v_gift.price, 'gift_sent', gen_random_uuid()::text);
  insert into hunch.messages (group_id, author_id, body)
  values (p_group_id, v_user, jsonb_build_object('kind', 'gift', 'gift', v_gift.name, 'recipient', p_recipient))
  returning * into v_message;
  return v_message;
end;
$$;

-- Rewards. Every amount is decided here; the client only asks for a reward by id.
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

-- Pro's 600 coins, once a month per player. Run by the grant-pro-coins Edge Function
-- (and when a plan starts) with the service role.
create or replace function hunch.grant_pro_coins(p_user_id uuid) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_month text := to_char(now() at time zone 'Africa/Lagos', 'YYYY-MM');
begin
  perform hunch.lock_wallet(p_user_id);
  insert into hunch.coin_ledger (user_id, delta, reason, reference) values (p_user_id, 600, 'pro_grant', v_month)
  on conflict (user_id, reason, reference) do nothing;
  if not found then return false; end if;
  update hunch.profiles set pro_grant_month = v_month where id = p_user_id;
  return true;
end;
$$;

-- Only the server may grant coins outright.
revoke execute on function hunch.grant_pro_coins(uuid) from public, anon, authenticated;
revoke execute on function hunch.spend_coins(uuid, integer, text, text) from public, anon, authenticated;
revoke execute on function hunch.decrement_tally(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function hunch.refresh_pickers(uuid, text) from public, anon, authenticated;
revoke execute on function hunch.lock_wallet(uuid) from public, anon, authenticated;
