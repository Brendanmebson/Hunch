-- Hunch core schema: players, groups, fixtures, picks, group calls, settlement,
-- chat and the coin economy. Access rules are in the next migration; this file
-- only defines shapes and data integrity.

create extension if not exists pgcrypto with schema extensions;

-- Players ---------------------------------------------------------------------

create table hunch.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Player' check (char_length(display_name) between 1 and 32),
  -- Daily check-in streak. Only the claim_reward function changes these.
  streak_days integer not null default 0 check (streak_days >= 0),
  last_check_in date,
  -- The month (YYYY-MM) Pro's 600 coins were last paid, so they're paid at most once a month.
  pro_grant_month text check (pro_grant_month ~ '^\d{4}-\d{2}$'),
  created_at timestamptz not null default now()
);

-- Groups ----------------------------------------------------------------------

create table hunch.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 32),
  kind text not null check (kind in ('global', 'private')),
  invite_code text unique check (invite_code ~ '^[A-Z]{3}-[A-Z2-9]{3}$'),
  hide_until_pick boolean not null default false,
  owner_id uuid references hunch.profiles (id) on delete set null,
  max_members integer not null default 20 check (max_members > 0),
  created_at timestamptz not null default now(),
  -- Private groups always have a code; Global never does.
  check ((kind = 'global') = (invite_code is null))
);

-- The one Global group everyone joins.
create unique index groups_single_global on hunch.groups (kind) where kind = 'global';

create table hunch.group_members (
  group_id uuid not null references hunch.groups (id) on delete cascade,
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index group_members_user_idx on hunch.group_members (user_id);

-- Football data, synced from the data API by Edge Functions ----------------------

create table hunch.teams (
  id text primary key,
  name text not null,
  colour text not null check (colour ~ '^#[0-9a-fA-F]{6}$'),
  crest_url text
);

create table hunch.fixtures (
  id text primary key,
  league text not null,
  kickoff_at timestamptz not null,
  -- When picks close if earlier than kick-off: a matchweek closes at its first kick-off.
  lock_at timestamptz check (lock_at is null or lock_at <= kickoff_at),
  home_team_id text not null references hunch.teams (id),
  away_team_id text not null references hunch.teams (id),
  home_rate numeric(4, 2) not null default 1.3,
  away_rate numeric(4, 2) not null default 1.1,
  is_cup boolean not null default false,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'finished')),
  minute smallint check (minute between 0 and 130),
  home_score smallint check (home_score >= 0),
  away_score smallint check (away_score >= 0),
  ht_home smallint check (ht_home >= 0),
  ht_away smallint check (ht_away >= 0),
  updated_at timestamptz not null default now(),
  check (home_team_id <> away_team_id),
  check (status = 'scheduled' or (home_score is not null and away_score is not null))
);
create index fixtures_kickoff_idx on hunch.fixtures (kickoff_at);

create table hunch.players (
  id text primary key,
  team_id text not null references hunch.teams (id) on delete cascade,
  name text not null,
  shirt text,
  position text,
  photo_url text
);

-- The six players each side offers in player markets, by slot (H0–H5, A0–A5).
create table hunch.fixture_squads (
  fixture_id text not null references hunch.fixtures (id) on delete cascade,
  side text not null check (side in ('H', 'A')),
  slot smallint not null check (slot between 0 and 5),
  player_id text not null references hunch.players (id),
  primary key (fixture_id, side, slot)
);

create table hunch.standings (
  league text not null,
  season text not null,
  team_id text not null references hunch.teams (id),
  position smallint not null check (position > 0),
  played smallint not null check (played >= 0),
  won smallint not null check (won >= 0),
  drawn smallint not null check (drawn >= 0),
  lost smallint not null check (lost >= 0),
  goal_difference smallint not null,
  points smallint not null check (points >= 0),
  league_size smallint not null check (league_size > 0),
  primary key (league, season, team_id)
);

create table hunch.team_form (
  team_id text not null references hunch.teams (id) on delete cascade,
  played_on date not null,
  opponent text not null,
  is_home boolean not null,
  goals_for smallint not null check (goals_for >= 0),
  goals_against smallint not null check (goals_against >= 0),
  primary key (team_id, played_on)
);

create table hunch.h2h (
  team_a text not null references hunch.teams (id) on delete cascade,
  team_b text not null references hunch.teams (id) on delete cascade,
  played_on date not null,
  home text not null,
  away text not null,
  home_goals smallint not null check (home_goals >= 0),
  away_goals smallint not null check (away_goals >= 0),
  -- Stored once per pair, smaller id first.
  check (team_a < team_b),
  primary key (team_a, team_b, played_on)
);

