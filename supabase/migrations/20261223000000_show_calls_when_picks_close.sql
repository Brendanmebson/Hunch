-- Hide-until-pick groups show their call once picks close, not only once the match starts.
-- With a matchweek deadline the two differ, and a player who missed it can no longer pick.
create or replace function hunch.can_see_group_call(p_group_id uuid, p_fixture_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select hunch.is_group_member(p_group_id) and (
    not (select g.hide_until_pick from hunch.groups g where g.id = p_group_id)
    or exists (select 1 from hunch.picks p where p.user_id = auth.uid() and p.fixture_id = p_fixture_id)
    or not hunch.fixture_open(p_fixture_id)
  );
$$;
