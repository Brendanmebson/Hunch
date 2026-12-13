-- Growth: invites that pay both sides once the friend plays, pick reminders, and a few events to measure with.
--
-- The amounts match packages/scoring: rewards.ts (COIN_REWARDS.inviteFriend, INVITE_WELCOME_COINS).
-- Also FIRST_PICK_COINS. Change them together.
--
-- 1. Invite rewards: joining a group no longer pays the owner. It records a pending reward; the owner
--    (50 coins) and the friend (25 coins) are both paid the first time the friend saves any pick.
-- 2. Reminders: players can opt out, and users_to_remind() lists who has made no picks on matches
--    that are about to lock. The send-reminders Edge Function emails them.
-- 3. Events: the few things only the browser knows (a shared invite or result), and a growth_funnel view.

-- 1. Invite rewards ------------------------------------------------------------------

alter table hunch.coin_ledger drop constraint coin_ledger_reason_check;
alter table hunch.coin_ledger add constraint coin_ledger_reason_check check (reason in (
  'welcome', 'purchase', 'pro_grant', 'daily_check_in', 'right_picks_reward', 'streak_bonus',
  'invite_reward', 'season_reward', 'shop_item', 'gift_sent', 'stats_pack', 'refund', 'pass_reward',
  'invite_welcome', 'first_pick'
));

create table hunch.invite_rewards (
  group_id uuid not null references hunch.groups (id) on delete cascade,
  joiner_id uuid not null references hunch.profiles (id) on delete cascade,
  inviter_id uuid not null references hunch.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  -- Set when the friend's first pick pays both sides. Null while it waits.
  paid_at timestamptz,
  primary key (group_id, joiner_id)
);
create index invite_rewards_pending_idx on hunch.invite_rewards (joiner_id) where paid_at is null;
alter table hunch.invite_rewards enable row level security;
-- No policies: only the functions below read or write it.

