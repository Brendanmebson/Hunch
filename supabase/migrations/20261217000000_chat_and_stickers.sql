-- Chat that behaves like a chat app: replies, edits, deletions and reactions. Also the new sticker packs.
-- Everything extra lives in the message's body, so row level security for reading is unchanged.

alter table hunch.messages drop constraint if exists messages_body_check;
alter table hunch.messages add constraint messages_body_check check (
  (body ->> 'kind' = 'text' and char_length(body ->> 'text') between 1 and 280)
  or (body ->> 'kind' = 'sticker' and char_length(body ->> 'sticker') between 1 and 40)
  or (body ->> 'kind' = 'gift' and body ? 'gift' and body ? 'recipient')
  or (body ->> 'kind' = 'slip' and jsonb_typeof(body -> 'lines') = 'array'
      and jsonb_array_length(body -> 'lines') between 1 and 20)
  or body ->> 'kind' = 'deleted'
);

-- A new message can't arrive already edited or reacted to. Those only come from the functions below.
create policy "New messages start clean" on hunch.messages
  as restrictive for insert to authenticated
  with check (not body ? 'reactions' and not body ? 'editedAt' and body ->> 'kind' <> 'deleted');

create or replace function hunch.edit_message(p_message_id uuid, p_text text) returns hunch.messages
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_text text := btrim(coalesce(p_text, ''));
  v_message hunch.messages;
begin
  if char_length(v_text) not between 1 and 280 then
    raise exception 'invalid_message' using errcode = '22023';
  end if;
  update hunch.messages
    set body = body || jsonb_build_object('text', v_text, 'editedAt', now())
    where id = p_message_id and author_id = v_user and body ->> 'kind' = 'text'
      and hunch.is_group_member(group_id)
    returning * into v_message;
  if not found then
    raise exception 'message_not_yours' using errcode = '42501';
  end if;
  return v_message;
end;
$$;

-- Gifts were paid for, so they stay.
create or replace function hunch.delete_message(p_message_id uuid) returns hunch.messages
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_message hunch.messages;
begin
  update hunch.messages
    set body = jsonb_build_object('kind', 'deleted')
    where id = p_message_id and author_id = v_user and body ->> 'kind' in ('text', 'sticker', 'slip')
      and hunch.is_group_member(group_id)
    returning * into v_message;
  if not found then
    raise exception 'message_not_yours' using errcode = '42501';
  end if;
  return v_message;
end;
$$;

-- One reaction each. Null takes yours off.
create or replace function hunch.react_to_message(p_message_id uuid, p_emoji text) returns hunch.messages
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_message hunch.messages;
begin
  if p_emoji is not null and p_emoji not in ('👍', '❤️', '😂', '😮', '😢', '🔥') then
    raise exception 'invalid_reaction' using errcode = '22023';
  end if;
  update hunch.messages
    set body = case
      when p_emoji is null then jsonb_set(body, '{reactions}', coalesce(body -> 'reactions', '{}') - v_user::text)
      else jsonb_set(body, '{reactions}', coalesce(body -> 'reactions', '{}') || jsonb_build_object(v_user::text, p_emoji))
    end
    where id = p_message_id and body ->> 'kind' <> 'deleted' and hunch.is_group_member(group_id)
    returning * into v_message;
  if not found then
    raise exception 'message_not_found' using errcode = '42501';
  end if;
  return v_message;
end;
$$;

revoke execute on function hunch.edit_message(uuid, text), hunch.delete_message(uuid), hunch.react_to_message(uuid, text) from public, anon;
grant execute on function hunch.edit_message(uuid, text), hunch.delete_message(uuid), hunch.react_to_message(uuid, text) to authenticated;

-- The sticker packs, as the app's catalogue has them.
insert into hunch.shop_items (id, category, name, price, slot, stickers) values ('st-pidgin', 'chat', 'Pidgin banter stickers', 1500, null, array['Na so!', 'E don cast', 'Omo!', 'We move', 'Free money', 'Who send you?', 'Abeg!', 'No shaking', 'E pain am', 'Oya now', 'I no gree', 'God when']::text[])
on conflict (id) do update set name = excluded.name, price = excluded.price, stickers = excluded.stickers;
insert into hunch.shop_items (id, category, name, price, slot, stickers) values ('st-match', 'chat', 'Matchday stickers', 1500, null, array['GOAL!', 'VAR check', 'Fraud!', 'Cooked', 'Park the bus', 'Ref, abeg', 'Offside!', 'Penalty!', 'Full time', 'Extra time', 'Own goal', 'Top bins']::text[])
on conflict (id) do update set name = excluded.name, price = excluded.price, stickers = excluded.stickers;
insert into hunch.shop_items (id, category, name, price, slot, stickers) values ('st-wahala', 'chat', 'Wahala stickers', 1750, null, array['Wahala!', 'Ehen!', 'Wetin dey happen', 'E no go better', 'Sharp sharp', 'Shey you see?', 'Chai!', 'E be things', 'Na wa o', 'See gobe', 'I don tire', 'Free me']::text[])
on conflict (id) do update set name = excluded.name, price = excluded.price, stickers = excluded.stickers;
insert into hunch.shop_items (id, category, name, price, slot, stickers) values ('st-terrace', 'chat', 'Terrace stickers', 1750, null, array['Ole!', 'Sing up!', 'Dey play!', 'Chant am', 'Man of the match', 'Jersey don soak', 'Champions!', 'Sub am', 'Derby day', 'We dey here', 'Last minute!', 'Respect']::text[])
on conflict (id) do update set name = excluded.name, price = excluded.price, stickers = excluded.stickers;
insert into hunch.shop_items (id, category, name, price, slot, stickers) values ('st-tactics', 'chat', 'Tactics stickers', 1750, null, array['Hot take', 'Overrated', 'Send him off', 'Brain fart', 'Clean sheet', 'Pure luck', 'Masterclass', 'False nine', 'Tiki-taka', 'Sack the coach', 'No defence', 'Bottled it']::text[])
on conflict (id) do update set name = excluded.name, price = excluded.price, stickers = excluded.stickers;
insert into hunch.shop_items (id, category, name, price, slot, stickers) values ('st-derby', 'chat', 'Derby day stickers', 2200, null, array['War ready', 'Our city', 'Bragging rights', 'Red mist', 'Who owns town?', 'Silence!', 'Cry more', 'Same time next year']::text[])
on conflict (id) do update set name = excluded.name, price = excluded.price, stickers = excluded.stickers;
insert into hunch.shop_items (id, category, name, price, slot, stickers) values ('st-reactions', 'chat', 'Big reactions stickers', 2500, null, array['LOL', 'No way!', 'Crying', 'Side eye', 'Mind blown', 'Sleeping', 'Nervous', 'Love it']::text[])
on conflict (id) do update set name = excluded.name, price = excluded.price, stickers = excluded.stickers;
insert into hunch.shop_items (id, category, name, price, slot, stickers) values ('st-animals', 'chat', 'Animal FC stickers', 3500, null, array['The goat', 'Sheep pick', 'Lion heart', 'Chicken out', 'Donkey!', 'Wise owl', 'Top dog', 'Snake move']::text[])
on conflict (id) do update set name = excluded.name, price = excluded.price, stickers = excluded.stickers;
insert into hunch.shop_items (id, category, name, price, slot, stickers) values ('st-legends', 'chat', 'Gold legends stickers', 6000, null, array['Legend status', 'Golden ball', 'King of calls', 'Untouchable', 'Called it', 'Icon', 'Hall of fame', 'Immortal']::text[])
on conflict (id) do update set name = excluded.name, price = excluded.price, stickers = excluded.stickers;
