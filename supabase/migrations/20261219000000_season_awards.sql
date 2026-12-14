-- Season awards: Golden Boot, top assists and Golden Glove are footballers, picked per league,
-- and the Ballon d'Or is one pick for the whole game. Nothing already saved is removed.

-- The 2026/27 line-ups.
insert into hunch.season_leagues (league, clubs, relegation_places, closes_at) values
  ('Premier League', array['Arsenal', 'Aston Villa', 'Bournemouth', 'Brentford', 'Brighton', 'Chelsea', 'Coventry City', 'Crystal Palace', 'Everton', 'Fulham', 'Hull City', 'Ipswich Town', 'Leeds United', 'Liverpool', 'Man City', 'Man United', 'Newcastle', 'Nottingham Forest', 'Sunderland', 'Tottenham'], 3, '2027-01-04T00:00:00+01:00'),
  ('La Liga', array['Alavés', 'Athletic Club', 'Atlético Madrid', 'Barcelona', 'Celta Vigo', 'Deportivo', 'Elche', 'Espanyol', 'Getafe', 'Levante', 'Málaga', 'Osasuna', 'Racing Santander', 'Rayo Vallecano', 'Real Betis', 'Real Madrid', 'Real Sociedad', 'Sevilla', 'Valencia', 'Villarreal'], 3, '2027-01-04T00:00:00+01:00'),
  ('Serie A', array['AC Milan', 'Atalanta', 'Bologna', 'Cagliari', 'Como', 'Fiorentina', 'Frosinone', 'Genoa', 'Inter', 'Juventus', 'Lazio', 'Lecce', 'Monza', 'Napoli', 'Parma', 'Roma', 'Sassuolo', 'Torino', 'Udinese', 'Venezia'], 3, '2027-01-04T00:00:00+01:00'),
  ('Bundesliga', array['Augsburg', 'Bayern', 'Dortmund', 'Eintracht Frankfurt', 'Elversberg', 'Freiburg', 'Gladbach', 'Hamburg', 'Hoffenheim', 'Köln', 'Leverkusen', 'Mainz', 'Paderborn', 'RB Leipzig', 'Schalke', 'Stuttgart', 'Union Berlin', 'Werder Bremen'], 2, '2027-01-04T00:00:00+01:00'),
  ('Ligue 1', array['Angers', 'Auxerre', 'Brest', 'Le Havre', 'Le Mans', 'Lens', 'Lille', 'Lorient', 'Lyon', 'Marseille', 'Monaco', 'Nice', 'Paris FC', 'PSG', 'Rennes', 'Strasbourg', 'Toulouse', 'Troyes'], 2, '2027-01-04T00:00:00+01:00')
on conflict (league) do update set
  clubs = excluded.clubs, relegation_places = excluded.relegation_places, closes_at = excluded.closes_at;

-- golden_boot_club stays for the picks already made; new picks name the player.
alter table hunch.season_picks
  add column golden_boot text check (char_length(golden_boot) <= 60),
  add column top_assist text check (char_length(top_assist) <= 60),
  add column golden_glove text check (char_length(golden_glove) <= 60);

drop function if exists hunch.save_season_picks(text, text, text, text[], text[]);

create function hunch.save_season_picks(
  p_league text, p_winner text, p_golden_boot text, p_top_assist text, p_golden_glove text,
  p_top_four text[], p_relegated text[]
) returns void language plpgsql security invoker set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
  v_league hunch.season_leagues;
begin
  select * into v_league from hunch.season_leagues where league = p_league;
  if not found then raise exception 'unknown_league' using errcode = '22023'; end if;
  if now() >= v_league.closes_at then raise exception 'season_closed' using errcode = 'P0001'; end if;
  if not (coalesce(p_top_four, '{}') <@ v_league.clubs and coalesce(p_relegated, '{}') <@ v_league.clubs
          and (p_winner is null or p_winner = any (v_league.clubs))) then
    raise exception 'unknown_club' using errcode = '22023';
  end if;
  if cardinality(p_relegated) > v_league.relegation_places or p_top_four && p_relegated
     or (p_winner is not null and p_winner = any (p_relegated)) then
    raise exception 'invalid_season_picks' using errcode = '22023';
  end if;
  insert into hunch.season_picks
    (user_id, league, winner, golden_boot, top_assist, golden_glove, top_four, relegated, saved_at)
  values (v_user, p_league, p_winner, p_golden_boot, p_top_assist, p_golden_glove,
    coalesce(p_top_four, '{}'), coalesce(p_relegated, '{}'), now())
  on conflict (user_id, league) do update set
    winner = excluded.winner, golden_boot = excluded.golden_boot, top_assist = excluded.top_assist,
    golden_glove = excluded.golden_glove, top_four = excluded.top_four, relegated = excluded.relegated,
    saved_at = now();
end;
$$;

