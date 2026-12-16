-- Postgres lets everyone run a new function unless told otherwise, so the security advisor found
-- every hunch function callable by signed-out visitors through /rest/v1/rpc. Signed-in players,
-- the server's service key and the database's own jobs are the only callers, so nobody else keeps it.
-- (Row level security policies and triggers run as the signed-in player, who keeps access.)
do $$
declare
  v_function record;
begin
  for v_function in
    select p.oid::regprocedure as signature
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'hunch' and p.prosecdef
      -- Functions earlier migrations already restricted (spend_coins, season_points...) stay as they are.
      and has_function_privilege('anon', p.oid, 'execute')
  loop
    execute format('revoke execute on function %s from public, anon', v_function.signature);
    execute format('grant execute on function %s to authenticated, service_role', v_function.signature);
  end loop;
end;
$$;

-- These have row level security on and no policy on purpose: only the server's service key and
-- security definer functions read or write them, and players get nothing.
comment on table hunch.division_members is 'No policies on purpose: written and read by functions only.';
comment on table hunch.football_cache is 'No policies on purpose: the server''s service key only.';
comment on table hunch.group_scoring is 'No policies on purpose: read and written by functions only.';
comment on table hunch.whatsapp_contacts is 'No policies on purpose: functions only, so numbers never reach a browser.';
comment on table hunch.whatsapp_codes is 'No policies on purpose: functions only.';
comment on table hunch.whatsapp_code_sends is 'No policies on purpose: functions only.';
comment on table hunch.reminder_log is 'No policies on purpose: the reminder job only.';
comment on table hunch.invite_rewards is 'No policies on purpose: written by triggers only.';
comment on table hunch.events is 'No policies on purpose: written by track_event only.';
comment on table hunch.group_crests is 'No policies on purpose: read and written by functions only.';
comment on table hunch.game_plays is 'No policies on purpose: written by record_game_play, read by game board functions.';
comment on table hunch.player_photos is 'No policies on purpose: the server''s service key only.';
