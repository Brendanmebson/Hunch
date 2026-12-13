-- A WhatsApp number is only used after its owner types back a code sent to it.
-- Anyone could otherwise enter somebody else's number and have Hunch message them.

alter table hunch.whatsapp_contacts add column verified_at timestamptz;

-- The one code a player is waiting on. Only its hash is kept.
create table hunch.whatsapp_codes (
  user_id uuid primary key references hunch.profiles (id) on delete cascade,
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  code_hash bytea not null,
  expires_at timestamptz not null,
  attempts integer not null default 0
);
alter table hunch.whatsapp_codes enable row level security;

-- Every code asked for, to limit how often a player, or a number, can be sent one.
create table hunch.whatsapp_code_sends (
  id bigint generated always as identity primary key,
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  phone text not null,
  sent_at timestamptz not null default now()
);
alter table hunch.whatsapp_code_sends enable row level security;
create index whatsapp_code_sends_user on hunch.whatsapp_code_sends (user_id, sent_at);
create index whatsapp_code_sends_phone on hunch.whatsapp_code_sends (phone, sent_at);

create or replace function hunch.whatsapp_code_hash(p_user_id uuid, p_code text) returns bytea
language sql immutable set search_path = '' as $$
  select sha256(convert_to(p_user_id::text || ':' || p_code, 'utf8'))
$$;

-- For the send-whatsapp-code Edge Function only: it gets the code back to send it.
-- A player can ask once a minute and 5 times a day; a number can be sent 5 codes a day.
create or replace function hunch.start_whatsapp_verification(p_user_id uuid, p_phone text)
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_code text;
begin
  if p_phone is null or p_phone !~ '^\+[1-9][0-9]{7,14}$' then
    raise exception 'bad_phone';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_phone, 0));
  if exists (
    select 1 from hunch.whatsapp_code_sends
    where user_id = p_user_id and sent_at > now() - interval '1 minute'
  ) then
    return jsonb_build_object('status', 'too_soon');
  end if;
  if (select count(*) from hunch.whatsapp_code_sends
        where user_id = p_user_id and sent_at > now() - interval '1 day') >= 5
    or (select count(*) from hunch.whatsapp_code_sends
        where phone = p_phone and sent_at > now() - interval '1 day') >= 5 then
    return jsonb_build_object('status', 'too_many');
  end if;

  -- The first 28 bits of a random UUID, as six digits.
  v_code := lpad(((('x' || substr(gen_random_uuid()::text, 1, 7))::bit(28)::integer) % 1000000)::text, 6, '0');
  insert into hunch.whatsapp_code_sends (user_id, phone) values (p_user_id, p_phone);
  insert into hunch.whatsapp_codes (user_id, phone, code_hash, expires_at)
  values (p_user_id, p_phone, hunch.whatsapp_code_hash(p_user_id, v_code), now() + interval '10 minutes')
  on conflict (user_id) do update
    set phone = excluded.phone, code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0;
  return jsonb_build_object('status', 'sent', 'code', v_code);
end;
$$;

-- Returns 'verified', 'wrong' or 'expired'. It never raises for a wrong code, so the attempt is counted.
create or replace function hunch.confirm_whatsapp(p_code text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_pending hunch.whatsapp_codes;
begin
  select * into v_pending from hunch.whatsapp_codes where user_id = v_user for update;
  if not found or v_pending.expires_at <= now() or v_pending.attempts >= 5 then
    return 'expired';
  end if;
  if v_pending.code_hash <> hunch.whatsapp_code_hash(v_user, coalesce(p_code, '')) then
    update hunch.whatsapp_codes set attempts = attempts + 1 where user_id = v_user;
    return 'wrong';
  end if;
  insert into hunch.whatsapp_contacts (user_id, phone, verified_at) values (v_user, v_pending.phone, now())
  on conflict (user_id) do update
    set phone = excluded.phone, verified_at = excluded.verified_at, opted_in_at = now();
  delete from hunch.whatsapp_codes where user_id = v_user;
  return 'verified';
end;
$$;

create or replace function hunch.get_whatsapp() returns text
language sql stable security definer set search_path = '' as $$
  select phone from hunch.whatsapp_contacts where user_id = auth.uid() and verified_at is not null
$$;

create or replace function hunch.remove_whatsapp() returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  delete from hunch.whatsapp_contacts where user_id = v_user;
  delete from hunch.whatsapp_codes where user_id = v_user;
end;
$$;

-- The old way in, which saved any number unchecked.
drop function hunch.set_whatsapp(text);

-- As before, but only a verified number is handed to the sender.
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
  left join hunch.whatsapp_contacts w on w.user_id = p.id and w.verified_at is not null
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

-- Only the Edge Function (service role) may create codes.
revoke execute on function hunch.start_whatsapp_verification(uuid, text) from public, anon, authenticated;
grant execute on function hunch.start_whatsapp_verification(uuid, text) to service_role;