-- Full-time record (the markets engine's Outcome) and Pro-only deep stats.
create table hunch.match_stats (
  fixture_id text primary key references hunch.fixtures (id) on delete cascade,
  outcome jsonb check (outcome is null or (outcome ? 'h1' and outcome ? 'a1' and outcome ? 'h2' and outcome ? 'a2')),
  updated_at timestamptz not null default now()
);

create table hunch.deep_stats (
  fixture_id text primary key references hunch.fixtures (id) on delete cascade,
  stats jsonb not null
);

-- Picks -------------------------------------------------------------------------

create table hunch.picks (
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  fixture_id text not null references hunch.fixtures (id) on delete cascade,
  market_key text not null check (char_length(market_key) between 1 and 24),
  option_key text not null check (char_length(option_key) between 1 and 12),
  saved_at timestamptz not null default now(),
  primary key (user_id, fixture_id, market_key)
);
create index picks_fixture_idx on hunch.picks (fixture_id);

create table hunch.season_leagues (
  league text primary key,
  clubs text[] not null,
  relegation_places smallint not null check (relegation_places > 0),
  closes_at timestamptz not null
);

create table hunch.season_picks (
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  league text not null references hunch.season_leagues (league),
  winner text,
  golden_boot_club text,
  top_four text[] not null default '{}' check (cardinality(top_four) <= 4),
  relegated text[] not null default '{}',
  saved_at timestamptz not null default now(),
  primary key (user_id, league)
);

-- Group calls: how many members back each option, kept current by triggers.
create table hunch.call_tallies (
  group_id uuid not null references hunch.groups (id) on delete cascade,
  fixture_id text not null references hunch.fixtures (id) on delete cascade,
  market_key text not null,
  option_key text not null,
  backers integer not null check (backers > 0),
  primary key (group_id, fixture_id, market_key, option_key)
);

create table hunch.fixture_pickers (
  group_id uuid not null references hunch.groups (id) on delete cascade,
  fixture_id text not null references hunch.fixtures (id) on delete cascade,
  players integer not null check (players > 0),
  primary key (group_id, fixture_id)
);

-- Settlement: one row per pick, written by the settle-fixtures Edge Function.
create table hunch.settlements (
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  fixture_id text not null references hunch.fixtures (id) on delete cascade,
  market_key text not null,
  option_key text not null,
  verdict text not null check (verdict in ('right', 'wrong', 'void')),
  points smallint not null check (points in (0, 1, 3)),
  settled_at timestamptz not null default now(),
  primary key (user_id, fixture_id, market_key),
  check (verdict = 'right' or points = 0)
);
create index settlements_fixture_idx on hunch.settlements (fixture_id);

-- Chat ----------------------------------------------------------------------------

create table hunch.messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references hunch.groups (id) on delete cascade,
  author_id uuid references hunch.profiles (id) on delete set null,
  body jsonb not null check (
    (body ->> 'kind' = 'text' and char_length(body ->> 'text') between 1 and 280)
    or (body ->> 'kind' = 'sticker' and char_length(body ->> 'sticker') between 1 and 40)
    or (body ->> 'kind' = 'gift' and body ? 'gift' and body ? 'recipient')
    or (body ->> 'kind' = 'slip' and jsonb_typeof(body -> 'lines') = 'array'
        and jsonb_array_length(body -> 'lines') between 1 and 20)
  ),
  sent_at timestamptz not null default now()
);
create index messages_group_idx on hunch.messages (group_id, sent_at);

-- Coins -----------------------------------------------------------------------------

-- The only record of coins. A balance is the sum of a player's rows. Coins come in
-- from purchases and rewards and go out on shop items and gifts: never on picks.
create table hunch.coin_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  delta integer not null check (delta <> 0),
  reason text not null check (reason in (
    'welcome', 'purchase', 'pro_grant', 'daily_check_in', 'right_picks_reward', 'streak_bonus',
    'invite_reward', 'season_reward', 'shop_item', 'gift_sent', 'stats_pack', 'refund'
  )),
  -- What the change was for: a date, fixture, item or Paystack reference. Unique per
  -- reason, so a reward or a payment can never be counted twice.
  reference text not null,
  created_at timestamptz not null default now(),
  unique (user_id, reason, reference)
);
create index coin_ledger_user_idx on hunch.coin_ledger (user_id);

create view hunch.coin_balances with (security_invoker = true) as
  select user_id, sum(delta)::integer as balance from hunch.coin_ledger group by user_id;

create table hunch.shop_items (
  id text primary key,
  category text not null check (category in ('look', 'chat', 'group', 'help', 'gift')),
  name text not null,
  price integer not null check (price > 0),
  slot text check (slot in ('frame', 'name', 'crest', 'theme')),
  -- Chat packs: the stickers the pack unlocks.
  stickers text[],
  check ((category = 'look') = (slot is not null)),
  check ((category = 'chat') = (stickers is not null))
);

create table hunch.owned_items (
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  item_id text not null references hunch.shop_items (id),
  acquired_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- Consumables: stats packs and streak shields.
create table hunch.inventory (
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  item_id text not null references hunch.shop_items (id),
  quantity integer not null default 0 check (quantity >= 0),
  primary key (user_id, item_id)
);

create table hunch.equipped_items (
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  slot text not null check (slot in ('frame', 'name', 'crest', 'theme')),
  item_id text not null references hunch.shop_items (id),
  primary key (user_id, slot)
);

create table hunch.group_perks (
  group_id uuid not null references hunch.groups (id) on delete cascade,
  item_id text not null references hunch.shop_items (id),
  bought_by uuid references hunch.profiles (id) on delete set null,
  bought_at timestamptz not null default now(),
  primary key (group_id, item_id)
);

create table hunch.deep_stats_unlocks (
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  fixture_id text not null references hunch.fixtures (id) on delete cascade,
  primary key (user_id, fixture_id)
);

-- Payments (written only by the Paystack webhook) -------------------------------------

create table hunch.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  paystack_reference text not null unique,
  kind text not null check (kind in ('coin_pack', 'pro', 'group_pro')),
  product_id text,
  amount_kobo integer not null check (amount_kobo > 0),
  created_at timestamptz not null default now()
);

create table hunch.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  plan text not null check (plan in ('pro', 'group_pro')),
  group_id uuid references hunch.groups (id) on delete set null,
  status text not null check (status in ('active', 'non_renewing', 'cancelled')),
  paystack_subscription_code text unique,
  paystack_email_token text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  check ((plan = 'group_pro') = (group_id is not null) or status = 'cancelled')
);
-- One live plan of each kind per player.
create unique index subscriptions_one_active on hunch.subscriptions (user_id, plan) where status <> 'cancelled';

-- Web push --------------------------------------------------------------------------

create table hunch.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references hunch.profiles (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
