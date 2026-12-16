-- Searching for players and opening their pages. Only usernames, divisions and who follows whom
-- are shown: never picks, messages or coins.

-- Where a player stands in this week's division, if they've been placed. Nothing otherwise.
create or replace function hunch.player_standing(p_user uuid)
returns table (tier smallint, division_no integer, rank integer, points integer)
language sql stable security definer set search_path = '' as $$
  select m.tier, m.division_no, coalesce(t.rank, 0), coalesce(t.points, 0)
  from hunch.division_members m
  left join lateral (
    select d.rank, d.points from hunch.division_table(m.week_start, m.tier, m.division_no) d
    where d.user_id = p_user
  ) t on true
  where m.week_start = hunch.division_week_start(now()) and m.user_id = p_user;
$$;

-- One player as lists show them, from the signed-in player's side.
create or replace function hunch.player_row(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'username', p.username,
    'name', p.display_name,
    'tier', coalesce(s.tier, 1),
    'rank', coalesce(s.rank, 0),
    'isFollowing', exists (select 1 from hunch.follows f where f.follower_id = auth.uid() and f.followee_id = p.id),
    'followsYou', exists (select 1 from hunch.follows f where f.follower_id = p.id and f.followee_id = auth.uid())
  )
  from hunch.profiles p
  left join lateral hunch.player_standing(p.id) s on true
  where p.id = p_user and p.username is not null;
$$;

-- Usernames containing the words typed, best matches first. Anyone either of you has blocked is left out.
create or replace function hunch.search_players(p_query text) returns setof jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_me uuid := hunch.require_user();
  v_query text := lower(btrim(coalesce(p_query, '')));
  v_like text;
begin
  if char_length(v_query) < 2 then return; end if;
  v_like := replace(replace(replace(v_query, '\', '\\'), '%', '\%'), '_', '\_');
  return query
    select hunch.player_row(p.id)
    from hunch.profiles p
    where p.username is not null and p.id <> v_me
      and p.username like '%' || v_like || '%'
      and not hunch.is_blocked_between(v_me, p.id)
    order by (p.username = v_query) desc, (p.username like v_like || '%') desc, p.username
    limit 20;
end;
$$;

-- A player's page, or nothing if there is no such player or they've blocked you.
create or replace function hunch.get_player(p_username text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_me uuid := hunch.require_user();
  v_target uuid;
  v_club text;
  v_points integer;
  v_followers jsonb;
  v_following jsonb;
  v_friends jsonb;
begin
  select id, favourite_club into v_target, v_club
  from hunch.profiles where username = lower(btrim(coalesce(p_username, '')));
  if v_target is null or v_target = v_me then return null; end if;
  if exists (select 1 from hunch.blocks where blocker_id = v_target and blocked_id = v_me) then return null; end if;
  select coalesce(s.points, 0) into v_points from hunch.player_standing(v_target) s;

  select coalesce(jsonb_agg(hunch.player_row(x.follower_id)), '[]'::jsonb) into v_followers
  from (select follower_id from hunch.follows f
        where f.followee_id = v_target and not hunch.is_blocked_between(v_me, f.follower_id)
        order by f.created_at desc limit 30) x;
  select coalesce(jsonb_agg(hunch.player_row(x.followee_id)), '[]'::jsonb) into v_following
  from (select followee_id from hunch.follows f
        where f.follower_id = v_target and not hunch.is_blocked_between(v_me, f.followee_id)
        order by f.created_at desc limit 30) x;
  select coalesce(jsonb_agg(hunch.player_row(x.follower_id)), '[]'::jsonb) into v_friends
  from (select a.follower_id from hunch.follows a
        join hunch.follows b on b.follower_id = v_target and b.followee_id = a.follower_id
        where a.followee_id = v_target and not hunch.is_blocked_between(v_me, a.follower_id)
        limit 30) x;

  return hunch.player_row(v_target) || jsonb_build_object(
    'favouriteClub', v_club,
    'points', coalesce(v_points, 0),
    'isBlocked', exists (select 1 from hunch.blocks where blocker_id = v_me and blocked_id = v_target),
    'fans', jsonb_build_object('friends', v_friends, 'followers', v_followers, 'following', v_following)
  );
end;
$$;

revoke execute on function
  hunch.player_standing(uuid), hunch.player_row(uuid), hunch.search_players(text), hunch.get_player(text)
from public, anon;
grant execute on function hunch.search_players(text), hunch.get_player(text) to authenticated, service_role;
grant execute on function hunch.player_standing(uuid), hunch.player_row(uuid) to service_role;
