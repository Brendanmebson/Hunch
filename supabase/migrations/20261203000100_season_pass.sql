-- Season pass: ten tiers earned by playing, a free and a Pro reward on each.
-- XP and rewards match packages/scoring/src/season-pass.ts; change both together.

alter table hunch.coin_ledger drop constraint coin_ledger_reason_check;
alter table hunch.coin_ledger add constraint coin_ledger_reason_check check (reason in (
  'welcome', 'purchase', 'pro_grant', 'daily_check_in', 'right_picks_reward', 'streak_bonus',
  'invite_reward', 'season_reward', 'shop_item', 'gift_sent', 'stats_pack', 'refund', 'pass_reward'
));

create table hunch.pass_claims (
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  season text not null,
  track text not null check (track in ('free', 'pro')),
  tier smallint not null check (tier between 1 and 10),
  claimed_at timestamptz not null default now(),
  primary key (user_id, season, track, tier)
);

alter table hunch.pass_claims enable row level security;
create policy "Your pass claims" on hunch.pass_claims for select to authenticated using (user_id = auth.uid());

-- 40 XP per match picked, 15 per right pick, 10 per check-in. Only taking part counts.
create or replace function hunch.pass_xp(p_user_id uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select (
    40 * (select count(distinct p.fixture_id) from hunch.picks p where p.user_id = p_user_id)
    + 15 * (select count(*) from hunch.settlements s where s.user_id = p_user_id and s.verdict = 'right')
    + 10 * (select count(*) from hunch.coin_ledger l where l.user_id = p_user_id and l.reason = 'daily_check_in')
  )::integer;
$$;
revoke execute on function hunch.pass_xp(uuid) from public, anon, authenticated;

create or replace function hunch.my_pass_xp() returns integer
language sql stable security definer set search_path = '' as $$
  select hunch.pass_xp(hunch.require_user());
$$;

-- Claims one reached reward. kind: coins | item (a look or sticker pack; its price in
-- coins if already owned) | helper (one streak shield or stats pack).
create or replace function hunch.claim_pass_reward(p_track text, p_tier integer) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_season constant text := '2026-27';
  v_kind text;
  v_value text;
  v_price integer;
  v_reference text := '2026-27:' || p_track || ':' || p_tier;
begin
  select r.kind, r.value into v_kind, v_value
  from (values
    ('free', 1, 'coins', '30'),       ('pro', 1, 'coins', '100'),
    ('free', 2, 'helper', 'h-stats'), ('pro', 2, 'item', 'st-match'),
    ('free', 3, 'coins', '50'),       ('pro', 3, 'helper', 'h-shield'),
    ('free', 4, 'helper', 'h-shield'),('pro', 4, 'coins', '150'),
    ('free', 5, 'coins', '80'),       ('pro', 5, 'item', 'nc-yel'),
    ('free', 6, 'helper', 'h-stats'), ('pro', 6, 'helper', 'h-shield'),
    ('free', 7, 'coins', '100'),      ('pro', 7, 'coins', '200'),
    ('free', 8, 'helper', 'h-shield'),('pro', 8, 'item', 'th-night'),
    ('free', 9, 'coins', '120'),      ('pro', 9, 'coins', '250'),
    ('free', 10, 'item', 'fr-chalk'), ('pro', 10, 'item', 'fr-gold')
  ) as r (track, tier, kind, value)
  where r.track = p_track and r.tier = p_tier;
  if not found then raise exception 'reward_not_ready' using errcode = 'P0001'; end if;

  perform hunch.lock_wallet(v_user);
  if least(10, hunch.pass_xp(v_user) / 150) < p_tier then
    raise exception 'reward_not_ready' using errcode = 'P0001';
  end if;
  if p_track = 'pro' and not hunch.has_pro(v_user) then
    raise exception 'needs_pro' using errcode = 'P0001';
  end if;

  insert into hunch.pass_claims (user_id, season, track, tier) values (v_user, v_season, p_track, p_tier);

  if v_kind = 'coins' then
    insert into hunch.coin_ledger (user_id, delta, reason, reference)
    values (v_user, v_value::integer, 'pass_reward', v_reference);
  elsif v_kind = 'helper' then
    insert into hunch.inventory as i (user_id, item_id, quantity) values (v_user, v_value, 1)
    on conflict (user_id, item_id) do update set quantity = i.quantity + 1;
  elsif exists (select 1 from hunch.owned_items where user_id = v_user and item_id = v_value) then
    select price into v_price from hunch.shop_items where id = v_value;
    insert into hunch.coin_ledger (user_id, delta, reason, reference)
    values (v_user, v_price, 'pass_reward', v_reference);
  else
    insert into hunch.owned_items (user_id, item_id) values (v_user, v_value);
  end if;
exception when unique_violation then
  raise exception 'reward_not_ready' using errcode = 'P0001', detail = 'Already claimed';
end;
$$;
