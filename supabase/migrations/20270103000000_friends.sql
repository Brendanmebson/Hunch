-- Following, friends and blocking. Friends are people who follow each other, and they can see
-- each other's character and picture, the same as people in a shared private group.
-- The follow limit matches FOLLOWS_PER_DAY in packages/scoring/src/social-rules.ts.

create table hunch.follows (
  follower_id uuid not null references hunch.profiles (id) on delete cascade,
  followee_id uuid not null references hunch.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
create index follows_followee_idx on hunch.follows (followee_id);

create table hunch.blocks (
  blocker_id uuid not null references hunch.profiles (id) on delete cascade,
  blocked_id uuid not null references hunch.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index blocks_blocked_idx on hunch.blocks (blocked_id);

alter table hunch.follows enable row level security;
alter table hunch.blocks enable row level security;
revoke all on hunch.follows, hunch.blocks from anon, authenticated;
grant select on hunch.follows, hunch.blocks to authenticated;
create policy "Your follows" on hunch.follows for select to authenticated
  using (follower_id = auth.uid() or followee_id = auth.uid());
-- You see who you blocked, never who blocked you.
create policy "Your blocks" on hunch.blocks for select to authenticated using (blocker_id = auth.uid());

-- Whether either of two players has blocked the other.
create or replace function hunch.is_blocked_between(p_a uuid, p_b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from hunch.blocks
    where (blocker_id = p_a and blocked_id = p_b) or (blocker_id = p_b and blocked_id = p_a)
  );
$$;

-- Whether the signed-in player and this one follow each other and neither has blocked the other.
create or replace function hunch.is_friend(p_user_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and p_user_id <> auth.uid()
    and exists (select 1 from hunch.follows where follower_id = auth.uid() and followee_id = p_user_id)
    and exists (select 1 from hunch.follows where follower_id = p_user_id and followee_id = auth.uid())
    and not hunch.is_blocked_between(auth.uid(), p_user_id);
$$;

-- Friends see each other's profile row: username, picture and character.
create policy "Profiles of your friends" on hunch.profiles
  for select to authenticated using (hunch.is_friend(id));

create or replace function hunch.set_following(p_username text, p_following boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_target uuid;
begin
  select id into v_target from hunch.profiles where username = lower(btrim(coalesce(p_username, '')));
  if v_target is null then raise exception 'unknown_player' using errcode = 'P0002'; end if;
  if v_target = v_user then raise exception 'invalid_follow' using errcode = '22023'; end if;
  if not p_following then
    delete from hunch.follows where follower_id = v_user and followee_id = v_target;
    return;
  end if;
  if hunch.is_blocked_between(v_user, v_target) then raise exception 'blocked' using errcode = 'P0001'; end if;
  if exists (select 1 from hunch.follows where follower_id = v_user and followee_id = v_target) then return; end if;
  if (select count(*) from hunch.follows
      where follower_id = v_user
        and (created_at at time zone 'Africa/Lagos')::date = (now() at time zone 'Africa/Lagos')::date) >= 40 then
    raise exception 'follow_limit' using errcode = 'P0001';
  end if;
  insert into hunch.follows (follower_id, followee_id) values (v_user, v_target);
end;
$$;

-- Blocking ends the follow both ways.
create or replace function hunch.set_blocked(p_username text, p_blocked boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_target uuid;
begin
  select id into v_target from hunch.profiles where username = lower(btrim(coalesce(p_username, '')));
  if v_target is null then raise exception 'unknown_player' using errcode = 'P0002'; end if;
  if v_target = v_user then raise exception 'invalid_block' using errcode = '22023'; end if;
  if p_blocked then
    insert into hunch.blocks (blocker_id, blocked_id) values (v_user, v_target) on conflict do nothing;
    delete from hunch.follows
    where (follower_id = v_user and followee_id = v_target) or (follower_id = v_target and followee_id = v_user);
  else
    delete from hunch.blocks where blocker_id = v_user and blocked_id = v_target;
  end if;
end;
$$;

-- Everyone you follow or who follows you, minus anyone blocked either way.
create or replace function hunch.my_fans()
returns table (username text, display_name text, is_following boolean, follows_you boolean)
language sql stable security definer set search_path = '' as $$
  select p.username, p.display_name,
         exists (select 1 from hunch.follows f where f.follower_id = auth.uid() and f.followee_id = p.id),
         exists (select 1 from hunch.follows f where f.follower_id = p.id and f.followee_id = auth.uid())
  from hunch.profiles p
  where p.username is not null and p.id <> hunch.require_user()
    and not hunch.is_blocked_between(auth.uid(), p.id)
    and exists (
      select 1 from hunch.follows f
      where (f.follower_id = auth.uid() and f.followee_id = p.id) or (f.follower_id = p.id and f.followee_id = auth.uid())
    );
$$;

revoke execute on function
  hunch.is_blocked_between(uuid, uuid), hunch.is_friend(uuid), hunch.set_following(text, boolean),
  hunch.set_blocked(text, boolean), hunch.my_fans()
from public, anon;
grant execute on function
  hunch.is_blocked_between(uuid, uuid), hunch.is_friend(uuid), hunch.set_following(text, boolean),
  hunch.set_blocked(text, boolean), hunch.my_fans()
to authenticated, service_role;
