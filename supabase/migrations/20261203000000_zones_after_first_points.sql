-- No promotion or relegation zones until somebody in the division has scored this week.
-- Same rule as rankDivision in packages/scoring/src/progress.ts.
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
           count(*) over ()::integer as size,
           max(points + 2 * called_it) over () as top_total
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