-- Joining a private group by code. The owner and the friend are paid after the friend's first pick.
create or replace function hunch.join_group(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_group hunch.groups;
  v_members integer;
begin
  select * into v_group from hunch.groups where invite_code = upper(btrim(p_code)) and kind = 'private';
  if not found then return jsonb_build_object('status', 'not_found'); end if;
  if exists (select 1 from hunch.group_members where group_id = v_group.id and user_id = v_user) then
    return jsonb_build_object('status', 'already_member', 'group_id', v_group.id);
  end if;
  select count(*) into v_members from hunch.group_members where group_id = v_group.id;
  if v_members >= v_group.max_members and not exists (
    select 1 from hunch.group_perks where group_id = v_group.id and item_id = 'gp-big'
  ) then
    return jsonb_build_object('status', 'group_full');
  end if;
  insert into hunch.group_members (group_id, user_id) values (v_group.id, v_user);
  if v_group.owner_id is not null and v_group.owner_id <> v_user then
    insert into hunch.invite_rewards (group_id, joiner_id, inviter_id)
    values (v_group.id, v_user, v_group.owner_id)
    on conflict (group_id, joiner_id) do nothing;
  end if;
  return jsonb_build_object('status', 'joined', 'group_id', v_group.id);
end;
$$;

-- Pays every waiting invite reward for a player the moment they save a pick.
create or replace function hunch.pay_invite_rewards() returns trigger
language plpgsql volatile security definer set search_path = '' as $$
begin
  with due as (
    update hunch.invite_rewards set paid_at = now()
    where joiner_id = new.user_id and paid_at is null
    returning group_id, joiner_id, inviter_id
  ), inviter_pay as (
    insert into hunch.coin_ledger (user_id, delta, reason, reference)
    select inviter_id, 50, 'invite_reward', joiner_id::text from due
    on conflict (user_id, reason, reference) do nothing
    returning 1
  )
  insert into hunch.coin_ledger (user_id, delta, reason, reference)
  select joiner_id, 25, 'invite_welcome', group_id::text from due
  on conflict (user_id, reason, reference) do nothing;
  return new;
end;
$$;

create trigger invite_rewards_on_pick after insert on hunch.picks
  for each row execute function hunch.pay_invite_rewards();

-- Custom scoring (the gp-score perk, or Group Pro): a group's own points per type of market.
alter table hunch.settlements add column category text;

create table hunch.group_scoring (
  group_id uuid primary key references hunch.groups (id) on delete cascade,
  points jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table hunch.group_scoring enable row level security;
-- No policies: read and written through the two functions below.

create or replace function hunch.group_has_custom_scoring(p_group_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from hunch.group_perks where group_id = p_group_id and item_id = 'gp-score')
    or exists (
      select 1 from hunch.subscriptions
      where group_id = p_group_id and plan = 'group_pro' and status in ('active', 'non_renewing')
    )
$$;

-- The group's creator, whoever bought the perk, or whoever pays its Group Pro may change the points.
create or replace function hunch.can_edit_group_scoring(p_group_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select hunch.is_group_member(p_group_id) and hunch.group_has_custom_scoring(p_group_id) and (
    exists (select 1 from hunch.groups where id = p_group_id and owner_id = auth.uid())
    or exists (select 1 from hunch.group_perks where group_id = p_group_id and item_id = 'gp-score' and bought_by = auth.uid())
    or exists (
      select 1 from hunch.subscriptions
      where group_id = p_group_id and plan = 'group_pro' and status in ('active', 'non_renewing') and user_id = auth.uid()
    )
  )
$$;

create or replace function hunch.get_group_scoring(p_group_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'is_unlocked', hunch.group_has_custom_scoring(p_group_id),
    'can_edit', hunch.can_edit_group_scoring(p_group_id),
    'rules', case when hunch.group_has_custom_scoring(p_group_id)
      then coalesce((select points from hunch.group_scoring where group_id = p_group_id), '{}'::jsonb)
      else '{}'::jsonb end
  )
  where hunch.is_group_member(p_group_id)
$$;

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
      or (e.value)::text !~ '^([0-9]|10)$'
  ) then
    raise exception 'invalid_points' using errcode = '22023';
  end if;
  insert into hunch.group_scoring (group_id, points) values (p_group_id, p_points)
  on conflict (group_id) do update set points = excluded.points, updated_at = now();
end;
$$;

-- The weekly recap: each member's right picks and points on matches from the last seven days.
create or replace function hunch.group_recap(p_group_id uuid)
returns table (user_id uuid, display_name text, right_picks integer, points integer)
language sql stable security definer set search_path = '' as $$
  select m.user_id, p.display_name,
         count(*) filter (where s.verdict = 'right')::integer,
         coalesce(sum(case
           when s.verdict = 'right' and hunch.group_has_custom_scoring(p_group_id) then coalesce((gs.points ->> s.category)::integer, s.points)
           else s.points
         end), 0)::integer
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

-- A one-off bonus the first time a player saves any pick: enough to try something in the shop early.
create or replace function hunch.pay_first_pick() returns trigger
language plpgsql volatile security definer set search_path = '' as $$
begin
  insert into hunch.coin_ledger (user_id, delta, reason, reference)
  values (new.user_id, 100, 'first_pick', 'first')
  on conflict (user_id, reason, reference) do nothing;
  return new;
end;
$$;

create trigger first_pick_bonus after insert on hunch.picks
  for each row execute function hunch.pay_first_pick();

-- 2. Reminders -------------------------------------------------------------------------

alter table hunch.profiles add column reminders boolean not null default true;

create table hunch.reminder_log (
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  fixture_id text not null references hunch.fixtures (id) on delete cascade,
  sent_at timestamptz not null default now(),
  primary key (user_id, fixture_id)
);
alter table hunch.reminder_log enable row level security;

-- WhatsApp numbers, opt-in. Not on profiles: group members can read each other's profile rows.
create table hunch.whatsapp_contacts (
  user_id uuid primary key references hunch.profiles (id) on delete cascade,
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  opted_in_at timestamptz not null default now()
);
alter table hunch.whatsapp_contacts enable row level security;
-- No policies: players reach their own number through the two functions below.

create or replace function hunch.get_whatsapp() returns text
language sql stable security definer set search_path = '' as $$
  select phone from hunch.whatsapp_contacts where user_id = auth.uid()
$$;

-- A null or empty number removes it.
create or replace function hunch.set_whatsapp(p_phone text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if coalesce(p_phone, '') = '' then
    delete from hunch.whatsapp_contacts where user_id = v_user;
  else
    insert into hunch.whatsapp_contacts (user_id, phone) values (v_user, p_phone)
    on conflict (user_id) do update set phone = excluded.phone, opted_in_at = now();
  end if;
end;
$$;

create or replace function hunch.set_reminders(p_on boolean) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  update hunch.profiles set reminders = coalesce(p_on, true) where id = v_user;
end;
$$;

-- Players who are in a private group, have reminders on, and have made no pick on any match that
-- locks inside the window, with those matches. A match is listed for a player at most once.
create or replace function hunch.users_to_remind(p_window interval default interval '75 minutes')
returns table (user_id uuid, phone text, fixtures jsonb)
language sql stable security definer set search_path = '' as $$
  with closing as (
    select f.id, th.name as home, ta.name as away, coalesce(f.lock_at, f.kickoff_at) as locks_at
    from hunch.fixtures f
    join hunch.teams th on th.id = f.home_team_id
    join hunch.teams ta on ta.id = f.away_team_id
    where f.status = 'scheduled'
      and coalesce(f.lock_at, f.kickoff_at) > now()
      and coalesce(f.lock_at, f.kickoff_at) <= now() + p_window
  )
  select p.id as user_id,
    w.phone,
    jsonb_agg(jsonb_build_object('id', c.id, 'home', c.home, 'away', c.away, 'locks_at', c.locks_at) order by c.locks_at, c.id) as fixtures
  from hunch.profiles p
  cross join closing c
  left join hunch.whatsapp_contacts w on w.user_id = p.id
  where p.reminders
    and exists (
      select 1 from hunch.group_members m join hunch.groups g on g.id = m.group_id
      where m.user_id = p.id and g.kind = 'private'
    )
    and not exists (
      select 1 from hunch.picks k join closing c2 on c2.id = k.fixture_id where k.user_id = p.id
    )
    and not exists (
      select 1 from hunch.reminder_log r where r.user_id = p.id and r.fixture_id = c.id
    )
  group by p.id, w.phone
$$;

create or replace function hunch.mark_reminded(p_user_id uuid, p_fixture_ids text[]) returns void
language sql volatile security definer set search_path = '' as $$
  insert into hunch.reminder_log (user_id, fixture_id)
  select p_user_id, unnest(p_fixture_ids)
  on conflict (user_id, fixture_id) do nothing
$$;

-- Only the Edge Function (service role) may list or mark reminders.
revoke execute on function hunch.users_to_remind(interval) from public, anon, authenticated;
revoke execute on function hunch.mark_reminded(uuid, text[]) from public, anon, authenticated;
grant execute on function hunch.users_to_remind(interval) to service_role;
grant execute on function hunch.mark_reminded(uuid, text[]) to service_role;

-- Every 15 minutes: a player is reminded once, in the 75 minutes before picks lock.
select cron.schedule('hunch-send-reminders', '*/15 * * * *', $$ select hunch.call_edge_function('send-reminders') $$);

-- 3. Events and the funnel ----------------------------------------------------------------

create table hunch.events (
  id bigint generated always as identity primary key,
  user_id uuid references hunch.profiles (id) on delete set null,
  name text not null check (name in ('invite_shared', 'result_shared', 'more_markets_opened')),
  created_at timestamptz not null default now()
);
create index events_name_idx on hunch.events (name, created_at);
alter table hunch.events enable row level security;

create or replace function hunch.track_event(p_name text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if p_name not in ('invite_shared', 'result_shared', 'more_markets_opened') then
    raise exception 'unknown_event' using errcode = '22023';
  end if;
  insert into hunch.events (user_id, name) values (v_user, p_name);
end;
$$;

-- One row per signup week: how far each cohort got. Read it with the service role (the SQL editor).
--   joined_private_group  is in at least one private group
--   made_first_pick       saved at least one pick
--   came_back             saved a pick three or more days after signing up
--   invites_paid          friends this cohort brought in who then made a pick
--   invites_shared        times this cohort shared an invite link
create or replace view hunch.growth_funnel as
select
  date_trunc('week', p.created_at)::date as cohort_week,
  count(*) as signups,
  count(*) filter (where exists (
    select 1 from hunch.group_members m join hunch.groups g on g.id = m.group_id
    where m.user_id = p.id and g.kind = 'private'
  )) as joined_private_group,
  count(*) filter (where exists (select 1 from hunch.picks k where k.user_id = p.id)) as made_first_pick,
  count(*) filter (where exists (
    select 1 from hunch.picks k where k.user_id = p.id and k.saved_at >= p.created_at + interval '3 days'
  )) as came_back,
  coalesce(sum((select count(*) from hunch.invite_rewards r where r.inviter_id = p.id and r.paid_at is not null)), 0)::integer as invites_paid,
  coalesce(sum((select count(*) from hunch.events e where e.user_id = p.id and e.name = 'invite_shared')), 0)::integer as invites_shared
from hunch.profiles p
group by 1
order by 1 desc;

revoke all on hunch.growth_funnel from public, anon, authenticated;
grant select on hunch.growth_funnel to service_role;
