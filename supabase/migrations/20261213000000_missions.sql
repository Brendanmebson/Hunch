-- Missions, side quests and mini games.
--
-- The targets and amounts match packages/scoring/src/missions.ts. Change them together.
-- Game scores come from the browser, so they can be faked: they only ever unlock the small,
-- capped mission rewards below.

alter table hunch.coin_ledger drop constraint coin_ledger_reason_check;
alter table hunch.coin_ledger add constraint coin_ledger_reason_check check (reason in (
  'welcome', 'purchase', 'pro_grant', 'daily_check_in', 'right_picks_reward', 'streak_bonus',
  'invite_reward', 'season_reward', 'shop_item', 'gift_sent', 'stats_pack', 'refund', 'pass_reward',
  'invite_welcome', 'first_pick', 'mission_reward'
));

-- One row per player, game and Lagos day, keeping that day's best score.
create table hunch.game_plays (
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  game text not null check (game in ('quiz', 'penalties', 'keepy-ups')),
  played_on date not null,
  best integer not null check (best between 0 and 1000),
  primary key (user_id, game, played_on)
);
alter table hunch.game_plays enable row level security;
-- No policies: only the functions below read or write it.

create or replace function hunch.record_game_play(p_game text, p_score integer) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if p_score < 0 or p_score > (case when p_game = 'keepy-ups' then 1000 else 5 end) then
    raise exception 'invalid_score' using errcode = '22023';
  end if;
  insert into hunch.game_plays as g (user_id, game, played_on, best)
  values (v_user, p_game, (now() at time zone 'Africa/Lagos')::date, p_score)
  on conflict (user_id, game, played_on) do update set best = greatest(g.best, excluded.best);
end;
$$;

