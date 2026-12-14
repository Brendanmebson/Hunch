-- The check-in is no longer claimed by hand: saving a pick or finishing a game does it.
-- Same streak, shield, double check-in and coin rules as claim_reward('check-in').

create or replace function hunch.auto_check_in(p_user_id uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_profile hunch.profiles;
  v_today date := (now() at time zone 'Africa/Lagos')::date;
  v_coins integer := 5;
begin
  -- Cheap checks first, so most saves never take the wallet lock.
  if not hunch.has_played_today(p_user_id) then return; end if;
  if exists (select 1 from hunch.profiles where id = p_user_id and last_check_in = v_today) then return; end if;

  perform hunch.lock_wallet(p_user_id);
  select * into v_profile from hunch.profiles where id = p_user_id for update;
  if not found or v_profile.last_check_in = v_today then return; end if;

  if v_profile.last_check_in is null or v_today - v_profile.last_check_in <= 1 then
    update hunch.profiles set streak_days = streak_days + 1, last_check_in = v_today where id = p_user_id;
  elsif exists (select 1 from hunch.inventory where user_id = p_user_id and item_id = 'h-shield' and quantity > 0) then
    update hunch.inventory set quantity = quantity - 1 where user_id = p_user_id and item_id = 'h-shield';
    update hunch.profiles set streak_days = streak_days + 1, last_check_in = v_today where id = p_user_id;
  else
    update hunch.profiles set streak_days = 1, last_check_in = v_today where id = p_user_id;
  end if;

  if exists (select 1 from hunch.inventory where user_id = p_user_id and item_id = 'h-double' and quantity > 0) then
    update hunch.inventory set quantity = quantity - 1 where user_id = p_user_id and item_id = 'h-double';
    v_coins := 10;
  end if;
  insert into hunch.coin_ledger (user_id, delta, reason, reference)
  values (p_user_id, v_coins, 'daily_check_in', v_today::text);
end;
$$;
revoke execute on function hunch.auto_check_in(uuid) from public, anon, authenticated;

create or replace function hunch.check_in_on_play() returns trigger
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform hunch.auto_check_in(new.user_id);
  return null;
end;
$$;

drop trigger if exists check_in_on_pick on hunch.picks;
create trigger check_in_on_pick after insert or update on hunch.picks
  for each row execute function hunch.check_in_on_play();

drop trigger if exists check_in_on_game on hunch.game_plays;
create trigger check_in_on_game after insert or update on hunch.game_plays
  for each row execute function hunch.check_in_on_play();
