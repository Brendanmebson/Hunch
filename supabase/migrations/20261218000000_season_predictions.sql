-- Season predictions close at 12am on 4 January (Lagos), and a group's predictions show once they have.

update hunch.season_leagues set closes_at = '2027-01-04T00:00:00+01:00';

-- Totals only, and only after the deadline, so nobody can copy a prediction while it can still change.
-- Global's members can't read each other's rows, which is why this runs as its owner.
create or replace function hunch.group_season_calls(p_group_id uuid)
returns table (league text, players integer, winner text, winner_share integer, golden_boot_club text, top_four text[])
language sql stable security definer set search_path = '' as $$
  with picks as (
    select s.league, s.winner, s.golden_boot_club, s.top_four
    from hunch.season_picks s
    join hunch.season_leagues l on l.league = s.league and now() >= l.closes_at
    join hunch.group_members m on m.user_id = s.user_id and m.group_id = p_group_id
    where hunch.is_group_member(p_group_id)
  )
  select
    l.league,
    (select count(*) from picks p where p.league = l.league)::integer,
    w.winner,
    coalesce(w.share, 0),
    (select p.golden_boot_club from picks p where p.league = l.league and p.golden_boot_club is not null
      group by p.golden_boot_club order by count(*) desc, p.golden_boot_club limit 1),
    array(select t.club from picks p cross join lateral unnest(p.top_four) as t (club) where p.league = l.league
      group by t.club order by count(*) desc, t.club limit 4)
  from hunch.season_leagues l
  left join lateral (
    select p.winner, round(100.0 * count(*) / sum(count(*)) over ())::integer as share
    from picks p where p.league = l.league and p.winner is not null
    group by p.winner order by count(*) desc, p.winner limit 1
  ) w on true
  where now() >= l.closes_at and hunch.is_group_member(p_group_id)
  order by l.league;
$$;

revoke execute on function hunch.group_season_calls(uuid) from public, anon;
grant execute on function hunch.group_season_calls(uuid) to authenticated;
