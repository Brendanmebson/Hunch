-- Scheduled jobs: pg_cron calls the Edge Functions through pg_net. The project URL
-- and a service key are read from Vault, so no secret is stored in this file.
-- Before these run, add the two secrets once (Dashboard → Project Settings → Vault, or SQL):
--   select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
--   select vault.create_secret('<service-role or secret key>', 'functions_key');
-- Each function checks its own feature flag (FOOTBALL_API_ENABLED, PAYMENTS_ENABLED)
-- and returns early when it is off.

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

create or replace function hunch.call_edge_function(p_name text, p_body jsonb default '{}') returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  v_url text := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url');
  v_key text := (select decrypted_secret from vault.decrypted_secrets where name = 'functions_key');
begin
  if v_url is null or v_key is null then
    raise notice 'Vault secrets project_url / functions_key are missing; % not called', p_name;
    return null;
  end if;
  return net.http_post(
    url := v_url || '/functions/v1/' || p_name,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_key),
    body := p_body,
    timeout_milliseconds := 60000
  );
end;
$$;
revoke execute on function hunch.call_edge_function(text, jsonb) from public, anon, authenticated;

-- Fixtures, squads and stats for the coming matchweek: daily at 05:00 Lagos (04:00 UTC).
select cron.schedule('hunch-sync-fixtures', '0 4 * * *', $$ select hunch.call_edge_function('sync-fixtures', '{"scope":"matchweek"}') $$);

-- Live scores every minute while matches are on. The function returns at once when nothing is live.
select cron.schedule('hunch-live-scores', '* * * * *', $$ select hunch.call_edge_function('sync-fixtures', '{"scope":"live"}') $$);

-- Settle finished matches every five minutes.
select cron.schedule('hunch-settle-fixtures', '*/5 * * * *', $$ select hunch.call_edge_function('settle-fixtures') $$);

-- Pro's monthly coins: the 1st of each month at 06:00 Lagos (05:00 UTC).
select cron.schedule('hunch-grant-pro-coins', '0 5 1 * *', $$ select hunch.call_edge_function('grant-pro-coins') $$);

-- Tidy the API answer cache weekly.
select cron.schedule('hunch-clear-football-cache', '30 3 * * 0', $$ delete from hunch.football_cache where expires_at < now() - interval '30 days' $$);
