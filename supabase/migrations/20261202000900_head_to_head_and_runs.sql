-- Head-to-head: each week everyone in a division is paired with one opponent, in an
-- order shuffled by a hash of the week and their id. Runs: each private group member's
-- current run of right picks, for the badges in chat. Counts only, never picks.

create or replace function hunch.head_to_head(p_user uuid, p_member hunch.division_members) returns jsonb
language sql stable security definer set search_path = '' as $$
  with ordered as (
    select m.user_id, row_number() over (order by md5(m.week_start::text || m.user_id::text)) as position
    from hunch.division_members m
    where m.week_start = p_member.week_start and m.tier = p_member.tier and m.division_no = p_member.division_no
  ), me as (
    select position from ordered where user_id = p_user
  ), opponent as (
    select o.user_id from ordered o, me
    where o.position = case when me.position % 2 = 1 then me.position + 1 else me.position - 1 end
  ), totals as (
    select t.user_id, t.player_name, t.total
    from hunch.division_table(p_member.week_start, p_member.tier, p_member.division_no) t
  )
  select jsonb_build_object(
    'opponent', (select t.player_name from totals t join opponent o on o.user_id = t.user_id),
    'your_total', coalesce((select total from totals where user_id = p_user), 0),
    'their_total', coalesce((select t.total from totals t join opponent o on o.user_id = t.user_id), 0)
  );
$$;
revoke execute on function hunch.head_to_head(uuid, hunch.division_members) from public, anon, authenticated;

-- my_progress, now with this week's head-to-head.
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
    ), '[]'::jsonb),
    'head_to_head', hunch.head_to_head(v_user, v_member)
  );
end;
$$;

-- Each member's current run of right picks in a private group the caller belongs to.
create or replace function hunch.group_runs(p_group_id uuid)
returns table (player_name text, is_you boolean, run integer)
language sql stable security definer set search_path = '' as $$
  with ordered as (
    select s.user_id, s.verdict,
           row_number() over (partition by s.user_id order by f.kickoff_at desc, s.fixture_id desc, s.market_key desc) as recency
    from hunch.settlements s
    join hunch.fixtures f on f.id = s.fixture_id
    join hunch.group_members gm on gm.user_id = s.user_id and gm.group_id = p_group_id
    where s.verdict <> 'void'
  ), runs as (
    select user_id,
           coalesce(min(recency) filter (where verdict = 'wrong') - 1, count(*))::integer as run
    from ordered group by user_id
  )
  select p.display_name, gm.user_id = auth.uid(), r.run
  from hunch.group_members gm
  join hunch.profiles p on p.id = gm.user_id
  join runs r on r.user_id = gm.user_id
  where gm.group_id = p_group_id
    and r.run > 0
    and hunch.is_group_member(p_group_id)
    and exists (select 1 from hunch.groups g where g.id = p_group_id and g.kind = 'private')
  order by r.run desc, p.display_name;
$$;
