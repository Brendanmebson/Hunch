-- A head-to-head for every group, with the weekly totals its table is worked out from.
--
-- Each week's players come back in pairing order (first plays second, and so on), shuffled by
-- the same hash as hunch.head_to_head. Global is too big for one list, so it uses the caller's
-- division. Totals match hunch.division_table: points plus 2 for every called-it. Counts only.

create or replace function hunch.group_head_to_head(p_group_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_week date := hunch.division_week_start(now());
  v_kind text;
begin
  if not hunch.is_group_member(p_group_id) then raise exception 'not_member' using errcode = 'P0001'; end if;
  select g.kind into v_kind from hunch.groups g where g.id = p_group_id;
  if v_kind = 'global' then perform hunch.ensure_division(v_user); end if;

  return coalesce((
    with weeks as (
      -- This week and the ten before it.
      select v_week - 7 * n as week_start from generate_series(0, 10) as n
    ), players as (
      select w.week_start, m.user_id
      from weeks w
      join hunch.division_members me on me.week_start = w.week_start and me.user_id = v_user
      join hunch.division_members m
        on m.week_start = me.week_start and m.tier = me.tier and m.division_no = me.division_no
      where v_kind = 'global'
      union all
      select w.week_start, gm.user_id
      from weeks w
      join hunch.group_members gm
        on gm.group_id = p_group_id and hunch.division_week_start(gm.joined_at) <= w.week_start
      where v_kind <> 'global'
    ), totals as (
      select p.week_start, p.user_id,
             (coalesce(sum(s.points), 0) + 2 * count(s.*) filter (where s.called_it))::integer as total,
             count(s.*) as settled
      from players p
      left join hunch.settlements s on s.user_id = p.user_id
        and exists (
          select 1 from hunch.fixtures f
          where f.id = s.fixture_id and hunch.division_week_start(f.kickoff_at) = p.week_start
        )
      group by p.week_start, p.user_id
    ), by_week as (
      select t.week_start,
             jsonb_agg(
               jsonb_build_object('player_name', pr.display_name, 'is_you', t.user_id = v_user, 'total', t.total)
               order by md5(t.week_start::text || t.user_id::text)
             ) as players,
             sum(t.settled) as settled
      from totals t
      join hunch.profiles pr on pr.id = t.user_id
      group by t.week_start
    )
    -- A past week nobody had a match settled in was never played.
    select jsonb_agg(jsonb_build_object('week_start', week_start, 'players', players) order by week_start desc)
    from by_week
    where week_start = v_week or settled > 0
  ), '[]'::jsonb);
end;
$$;
revoke execute on function hunch.group_head_to_head(uuid) from public, anon;
grant execute on function hunch.group_head_to_head(uuid) to authenticated;
