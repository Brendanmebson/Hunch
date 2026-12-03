import { SQUAD_SLOTS } from '@hunch/markets';
import { describe, expect, it } from 'vitest';
import { seedFixtures } from '../src/seed/fixtures';
import { pickSeedSquadSlots, SEED_SQUADS } from '../src/seed/squads';

const at = new Date('2026-12-05T12:00:00Z');

describe('pickSeedSquadSlots', () => {
  const player = (id: string, name: string, position: string | null) => ({
    id,
    name,
    shirt: null,
    photoUrl: null,
    position,
  });
  const squad = [
    player('1', 'Keeper', 'Goalkeeper'),
    player('2', 'Striker', 'Attacker'),
    player('3', 'Winger', 'Attacker'),
    player('4', 'Playmaker', 'Midfielder'),
    player('5', 'Holder', 'Midfielder'),
    player('6', 'Centre back', 'Defender'),
    player('7', 'Full back', 'Defender'),
    player('8', 'Reserve', 'Attacker'),
  ];

  it('fills six slots with outfield players only, each player once', () => {
    const slots = pickSeedSquadSlots(squad, SQUAD_SLOTS);
    const names = slots?.map((entry) => entry.name) ?? [];
    expect(names).toHaveLength(6);
    expect(new Set(names).size).toBe(6);
    expect(names).not.toContain('Keeper');
  });

  it('gives a striker slot to an attacker', () => {
    const slots = pickSeedSquadSlots(squad, SQUAD_SLOTS);
    expect(slots?.[0]?.name).toBe('Striker');
  });

  it('returns null when there are too few outfield players', () => {
    expect(pickSeedSquadSlots(squad.slice(0, 3), SQUAD_SLOTS)).toBeNull();
  });

  it('returns null without a squad', () => {
    expect(pickSeedSquadSlots(undefined, SQUAD_SLOTS)).toBeNull();
  });
});

describe('sample fixtures', () => {
  it('give Premier League sample matches real player names for both sides', () => {
    const chelsea = seedFixtures(at).find((fixture) => fixture.id === 'che-avl');
    expect(SEED_SQUADS.Chelsea?.length).toBeGreaterThan(20);
    expect(chelsea?.squads?.home).toHaveLength(6);
    expect(chelsea?.squads?.away).toHaveLength(6);
    const chelseaNames = SEED_SQUADS.Chelsea?.map((player) => player.name) ?? [];
    for (const player of chelsea?.squads?.home ?? []) expect(chelseaNames).toContain(player.name);
  });

  it('leave clubs without a squad on the placeholder labels', () => {
    const getafe = seedFixtures(at).find((fixture) => fixture.id === 'get-sev');
    expect(getafe?.squads).toBeUndefined();
  });
});
