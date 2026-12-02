-- Club, player and table data saved every time it's downloaded from the football
-- data provider (packages/football-api/src/records.ts), plus a weekly job that
-- downloads every club in Hunch's competitions.

alter table hunch.teams
  add column if not exists provider text check (provider in ('api-football', 'football-data')),
  add column if not exists provider_id integer,
  -- Short code, e.g. ARS.
  add column if not exists code text,
  add column if not exists country text,
  add column if not exists founded smallint,
  add column if not exists venue_name text,
  add column if not exists venue_city text,
  add column if not exists venue_capacity integer check (venue_capacity is null or venue_capacity >= 0),
  add column if not exists updated_at timestamptz not null default now();

-- One row per provider club. Seed teams have no provider and aren't affected.
create unique index if not exists teams_provider_idx on hunch.teams (provider, provider_id);

alter table hunch.players add column if not exists updated_at timestamptz not null default now();
alter table hunch.standings add column if not exists updated_at timestamptz not null default now();

-- Which competitions each club plays in, by season.
create table if not exists hunch.team_leagues (
  team_id text not null references hunch.teams (id) on delete cascade,
  league text not null,
  season text not null,
  primary key (team_id, league, season)
);
create index if not exists team_leagues_league_idx on hunch.team_leagues (league, season);

alter table hunch.team_leagues enable row level security;
create policy "Read team leagues" on hunch.team_leagues for select to authenticated using (true);

-- Every club in Hunch's competitions on Mondays at 04:30 Lagos (03:30 UTC), and every
-- league table 15 minutes later. 18 requests a week, well inside the free plan's 100 a day.
select cron.schedule('hunch-sync-teams', '30 3 * * 1', $$ select hunch.call_edge_function('sync-teams', '{"kind":"teams"}') $$);
select cron.schedule('hunch-sync-standings', '45 3 * * 1', $$ select hunch.call_edge_function('sync-teams', '{"kind":"standings"}') $$);
