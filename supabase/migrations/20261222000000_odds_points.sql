-- Odds-based points: a right pick wins more the less likely it was, a wrong one loses 10, five picks
-- a match, one of them a Banker (double both ways). A week never counts below zero.
-- Matches packages/markets/src/pricing.ts, slip-rules.ts and packages/scoring.

-- Points are signed now. Picks settled under the old 1-or-3 scoring keep what they earned.
alter table hunch.settlements
  drop constraint if exists settlements_points_check,
  drop constraint if exists settlements_check;
alter table hunch.settlements add constraint settlements_points_check check (
  (verdict = 'right' and points >= 0) or (verdict = 'wrong' and points <= 0) or (verdict = 'void' and points = 0)
);

-- Five picks a match. The Banker is stored as market_key 'banker' and doesn't count.
create or replace function hunch.limit_picks() returns trigger
language plpgsql volatile security definer set search_path = '' as $$
begin
  if exists (
    select 1 from hunch.picks p
    join (select distinct user_id, fixture_id from changed) c on c.user_id = p.user_id and c.fixture_id = p.fixture_id
    where p.market_key <> 'banker'
    group by p.user_id, p.fixture_id
    having count(*) > 5
  ) then
    raise exception 'too_many_picks' using errcode = 'P0001';
  end if;
  return null;
end;
$$;

create trigger picks_limit_on_insert after insert on hunch.picks
  referencing new table as changed for each statement execute function hunch.limit_picks();
create trigger picks_limit_on_update after update on hunch.picks
  referencing new table as changed for each statement execute function hunch.limit_picks();

-- Points are priced from the scoring rates, so they stop moving once anyone has picked the match.
create or replace function hunch.freeze_prices() returns trigger
language plpgsql volatile security definer set search_path = '' as $$
begin
  if exists (select 1 from hunch.picks where fixture_id = old.id) then
    new.home_rate := old.home_rate;
    new.away_rate := old.away_rate;
    new.is_cup := old.is_cup;
  end if;
  return new;
end;
$$;

create trigger fixtures_freeze_prices before update on hunch.fixtures
  for each row execute function hunch.freeze_prices();

-- Custom scoring is now a weighting of 0 to 3 per type of market, applied to wins and losses.
update hunch.group_scoring g
set points = coalesce(
  (select jsonb_object_agg(e.key, least((e.value)::text::integer, 3)) from jsonb_each(g.points) as e),
  '{}'::jsonb
);

