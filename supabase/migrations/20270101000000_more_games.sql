-- Nine more mini games: Mystery Player, Football word, Higher or lower, Career path, Crest match,
-- Whistle, Offside, VAR and Scrambled. Limits and targets mirror GAME_RULES in packages/scoring/src/missions.ts.

alter table hunch.game_plays drop constraint game_plays_game_check;
alter table hunch.game_plays add constraint game_plays_game_check
  check (game in (
    'quiz', 'penalties', 'keepy-ups', 'saves', 'free-kick', 'dribble', 'crossbar',
    'mystery-player', 'football-word', 'higher-lower', 'career-path', 'crest-match', 'whistle', 'offside',
    'var', 'scrambled'
  ));

create or replace function hunch.record_game_play(p_game text, p_score integer) returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_today date := (now() at time zone 'Africa/Lagos')::date;
  v_rule record;
  v_paid integer := 0;
begin
  select r.* into v_rule
  from (values
    ('quiz', 10, 6),
    ('penalties', 5, 3),
    ('keepy-ups', 1000, 10),
    ('saves', 10, 6),
    ('free-kick', 5, 3),
    ('dribble', 1000, 15),
    ('crossbar', 5, 2),
    ('mystery-player', 8, 5),
    ('football-word', 6, 3),
    ('higher-lower', 1000, 8),
    ('career-path', 5, 3),
    ('crest-match', 10, 6),
    ('whistle', 5, 3),
    ('offside', 10, 6),
    ('var', 10, 6),
    ('scrambled', 5, 3)
  ) as r (game, max_score, coin_target)
  where r.game = p_game;
  if not found or p_score < 0 or p_score > v_rule.max_score then
    raise exception 'invalid_score' using errcode = '22023';
  end if;
  insert into hunch.game_plays as g (user_id, game, played_on, best)
  values (v_user, p_game, v_today, p_score)
  on conflict (user_id, game, played_on) do update set best = greatest(g.best, excluded.best);

  if p_score >= v_rule.coin_target then
    perform hunch.lock_wallet(v_user);
    insert into hunch.coin_ledger (user_id, delta, reason, reference)
    values (v_user, 2, 'game_reward', v_today::text || '|' || p_game)
    on conflict (user_id, reason, reference) do nothing;
    if found then v_paid := 2; end if;
  end if;
  return v_paid;
end;
$$;

-- As before, with higher or lower needing three right to count towards the streak.
create or replace function hunch.has_played_today(p_user_id uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = '' as $$
  with d as (select (now() at time zone 'Africa/Lagos')::date as today)
  select (auth.uid() is null or p_user_id = auth.uid()) and (exists (
    select 1 from hunch.picks, d
    where user_id = p_user_id and (saved_at at time zone 'Africa/Lagos')::date = d.today
  ) or exists (
    select 1 from hunch.game_plays, d
    where user_id = p_user_id and played_on = d.today
      and best >= case game
        when 'keepy-ups' then 5 when 'dribble' then 5 when 'saves' then 3 when 'higher-lower' then 3
        else 0 end
  ))
$$;

-- Hints in mini games cost coins, GAME_HINT_PRICE in packages/scoring/src/rewards.ts.
alter table hunch.coin_ledger drop constraint coin_ledger_reason_check;
alter table hunch.coin_ledger add constraint coin_ledger_reason_check check (reason in (
  'welcome', 'purchase', 'pro_grant', 'daily_check_in', 'right_picks_reward', 'streak_bonus',
  'invite_reward', 'season_reward', 'shop_item', 'gift_sent', 'stats_pack', 'refund', 'pass_reward',
  'invite_welcome', 'first_pick', 'mission_reward', 'game_reward', 'game_hint'
));

create function hunch.buy_game_hint(p_game text) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if p_game not in (
    'mystery-player', 'football-word', 'higher-lower', 'career-path', 'scrambled'
  ) then
    raise exception 'invalid_game' using errcode = '22023';
  end if;
  -- Each hint is its own purchase, so the reference is never repeated.
  perform hunch.spend_coins(hunch.require_user(), 50, 'game_hint', p_game || '|' || gen_random_uuid()::text);
end;
$$;
