-- More mini games, coins for playing them, and a harder economy.
--
-- Game rules match GAME_RULES in packages/scoring/src/missions.ts; prices match
-- catalogue.ts and avatar.ts. Change them together.

update hunch.shop_items as s set price = p.price
from (values
  ('fr-gold', 3000),
  ('fr-chalk', 1500),
  ('fr-silver', 1900),
  ('fr-neon', 2500),
  ('nc-yel', 1200),
  ('nc-red', 1200),
  ('nc-green', 1400),
  ('nc-blue', 1400),
  ('cr-retro', 2000),
  ('th-night', 1800),
  ('th-derby', 1800),
  ('th-pitch', 1600),
  ('th-sunset', 1600),
  ('st-pidgin', 1500),
  ('st-match', 1500),
  ('st-wahala', 1750),
  ('st-terrace', 1750),
  ('st-tactics', 1750),
  ('gp-big', 4000),
  ('gp-crest', 2500),
  ('gp-score', 3000),
  ('gp-league', 5000),
  ('h-shield', 600),
  ('h-double', 400),
  ('h-stats', 150),
  ('gift-trophy', 270),
  ('gift-boot', 420),
  ('gift-glove', 360),
  ('gift-hattrick', 600),
  ('gift-redcard', 180),
  ('gift-spoon', 150),
  ('hs-waves', 1000),
  ('hs-twists', 1300),
  ('hs-curly', 1600),
  ('hs-mohawk', 2000),
  ('top-hoops', 1300),
  ('top-denim', 1700),
  ('top-keeper', 1800),
  ('top-stripes', 2000),
  ('top-ankara', 2500),
  ('top-puffer', 3000),
  ('top-flame', 3500),
  ('top-gold', 4000),
  ('top-diamond', 5000),
  ('bot-denim', 1000),
  ('bot-cargo', 1200),
  ('bot-track', 1500),
  ('bot-tailored', 2100),
  ('bot-gold', 3000),
  ('boot-slides', 900),
  ('boot-red', 1400),
  ('boot-neon', 1600),
  ('boot-blaze', 1900),
  ('boot-studs', 2100),
  ('boot-gold', 2500),
  ('boot-diamond', 4000),
  ('ex-cap', 1000),
  ('ex-bucket', 1400),
  ('ex-crown', 5000),
  ('ex-shades', 1200),
  ('ex-glasses', 900),
  ('ex-chain', 2000),
  ('ex-scarf', 1300),
  ('ex-armband', 1500),
  ('ex-wristband', 800),
  ('ex-watch', 1600),
  ('bg-sunset', 1500),
  ('bg-floodlights', 2000),
  ('bg-stadium', 2250),
  ('bg-confetti', 3000),
  ('bg-neon', 4000)
) as p (id, price)
where s.id = p.id;

alter table hunch.game_plays drop constraint game_plays_game_check;
alter table hunch.game_plays add constraint game_plays_game_check
  check (game in ('quiz', 'penalties', 'keepy-ups', 'saves', 'free-kick', 'dribble', 'crossbar'));

alter table hunch.coin_ledger drop constraint coin_ledger_reason_check;
alter table hunch.coin_ledger add constraint coin_ledger_reason_check check (reason in (
  'welcome', 'purchase', 'pro_grant', 'daily_check_in', 'right_picks_reward', 'streak_bonus',
  'invite_reward', 'season_reward', 'shop_item', 'gift_sent', 'stats_pack', 'refund', 'pass_reward',
  'invite_welcome', 'first_pick', 'mission_reward', 'game_reward'
));

-- Keeps the day's best score and pays 2 coins the first time it reaches the game's target.
drop function hunch.record_game_play(text, integer);
create function hunch.record_game_play(p_game text, p_score integer) returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_today date := (now() at time zone 'Africa/Lagos')::date;
  v_rule record;
  v_paid integer := 0;
begin
  select r.* into v_rule
  from (values
    ('quiz', 5, 3),
    ('penalties', 5, 3),
    ('keepy-ups', 1000, 10),
    ('saves', 10, 6),
    ('free-kick', 5, 3),
    ('dribble', 1000, 15),
    ('crossbar', 5, 2)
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

-- As before, with the least each game needs to count towards the streak.
create or replace function hunch.has_played_today(p_user_id uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = '' as $$
  with d as (select (now() at time zone 'Africa/Lagos')::date as today)
  select (auth.uid() is null or p_user_id = auth.uid()) and (exists (
    select 1 from hunch.picks, d
    where user_id = p_user_id and (saved_at at time zone 'Africa/Lagos')::date = d.today
  ) or exists (
    select 1 from hunch.game_plays, d
    where user_id = p_user_id and played_on = d.today
      and best >= case game when 'keepy-ups' then 5 when 'dribble' then 5 when 'saves' then 3 else 0 end
  ))
$$;