revoke execute on function hunch.save_season_picks(text, text, text, text, text, text[], text[]) from public, anon;
grant execute on function hunch.save_season_picks(text, text, text, text, text, text[], text[]) to authenticated;

-- The result columns change, so the function has to be made again.
drop function if exists hunch.group_season_calls(uuid);

-- Totals only, and only after the deadline, so nobody can copy a prediction while it can still change.
-- Global's members can't read each other's rows, which is why this runs as its owner.
create function hunch.group_season_calls(p_group_id uuid)
returns table (
  league text, players integer, winner text, winner_share integer,
  golden_boot text, top_assist text, golden_glove text, top_four text[]
)
language sql stable security definer set search_path = '' as $$
  with picks as (
    select s.league, s.winner, s.golden_boot, s.top_assist, s.golden_glove, s.top_four
    from hunch.season_picks s
    join hunch.season_leagues l on l.league = s.league and now() >= l.closes_at
    join hunch.group_members m on m.user_id = s.user_id and m.group_id = p_group_id
    where hunch.is_group_member(p_group_id)
  )
  select
    l.league,
    (select count(*) from picks p where p.league = l.league)::integer,
    w.winner,
    coalesce(w.share, 0),
    (select p.golden_boot from picks p where p.league = l.league and p.golden_boot is not null
      group by p.golden_boot order by count(*) desc, p.golden_boot limit 1),
    (select p.top_assist from picks p where p.league = l.league and p.top_assist is not null
      group by p.top_assist order by count(*) desc, p.top_assist limit 1),
    (select p.golden_glove from picks p where p.league = l.league and p.golden_glove is not null
      group by p.golden_glove order by count(*) desc, p.golden_glove limit 1),
    array(select t.club from picks p cross join lateral unnest(p.top_four) as t (club) where p.league = l.league
      group by t.club order by count(*) desc, t.club limit 4)
  from hunch.season_leagues l
  left join lateral (
    select p.winner, round(100.0 * count(*) / sum(count(*)) over ())::integer as share
    from picks p where p.league = l.league and p.winner is not null
    group by p.winner order by count(*) desc, p.winner limit 1
  ) w on true
  where now() >= l.closes_at and hunch.is_group_member(p_group_id)
  order by l.league;
$$;

revoke execute on function hunch.group_season_calls(uuid) from public, anon;
grant execute on function hunch.group_season_calls(uuid) to authenticated;

-- Ballon d'Or ------------------------------------------------------------------------

create table hunch.season_ballon_dor (
  user_id uuid primary key references hunch.profiles (id) on delete cascade,
  player text not null check (char_length(player) <= 60),
  saved_at timestamptz not null default now()
);

alter table hunch.season_ballon_dor enable row level security;

-- The deadline is the leagues' deadline, checked in the policies too, so a direct write can't beat it.
create or replace function hunch.season_open() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(now() < min(closes_at), false) from hunch.season_leagues;
$$;

create policy "Read your Ballon d'Or pick" on hunch.season_ballon_dor
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add your Ballon d'Or pick" on hunch.season_ballon_dor
  for insert to authenticated with check (user_id = (select auth.uid()) and hunch.season_open());
create policy "Change your Ballon d'Or pick" on hunch.season_ballon_dor
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and hunch.season_open());
create policy "Take back your Ballon d'Or pick" on hunch.season_ballon_dor
  for delete to authenticated using (user_id = (select auth.uid()) and hunch.season_open());

create or replace function hunch.save_ballon_dor_pick(p_player text)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  v_user uuid := hunch.require_user();
begin
  if not hunch.season_open() then raise exception 'season_closed' using errcode = 'P0001'; end if;
  if p_player is null then
    delete from hunch.season_ballon_dor where user_id = v_user;
  else
    insert into hunch.season_ballon_dor (user_id, player, saved_at) values (v_user, p_player, now())
    on conflict (user_id) do update set player = excluded.player, saved_at = now();
  end if;
end;
$$;

revoke execute on function hunch.save_ballon_dor_pick(text) from public, anon;
grant execute on function hunch.save_ballon_dor_pick(text) to authenticated;

create or replace function hunch.group_ballon_dor_call(p_group_id uuid)
returns table (players integer, player text, share integer)
language sql stable security definer set search_path = '' as $$
  select (sum(count(*)) over ())::integer, s.player, round(100.0 * count(*) / sum(count(*)) over ())::integer
  from hunch.season_ballon_dor s
  join hunch.group_members m on m.user_id = s.user_id and m.group_id = p_group_id
  where not hunch.season_open() and hunch.is_group_member(p_group_id)
  group by s.player
  order by count(*) desc, s.player
  limit 1;
$$;

revoke execute on function hunch.group_ballon_dor_call(uuid) from public, anon;
grant execute on function hunch.group_ballon_dor_call(uuid) to authenticated;
