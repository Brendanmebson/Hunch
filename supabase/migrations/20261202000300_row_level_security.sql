-- Row level security. Every table is on; a table with no policy for an action
-- refuses it. Writes the apps can't make directly (coins, settlements, tallies,
-- fixtures, payments) happen only in SECURITY DEFINER functions or Edge Functions
-- using the service role.

alter table hunch.profiles enable row level security;
alter table hunch.groups enable row level security;
alter table hunch.group_members enable row level security;
alter table hunch.teams enable row level security;
alter table hunch.fixtures enable row level security;
alter table hunch.players enable row level security;
alter table hunch.fixture_squads enable row level security;
alter table hunch.standings enable row level security;
alter table hunch.team_form enable row level security;
alter table hunch.h2h enable row level security;
alter table hunch.match_stats enable row level security;
alter table hunch.deep_stats enable row level security;
alter table hunch.picks enable row level security;
alter table hunch.season_leagues enable row level security;
alter table hunch.season_picks enable row level security;
alter table hunch.call_tallies enable row level security;
alter table hunch.fixture_pickers enable row level security;
alter table hunch.settlements enable row level security;
alter table hunch.messages enable row level security;
alter table hunch.coin_ledger enable row level security;
alter table hunch.shop_items enable row level security;
alter table hunch.owned_items enable row level security;
alter table hunch.inventory enable row level security;
alter table hunch.equipped_items enable row level security;
alter table hunch.group_perks enable row level security;
alter table hunch.deep_stats_unlocks enable row level security;
alter table hunch.purchases enable row level security;
alter table hunch.subscriptions enable row level security;
alter table hunch.push_subscriptions enable row level security;

-- Players: you see yourself and people in your private groups; you can only rename yourself.
create policy "Profiles of people you share a group with" on hunch.profiles
  for select to authenticated using (hunch.shares_group_with(id));
create policy "Rename yourself" on hunch.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke update on hunch.profiles from authenticated;
grant update (display_name) on hunch.profiles to authenticated;

-- Groups: Global is visible to everyone; private groups to their members. Created and joined through RPCs.
create policy "Global and your own groups" on hunch.groups
  for select to authenticated using (kind = 'global' or hunch.is_group_member(id));
create policy "Members of your private groups" on hunch.group_members
  for select to authenticated using (user_id = auth.uid() or (group_id <> hunch.global_group_id() and hunch.is_group_member(group_id)));
create policy "Leave a private group" on hunch.group_members
  for delete to authenticated using (user_id = auth.uid() and group_id <> hunch.global_group_id());

-- Football data is read-only and public to signed-in players.
create policy "Read teams" on hunch.teams for select to authenticated using (true);
create policy "Read fixtures" on hunch.fixtures for select to authenticated using (true);
create policy "Read players" on hunch.players for select to authenticated using (true);
create policy "Read squads" on hunch.fixture_squads for select to authenticated using (true);
create policy "Read standings" on hunch.standings for select to authenticated using (true);
create policy "Read form" on hunch.team_form for select to authenticated using (true);
create policy "Read head to head" on hunch.h2h for select to authenticated using (true);
create policy "Read results" on hunch.match_stats for select to authenticated using (true);
create policy "Read season leagues" on hunch.season_leagues for select to authenticated using (true);
create policy "Read the shop" on hunch.shop_items for select to authenticated using (true);

-- Deep stats: Pro, Group Pro, or unlocked for that match.
create policy "Deep stats you have access to" on hunch.deep_stats
  for select to authenticated using (
    hunch.has_pro(auth.uid())
    or exists (select 1 from hunch.deep_stats_unlocks u where u.user_id = auth.uid() and u.fixture_id = deep_stats.fixture_id)
  );

-- Picks: your own only, and only while the fixture is open. The trigger on picks
-- enforces the same lock for every writer, the service role included.
create policy "Read your picks" on hunch.picks
  for select to authenticated using (user_id = auth.uid());
create policy "Pick before kick-off" on hunch.picks
  for insert to authenticated with check (user_id = auth.uid() and hunch.fixture_open(fixture_id));
create policy "Change picks before kick-off" on hunch.picks
  for update to authenticated using (user_id = auth.uid() and hunch.fixture_open(fixture_id))
  with check (user_id = auth.uid() and hunch.fixture_open(fixture_id));
create policy "Remove picks before kick-off" on hunch.picks
  for delete to authenticated using (user_id = auth.uid() and hunch.fixture_open(fixture_id));

create policy "Read your season picks" on hunch.season_picks
  for select to authenticated using (user_id = auth.uid());

-- Group calls: members only, and hidden until you pick in hide-until-pick groups.
create policy "Group calls you can see" on hunch.call_tallies
  for select to authenticated using (hunch.can_see_group_call(group_id, fixture_id));
create policy "Picker counts in your groups" on hunch.fixture_pickers
  for select to authenticated using (hunch.is_group_member(group_id));

-- Settlements: yours, and those of people in your private groups (for the table).
create policy "Settled picks in your groups" on hunch.settlements
  for select to authenticated using (hunch.shares_group_with(user_id));

-- Chat: members of private groups. You can post text, owned stickers and slips as yourself; gifts go through send_gift.
create policy "Read your groups' chat" on hunch.messages
  for select to authenticated using (
    hunch.is_group_member(group_id) and exists (select 1 from hunch.groups g where g.id = group_id and g.kind = 'private')
  );
create policy "Post in your groups' chat" on hunch.messages
  for insert to authenticated with check (
    author_id = auth.uid()
    and hunch.is_group_member(group_id)
    and exists (select 1 from hunch.groups g where g.id = group_id and g.kind = 'private')
    and body ->> 'kind' in ('text', 'slip', 'sticker')
    and (
      body ->> 'kind' <> 'sticker'
      or exists (
        select 1 from hunch.owned_items o join hunch.shop_items s on s.id = o.item_id
        where o.user_id = auth.uid() and s.category = 'chat' and (body ->> 'sticker') = any (s.stickers)
      )
    )
  );

-- Coins and purchases: read your own. Nothing here can be written by a player.
create policy "Your coin ledger" on hunch.coin_ledger for select to authenticated using (user_id = auth.uid());
create policy "Your items" on hunch.owned_items for select to authenticated using (user_id = auth.uid());
create policy "Your inventory" on hunch.inventory for select to authenticated using (user_id = auth.uid());
create policy "Your looks" on hunch.equipped_items for select to authenticated using (user_id = auth.uid());
create policy "Perks in your groups" on hunch.group_perks for select to authenticated using (hunch.is_group_member(group_id));
create policy "Your unlocked deep stats" on hunch.deep_stats_unlocks for select to authenticated using (user_id = auth.uid());
create policy "Your purchases" on hunch.purchases for select to authenticated using (user_id = auth.uid());
create policy "Your plans" on hunch.subscriptions for select to authenticated using (user_id = auth.uid());

create policy "Your push subscriptions" on hunch.push_subscriptions
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Realtime: chat and group calls update live as friends post and pick.
alter publication supabase_realtime add table hunch.messages, hunch.call_tallies, hunch.fixture_pickers, hunch.fixtures;
