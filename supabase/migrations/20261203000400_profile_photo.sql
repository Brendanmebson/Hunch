-- Profile photo: a player's own picture, cropped square on the device and saved as a small JPEG data URL.
-- Null means the character is shown instead.
alter table hunch.profiles
  add column if not exists photo text check (photo is null or char_length(photo) <= 200000);

-- Sets or clears (null) the player's photo. Only a JPEG data URL is accepted.
create or replace function hunch.set_profile_photo(p_photo text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if p_photo is not null and (
       char_length(p_photo) > 200000
       or p_photo not like 'data:image/jpeg;base64,%'
     ) then
    raise exception 'invalid_photo' using errcode = '22023';
  end if;
  update hunch.profiles set photo = p_photo where id = v_user;
end;
$$;
