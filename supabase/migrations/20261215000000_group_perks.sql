-- The last two group perks: Custom group crest (gp-crest) and Season league (gp-league).
-- Group Pro includes both. Shapes and colours match packages/scoring/src/group-crest.ts.

create or replace function hunch.group_has_perk(p_group_id uuid, p_item_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from hunch.group_perks where group_id = p_group_id and item_id = p_item_id)
    or exists (
      select 1 from hunch.subscriptions
      where group_id = p_group_id and plan = 'group_pro' and status in ('active', 'non_renewing')
    )
$$;

-- The group's creator, whoever bought the perk, or whoever pays its Group Pro.
create or replace function hunch.can_edit_group_perk(p_group_id uuid, p_item_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select hunch.is_group_member(p_group_id) and hunch.group_has_perk(p_group_id, p_item_id) and (
    exists (select 1 from hunch.groups where id = p_group_id and owner_id = auth.uid())
    or exists (select 1 from hunch.group_perks where group_id = p_group_id and item_id = p_item_id and bought_by = auth.uid())
    or exists (
      select 1 from hunch.subscriptions
      where group_id = p_group_id and plan = 'group_pro' and status in ('active', 'non_renewing') and user_id = auth.uid()
    )
  )
$$;

create table hunch.group_crests (
  group_id uuid primary key references hunch.groups (id) on delete cascade,
  shape text not null check (shape in ('shield', 'circle', 'hexagon')),
  colour text not null check (colour in ('#0d5c3a', '#b8282b', '#1d4ed8', '#6d28d9', '#b45309', '#111827')),
  letters text not null check (letters ~ '^[A-Z0-9]{1,3}$'),
  updated_at timestamptz not null default now()
);
alter table hunch.group_crests enable row level security;
-- No policies: read and written through the two functions below.

create or replace function hunch.get_group_crest(p_group_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'is_unlocked', hunch.group_has_perk(p_group_id, 'gp-crest'),
    'can_edit', hunch.can_edit_group_perk(p_group_id, 'gp-crest'),
    'crest', case when hunch.group_has_perk(p_group_id, 'gp-crest') then (
      select jsonb_build_object('shape', shape, 'colour', colour, 'letters', letters)
      from hunch.group_crests where group_id = p_group_id
    ) end
  )
  where hunch.is_group_member(p_group_id)
$$;

-- A null shape removes the crest.
create or replace function hunch.set_group_crest(p_group_id uuid, p_shape text, p_colour text, p_letters text)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  perform hunch.require_user();
  if not hunch.can_edit_group_perk(p_group_id, 'gp-crest') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_shape is null then
    delete from hunch.group_crests where group_id = p_group_id;
    return;
  end if;
  insert into hunch.group_crests (group_id, shape, colour, letters) values (p_group_id, p_shape, p_colour, p_letters)
  on conflict (group_id) do update
    set shape = excluded.shape, colour = excluded.colour, letters = excluded.letters, updated_at = now();
end;
$$;

-- The season league: every member's settled picks since 1 August of the current season, with the
-- group's own points if it has custom scoring. Empty unless the group has the perk.
create or replace function hunch.group_season_table(p_group_id uuid)
returns table (user_id uuid, display_name text, picks integer, right_picks integer, points integer)
language sql stable security definer set search_path = '' as $$
  select m.user_id, p.display_name,
         count(f.id) filter (where s.verdict <> 'void')::integer,
         count(f.id) filter (where s.verdict = 'right')::integer,
         coalesce(sum(case
           when f.id is null then 0
           when s.verdict = 'right' and hunch.group_has_custom_scoring(p_group_id) then coalesce((gs.points ->> s.category)::integer, s.points)
           else s.points
         end), 0)::integer
  from hunch.group_members m
  join hunch.profiles p on p.id = m.user_id
  left join hunch.group_scoring gs on gs.group_id = m.group_id
  left join hunch.settlements s on s.user_id = m.user_id
  left join hunch.fixtures f on f.id = s.fixture_id
    and f.kickoff_at >= make_date(extract(year from now() - interval '7 months')::integer, 8, 1)
  where m.group_id = p_group_id
    and hunch.is_group_member(p_group_id)
    and hunch.group_has_perk(p_group_id, 'gp-league')
  group by m.user_id, p.display_name
  order by 5 desc, 4 desc
  limit 50;
$$;
