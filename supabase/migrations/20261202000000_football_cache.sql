-- Hunch lives in its own schema, so it can share a Supabase project with other apps.
-- Expose it to the API in the dashboard: Project Settings -> Data API -> Exposed schemas.
create schema if not exists hunch;
grant usage on schema hunch to anon, authenticated, service_role;
-- Row level security decides what each role can actually see; these grants only let it ask.
alter default privileges in schema hunch grant all on tables to anon, authenticated, service_role;
alter default privileges in schema hunch grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema hunch grant execute on functions to anon, authenticated, service_role;

-- Answers from API-Football, kept so each one is fetched once and reused until it
-- expires (live scores after minutes, finished matches after a month). Written and
-- read only by the web server with the service role key, so no policies: RLS on
-- with none means browsers can't touch it.
create table if not exists hunch.football_cache (
  key text primary key,
  value jsonb not null,
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);

alter table hunch.football_cache enable row level security;

-- For clearing out old rows: delete from football_cache where expires_at < now() - interval '30 days';
create index if not exists football_cache_expires_at_idx on hunch.football_cache (expires_at);
