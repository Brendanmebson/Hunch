-- Season predictions earn points in the table once the season's results are in.
-- The numbers match packages/scoring/src/season-points.ts.

-- The settle-season function records winner, top four, relegated and Golden Boot. Top assists,
-- Golden Glove and the Ballon d'Or are entered by hand. Ties list every joint winner.
create table hunch.season_results (
  league text primary key references hunch.season_leagues (league),
  winner text,
  golden_boot text[] not null default '{}',
  top_assist text[] not null default '{}',
  golden_glove text[] not null default '{}',
  top_four text[] not null default '{}',
  relegated text[] not null default '{}'
);

create table hunch.season_ballon_dor_result (
  player text primary key
);

alter table hunch.season_results enable row level security;
alter table hunch.season_ballon_dor_result enable row level security;
create policy "Read season results" on hunch.season_results for select to authenticated using (true);
create policy "Read the Ballon d'Or result" on hunch.season_ballon_dor_result
  for select to authenticated using (true);

-- What one player's predictions have earned. Wrong calls cost nothing.
create or replace function hunch.season_points(p_user_id uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select (
    coalesce((
      select sum(
          case when p.winner = r.winner then 100 /* winner */ else 0 end
        + case when p.golden_boot = any (r.golden_boot) then 60 /* award */ else 0 end
        + case when p.top_assist = any (r.top_assist) then 60 else 0 end
        + case when p.golden_glove = any (r.golden_glove) then 60 else 0 end
        + 25 /* topFourClub */ * (select count(distinct c) from unnest(p.top_four) as c where c = any (r.top_four))
        + 30 /* relegatedClub */ * (select count(distinct c) from unnest(p.relegated) as c where c = any (r.relegated))
      )
      from hunch.season_picks p
      join hunch.season_results r on r.league = p.league
      where p.user_id = p_user_id
    ), 0)
    + case when exists (
        select 1 from hunch.season_ballon_dor b
        join hunch.season_ballon_dor_result r on r.player = b.player
        where b.user_id = p_user_id
      ) then 150 /* ballonDor */ else 0 end
  )::integer;
$$;
revoke execute on function hunch.season_points(uuid) from public, anon, authenticated;

-- The app adds these to the table it works out itself.
create or replace function hunch.group_season_points(p_group_id uuid)
returns table (user_id uuid, display_name text, points integer)
language sql stable security definer set search_path = '' as $$
  select m.user_id, p.display_name, hunch.season_points(m.user_id)
  from hunch.group_members m
  join hunch.profiles p on p.id = m.user_id
  where m.group_id = p_group_id and hunch.is_group_member(p_group_id)
    and hunch.season_points(m.user_id) > 0;
$$;
revoke execute on function hunch.group_season_points(uuid) from public, anon;
grant execute on function hunch.group_season_points(uuid) to authenticated;

-- Saving has to run as its owner: players have no write access to season_picks, so that this
-- function, with its deadline and limits, is the only way in. The top four is now held to four.
create or replace function hunch.save_season_picks(
  p_league text, p_winner text, p_golden_boot text, p_top_assist text, p_golden_glove text,
  p_top_four text[], p_relegated text[]
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_league hunch.season_leagues;
begin
  select * into v_league from hunch.season_leagues where league = p_league;
  if not found then raise exception 'unknown_league' using errcode = '22023'; end if;
  if now() >= v_league.closes_at then raise exception 'season_closed' using errcode = 'P0001'; end if;
  if not (coalesce(p_top_four, '{}') <@ v_league.clubs and coalesce(p_relegated, '{}') <@ v_league.clubs
          and (p_winner is null or p_winner = any (v_league.clubs))) then
    raise exception 'unknown_club' using errcode = '22023';
  end if;
  if cardinality(p_top_four) > 4 or cardinality(p_relegated) > v_league.relegation_places or p_top_four && p_relegated
     or (p_winner is not null and p_winner = any (p_relegated)) then
    raise exception 'invalid_season_picks' using errcode = '22023';
  end if;
  insert into hunch.season_picks
    (user_id, league, winner, golden_boot, top_assist, golden_glove, top_four, relegated, saved_at)
  values (v_user, p_league, p_winner, p_golden_boot, p_top_assist, p_golden_glove,
    coalesce(p_top_four, '{}'), coalesce(p_relegated, '{}'), now())
  on conflict (user_id, league) do update set
    winner = excluded.winner, golden_boot = excluded.golden_boot, top_assist = excluded.top_assist,
    golden_glove = excluded.golden_glove, top_four = excluded.top_four, relegated = excluded.relegated,
    saved_at = now();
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
  select user_id, display_name, sum(picks)::integer, sum(right_picks)::integer,
         (sum(points) + hunch.season_points(user_id))::integer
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
  select user_id, display_name, sum(picks)::integer, sum(right_picks)::integer,
         (sum(points) + hunch.season_points(user_id))::integer
  from weeks
  group by user_id, display_name
  order by 5 desc, 4 desc
  limit 50;
$$;