-- The check-in (and so the streak) waits until the player has called a match or finished a game
-- today. Keepy-ups needs 5, as STREAK_KEEPY_UPS says.
create or replace function hunch.has_played_today(p_user_id uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = '' as $$
  with d as (select (now() at time zone 'Africa/Lagos')::date as today)
  select (auth.uid() is null or p_user_id = auth.uid()) and (exists (
    select 1 from hunch.picks, d
    where user_id = p_user_id and (saved_at at time zone 'Africa/Lagos')::date = d.today
  ) or exists (
    select 1 from hunch.game_plays, d
    where user_id = p_user_id and played_on = d.today and (game <> 'keepy-ups' or best >= 5)
  ))
$$;
-- Only a player's own answer is readable from the app.
revoke execute on function hunch.has_played_today(uuid) from public, anon;

-- Refusing the ledger row undoes the whole of claim_reward, the streak update included.
create or replace function hunch.require_play_before_check_in() returns trigger
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not hunch.has_played_today(new.user_id) then
    raise exception 'reward_not_ready' using errcode = 'P0001', detail = 'Call a match or play a game first';
  end if;
  return new;
end;
$$;

create trigger check_in_needs_play before insert on hunch.coin_ledger
  for each row when (new.reason = 'daily_check_in') execute function hunch.require_play_before_check_in();

-- What the signed-in player has done today, this week (from Monday) and ever.
create or replace function hunch.mission_counts() returns jsonb
language sql stable security definer set search_path = '' as $$
  with d as (
    select (now() at time zone 'Africa/Lagos')::date as today,
           date_trunc('week', now() at time zone 'Africa/Lagos')::date as monday
  )
  select jsonb_build_object(
    'today', jsonb_build_object(
      'matchesPicked', (select count(distinct fixture_id) from hunch.picks
        where user_id = auth.uid() and (saved_at at time zone 'Africa/Lagos')::date = d.today),
      'messagesSent', (select count(*) from hunch.messages
        where author_id = auth.uid() and (sent_at at time zone 'Africa/Lagos')::date = d.today),
      'gamesPlayed', (select count(*) from hunch.game_plays where user_id = auth.uid() and played_on = d.today)
    ),
    'week', jsonb_build_object(
      'matchesPicked', (select count(distinct fixture_id) from hunch.picks
        where user_id = auth.uid() and (saved_at at time zone 'Africa/Lagos')::date >= d.monday),
      'rightPicks', (select count(*) from hunch.settlements s join hunch.fixtures f on f.id = s.fixture_id
        where s.user_id = auth.uid() and s.verdict = 'right' and (f.kickoff_at at time zone 'Africa/Lagos')::date >= d.monday),
      'gameDays', (select count(distinct played_on) from hunch.game_plays
        where user_id = auth.uid() and played_on >= d.monday)
    ),
    'ever', jsonb_build_object(
      'matchesPicked', (select count(distinct fixture_id) from hunch.picks where user_id = auth.uid()),
      'privateGroups', (select count(*) from hunch.group_members m join hunch.groups g on g.id = m.group_id
        where m.user_id = auth.uid() and g.kind = 'private'),
      'seasonPicks', (select count(*) from hunch.season_picks where user_id = auth.uid()),
      'hasClub', (select count(*) from hunch.profiles where id = auth.uid() and favourite_club is not null),
      'bestPenalties', (select coalesce(max(best), 0) from hunch.game_plays where user_id = auth.uid() and game = 'penalties'),
      'bestKeepyUps', (select coalesce(max(best), 0) from hunch.game_plays where user_id = auth.uid() and game = 'keepy-ups')
    )
  )
  from d
$$;

create or replace function hunch.claimed_missions() returns setof text
language sql stable security definer set search_path = '' as $$
  select reference from hunch.coin_ledger where user_id = auth.uid() and reason = 'mission_reward'
$$;

-- Pays one finished mission, once per day, week or ever. The claim id is "mission:<id>:<period>".
create or replace function hunch.claim_mission(p_claim_id text) returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_id text := split_part(p_claim_id, ':', 2);
  v_rule record;
  v_period text;
begin
  select r.* into v_rule
  from (values
    ('d-pick', 'daily', 'today', 'matchesPicked', 1, 2),
    ('d-chat', 'daily', 'today', 'messagesSent', 1, 1),
    ('d-game', 'daily', 'today', 'gamesPlayed', 1, 2),
    ('w-calls', 'weekly', 'week', 'matchesPicked', 5, 10),
    ('w-right', 'weekly', 'week', 'rightPicks', 6, 15),
    ('w-games', 'weekly', 'week', 'gameDays', 3, 10),
    ('s-squad', 'quest', 'ever', 'privateGroups', 1, 20),
    ('s-club', 'quest', 'ever', 'hasClub', 1, 10),
    ('s-season', 'quest', 'ever', 'seasonPicks', 1, 20),
    ('s-regular', 'quest', 'ever', 'matchesPicked', 25, 50),
    ('s-penalties', 'quest', 'ever', 'bestPenalties', 5, 20),
    ('s-keepy', 'quest', 'ever', 'bestKeepyUps', 20, 20)
  ) as r (id, kind, span, counter, target, coins)
  where r.id = v_id;
  if not found then raise exception 'reward_not_ready' using errcode = 'P0001'; end if;

  v_period := case v_rule.kind
    when 'daily' then ((now() at time zone 'Africa/Lagos')::date)::text
    when 'weekly' then (date_trunc('week', now() at time zone 'Africa/Lagos')::date)::text
    else 'once'
  end;
  if p_claim_id <> 'mission:' || v_id || ':' || v_period then
    raise exception 'reward_not_ready' using errcode = 'P0001';
  end if;

  perform hunch.lock_wallet(v_user);
  if coalesce((hunch.mission_counts() -> v_rule.span ->> v_rule.counter)::integer, 0) < v_rule.target then
    raise exception 'reward_not_ready' using errcode = 'P0001';
  end if;
  insert into hunch.coin_ledger (user_id, delta, reason, reference)
  values (v_user, v_rule.coins, 'mission_reward', p_claim_id);
  return v_rule.coins;
exception when unique_violation then
  raise exception 'reward_not_ready' using errcode = 'P0001', detail = 'Already claimed';
end;
$$;

create index game_plays_game_idx on hunch.game_plays (game, played_on);

-- A group's mini game leaderboard (top ten, plus the caller) and ten latest scores, as
-- buildGameBoard in packages/scoring does it. Members only.
create or replace function hunch.group_game_board(p_group_id uuid, p_game text, p_week_only boolean)
returns jsonb language sql stable security definer set search_path = '' as $$
  with plays as (
    select g.user_id, p.display_name, g.played_on, g.best
    from hunch.group_members m
    join hunch.game_plays g on g.user_id = m.user_id and g.game = p_game
    join hunch.profiles p on p.id = g.user_id
    where m.group_id = p_group_id and hunch.is_group_member(p_group_id)
      and (not p_week_only or g.played_on >= date_trunc('week', now() at time zone 'Africa/Lagos')::date)
  ), ranked as (
    select user_id, display_name, max(best) as best, count(*) as days,
           row_number() over (order by max(best) desc, count(*) desc, display_name) as rank
    from plays group by user_id, display_name
  )
  select jsonb_build_object(
    'rows', coalesce((
      select jsonb_agg(to_jsonb(r) order by r.rank) from ranked r where r.rank <= 10 or r.user_id = auth.uid()
    ), '[]'::jsonb),
    'history', coalesce((
      select jsonb_agg(to_jsonb(h) order by h.played_on desc, h.best desc)
      from (select * from plays order by played_on desc, best desc limit 10) h
    ), '[]'::jsonb)
  )
$$;
