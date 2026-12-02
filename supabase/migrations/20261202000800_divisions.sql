-- Weekly divisions and called-it picks. Same rules as packages/scoring/src/progress.ts:
-- divisions of up to 20, top three up, bottom three down, +2 for each right pick fewer
-- than 20% of the players on that market made (at least five of them).

-- Settlement records how much of Hunch backed each pick, and whether it was called it.
alter table hunch.settlements
  add column if not exists backed_share real check (backed_share is null or backed_share between 0 and 1),
  add column if not exists called_it boolean not null default false;

-- Who plays in which division each week. A player is placed the first time they open
-- the app that week, in the tier last week's finish earned them, so inactive players
-- don't fill divisions and no weekly job is needed.
create table if not exists hunch.division_members (
  week_start date not null,
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  tier smallint not null check (tier between 1 and 5),
  division_no integer not null check (division_no > 0),
  primary key (week_start, user_id)
);
create index if not exists division_members_division_idx on hunch.division_members (week_start, tier, division_no);
-- Read only through my_progress, which shows counts and never picks.
alter table hunch.division_members enable row level security;

-- Monday of the Lagos week an instant falls in.
create or replace function hunch.division_week_start(p_at timestamptz) returns date
language sql immutable set search_path = '' as $$
  select (p_at at time zone 'Africa/Lagos')::date - (extract(isodow from (p_at at time zone 'Africa/Lagos'))::integer - 1);
$$;

-- One division's week, ranked: total (points + 2 per called-it), right picks, called-it, name.
create or replace function hunch.division_table(p_week date, p_tier smallint, p_division integer)
returns table (
  user_id uuid, player_name text, rank integer, points integer, right_picks integer,
  called_it integer, total integer, zone text
)
language sql stable security definer set search_path = '' as $$
  with scores as (
    select m.user_id, p.display_name,
           coalesce(sum(s.points), 0)::integer as points,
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
    select *, points + 2 * called_it as total,
           row_number() over (order by points + 2 * called_it desc, right_picks desc, called_it desc, display_name)::integer as rank,
           count(*) over ()::integer as size
    from scores
  )
  select user_id, display_name, rank, points, right_picks, called_it, total,
         case
           when rank <= 3 and p_tier < 5 then 'promotion'
           when rank > size - 3 and rank > 3 and p_tier > 1 then 'relegation'
           else 'safe'
         end
  from ranked;
$$;
revoke execute on function hunch.division_table(date, smallint, integer) from public, anon, authenticated;

-- The player's division this week, placing them if they haven't been yet.
create or replace function hunch.ensure_division(p_user uuid) returns hunch.division_members
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_week date := hunch.division_week_start(now());
  v_member hunch.division_members;
  v_last hunch.division_members;
  v_zone text;
  v_tier smallint := 1;
  v_division integer;
begin
  select * into v_member from hunch.division_members where week_start = v_week and user_id = p_user;
  if found then return v_member; end if;

  -- Last time they played: promoted, relegated or staying.
  select * into v_last from hunch.division_members where user_id = p_user and week_start < v_week
  order by week_start desc limit 1;
  if found then
    select t.zone into v_zone from hunch.division_table(v_last.week_start, v_last.tier, v_last.division_no) t
    where t.user_id = p_user;
    v_tier := greatest(1, least(5, v_last.tier + case v_zone when 'promotion' then 1 when 'relegation' then -1 else 0 end));
  end if;

  -- The first division at that tier with room, or a new one. Locked so two players can't both take the 20th place.
  perform pg_advisory_xact_lock(hashtextextended('division:' || v_week::text || ':' || v_tier::text, 0));
  select m.division_no into v_division from hunch.division_members m
  where m.week_start = v_week and m.tier = v_tier
  group by m.division_no having count(*) < 20
  order by m.division_no limit 1;
  if v_division is null then
    select coalesce(max(m.division_no), 0) + 1 into v_division from hunch.division_members m
    where m.week_start = v_week and m.tier = v_tier;
  end if;

  insert into hunch.division_members (week_start, user_id, tier, division_no)
  values (v_week, p_user, v_tier, v_division)
  returning * into v_member;
  return v_member;
end;
$$;
revoke execute on function hunch.ensure_division(uuid) from public, anon, authenticated;

-- Everything the progress screen shows, for the signed-in player.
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

  -- Right picks in a row, oldest first; void picks don't count either way.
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
    ), '[]'::jsonb)
  );
end;
$$;
