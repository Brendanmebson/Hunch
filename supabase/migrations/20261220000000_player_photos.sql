-- One saved photo per footballer, so it's fetched from the football API once and then
-- served from here. Only the server reads and writes it (no policies, so RLS denies everyone else).
create table hunch.player_photos (
  -- "Name|Club", as the app lists them.
  key text primary key,
  name text not null,
  club text not null,
  provider_player_id integer,
  content_type text,
  -- Base64. Null marks a player with no photo to be had, so the API isn't asked again until it's worth it.
  image text check (char_length(image) <= 400000),
  fetched_at timestamptz not null default now()
);

alter table hunch.player_photos enable row level security;
revoke all on hunch.player_photos from anon, authenticated;
