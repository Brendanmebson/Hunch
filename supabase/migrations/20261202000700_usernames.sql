-- Usernames: picked once after the first sign-in, unique, shown as @name in groups,
-- chat and the table. Lowercase so @Brendan and @brendan can't both exist.

alter table hunch.profiles
  add column if not exists username text unique check (username ~ '^[a-z0-9_]{3,20}$');

-- Sets the signed-in player's username, and their display name to match.
-- Raises invalid_username or username_taken for the sign-in screen to explain.
create or replace function hunch.set_username(p_username text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_username text := lower(btrim(coalesce(p_username, '')));
begin
  if v_username !~ '^[a-z0-9_]{3,20}$' then
    raise exception 'invalid_username' using errcode = '22023';
  end if;
  update hunch.profiles set username = v_username, display_name = v_username where id = v_user;
  if not found then raise exception 'signed_out' using errcode = '28000'; end if;
  return v_username;
exception when unique_violation then
  raise exception 'username_taken' using errcode = 'P0001';
end;
$$;