create or replace function hunch.set_group_scoring(p_group_id uuid, p_points jsonb) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform hunch.require_user();
  if not hunch.can_edit_group_scoring(p_group_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if jsonb_typeof(p_points) <> 'object' or exists (
    select 1 from jsonb_each(p_points) as e
    where e.key not in ('Result', 'Goals', 'Score', 'Handicap', 'Combos', 'Goalscorer', 'Players', 'Corners', 'Cards', 'Specials')
      or jsonb_typeof(e.value) <> 'number'
      or (e.value)::text !~ '^[0-3]$'
  ) then
    raise exception 'invalid_points' using errcode = '22023';
  end if;
  insert into hunch.group_scoring (group_id, points) values (p_group_id, p_points)
  on conflict (group_id) do update set points = excluded.points, updated_at = now();
end;
$$;

create or replace function hunch.group_table(p_group_id uuid)
returns table (user_id uuid, display_name text, picks integer, right_picks integer, points integer)
language sql stable security definer set search_path = '' as $$
  with weeks as (
    select m.user_id, p.display_name,
           count(s.*) filter (where s.verdict <> 'void') as picks,
           count(s.*) filter (where s.verdict = 'right') as right_picks,
           greatest(coalesce(sum(s.points), 0), 0) as points
    from hunch.group_members m
    join hunch.profiles p on p.id = m.user_id
    left join hunch.settlements s on s.user_id = m.user_id
    left join hunch.fixtures f on f.id = s.fixture_id
    where m.group_id = p_group_id and hunch.is_group_member(p_group_id)
    group by m.user_id, p.display_name, hunch.division_week_start(f.kickoff_at)
  )
  select user_id, display_name, sum(picks)::integer, sum(right_picks)::integer, sum(points)::integer
  from weeks
  group by user_id, display_name
  order by 5 desc, 4 desc;
$$;

create or replace function hunch.group_season_table(p_group_id uuid)
returns table (user_id uuid, display_name text, picks integer, right_picks integer, points integer)
language sql stable security definer set search_path = '' as $$
  with weeks as (
    select m.user_id, p.display_name,
           count(f.id) filter (where s.verdict <> 'void') as picks,
           count(f.id) filter (where s.verdict = 'right') as right_picks,
           greatest(coalesce(sum(case
             when f.id is null then 0
             when hunch.group_has_custom_scoring(p_group_id) then s.points * coalesce((gs.points ->> s.category)::integer, 1)
             else s.points
           end), 0), 0) as points
    from hunch.group_members m
    join hunch.profiles p on p.id = m.user_id
    left join hunch.group_scoring gs on gs.group_id = m.group_id
    left join hunch.settlements s on s.user_id = m.user_id
    left join hunch.fixtures f on f.id = s.fixture_id
      and f.kickoff_at >= make_date(extract(year from now() - interval '7 months')::integer, 8, 1)
    where m.group_id = p_group_id
      and hunch.is_group_member(p_group_id)
      and hunch.group_has_perk(p_group_id, 'gp-league')
    group by m.user_id, p.display_name, hunch.division_week_start(f.kickoff_at)
  )
  select user_id, display_name, sum(picks)::integer, sum(right_picks)::integer, sum(points)::integer
  from weeks
  group by user_id, display_name
  order by 5 desc, 4 desc
  limit 50;
$$;

create or replace function hunch.group_recap(p_group_id uuid)
returns table (user_id uuid, display_name text, right_picks integer, points integer)
language sql stable security definer set search_path = '' as $$
  select m.user_id, p.display_name,
         count(*) filter (where s.verdict = 'right')::integer,
         greatest(coalesce(sum(case
           when hunch.group_has_custom_scoring(p_group_id) then s.points * coalesce((gs.points ->> s.category)::integer, 1)
           else s.points
         end), 0), 0)::integer
  from hunch.group_members m
  join hunch.profiles p on p.id = m.user_id
  left join hunch.group_scoring gs on gs.group_id = m.group_id
  join hunch.settlements s on s.user_id = m.user_id
  join hunch.fixtures f on f.id = s.fixture_id and f.kickoff_at >= now() - interval '7 days'
  where m.group_id = p_group_id and hunch.is_group_member(p_group_id)
  group by m.user_id, p.display_name
  order by 4 desc, 3 desc
  limit 50;
$$;

-- One division's week: points (never below zero) + 10 per called-it.
create or replace function hunch.division_table(p_week date, p_tier smallint, p_division integer)
returns table (
  user_id uuid, player_name text, rank integer, points integer, right_picks integer,
  called_it integer, total integer, zone text
)
language sql stable security definer set search_path = '' as $$
  with scores as (
    select m.user_id, p.display_name,
           greatest(coalesce(sum(s.points), 0), 0)::integer as points,
           (count(s.*) filter (where s.verdict = 'right'))::integer as right_picks,
           (count(s.*) filter (where s.called_it))::integer as called_it
    from hunch.division_members m
    join hunch.profiles p on p.id = m.user_id
    left join hunch.settlements s on s.user_id = m.user_id
      and exists (
        select 1 from hunch.fixtures f
        where f.id = s.fixture_id and hunch.division_week_start(f.kickoff_at) = p_week
      )
    where m.week_start = p_week and m.tier = p_tier and m.division_no = p_division
    group by m.user_id, p.display_name
  ), ranked as (
    select *, points + 10 * called_it as total,
           row_number() over (order by points + 10 * called_it desc, right_picks desc, called_it desc, display_name)::integer as rank,
           count(*) over ()::integer as size,
           max(points + 10 * called_it) over () as top_total
    from scores
  )
  select user_id, display_name, rank, points, right_picks, called_it, total,
         case
           when top_total = 0 then 'safe'
           when rank <= 3 and p_tier < 5 then 'promotion'
           when rank > size - 3 and rank > 3 and p_tier > 1 then 'relegation'
           else 'safe'
         end
  from ranked;
$$;
revoke execute on function hunch.division_table(date, smallint, integer) from public, anon, authenticated;
