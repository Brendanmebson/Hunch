-- Saving a phone's push subscription. A phone belongs to whoever is signed in on it now, so this
-- takes the endpoint over from an earlier account, which row level security wouldn't allow.
create or replace function hunch.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if p_endpoint !~ '^https://' or char_length(p_endpoint) > 1000 then
    raise exception 'invalid_subscription' using errcode = '22023';
  end if;
  insert into hunch.push_subscriptions (user_id, endpoint, p256dh, auth)
  values (v_user, p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
end;
$$;

revoke execute on function hunch.save_push_subscription(text, text, text) from public, anon;
grant execute on function hunch.save_push_subscription(text, text, text) to authenticated;
