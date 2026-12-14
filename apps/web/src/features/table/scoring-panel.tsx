'use client';

import { MARKET_CATEGORIES } from '@hunch/markets';
import { MAX_RULE_POINTS, type ScoringRules } from '@hunch/scoring';
import type { Group } from '@hunch/types';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGroupScoringQuery, useSetGroupScoringMutation } from '@/lib/data/queries';

const summary = (rules: ScoringRules): string =>
  MARKET_CATEGORIES.filter((category) => rules[category] !== undefined)
    .map((category) => `${category} ×${rules[category]}`)
    .join(' · ');

/** Blank counts the type once; anything else must be a whole number from 0 to the limit. */
const toRules = (draft: Readonly<Record<string, string>>): ScoringRules =>
  Object.fromEntries(
    Object.entries(draft)
      .filter(([, value]) => value !== '')
      .map(([category, value]) => [
        category,
        Math.min(MAX_RULE_POINTS, Math.max(0, Math.round(Number(value)))),
      ]),
  );

const ScoringForm = ({ groupId, rules }: { readonly groupId: string; readonly rules: ScoringRules }) => {
  const save = useSetGroupScoringMutation(groupId);
  const [draft, setDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(rules).map(([category, points]) => [category, String(points)])),
  );
  return (
    <form
      className="mt-3"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(toRules(draft));
      }}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {MARKET_CATEGORIES.map((category) => (
          <label key={category} className="grid gap-1 text-small font-semibold">
            {category}
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_RULE_POINTS}
              step={1}
              placeholder="1"
              value={draft[category] ?? ''}
              onChange={(event) => setDraft({ ...draft, [category]: event.target.value })}
            />
          </label>
        ))}
      </div>
      <p className="mt-2 text-caption text-mute">
        How many times each type counts, wins and losses alike, 0 to {MAX_RULE_POINTS}. Leave a box empty to
        count it once.
      </p>
      <Button type="submit" size="sm" className="mt-3" disabled={save.isPending}>
        {save.isPending ? 'Saving…' : 'Save points'}
      </Button>
      <p role="status" className="mt-2 text-small">
        {save.isSuccess ? 'Saved. The table now uses these points.' : ''}
        {save.isError ? <span className="text-danger">Couldn’t save that. Try again.</span> : null}
      </p>
    </form>
  );
};

/** A private group's own scoring: what it is, and the form for whoever can change it. */
export const ScoringPanel = ({ group }: { readonly group: Group }) => {
  const { data: scoring } = useGroupScoringQuery(group.id);
  if (!scoring) return null;
  if (!scoring.isUnlocked)
    return (
      <p className="mb-4 text-small text-mute">
        Want your own points?{' '}
        <Link href="/shop" className="font-semibold text-ink underline underline-offset-2">
          Unlock custom scoring
        </Link>
        .
      </p>
    );
  const active = summary(scoring.rules);
  return (
    <div className="mb-4 rounded-xl border border-line bg-surface p-4">
      <p className="text-small">
        <span className="font-semibold">{active ? 'Custom scoring: ' : 'Custom scoring is unlocked. '}</span>
        {active || 'Standard points are on until you change them.'}
      </p>
      {scoring.canEdit ? (
        <details className="mt-2">
          <summary className="min-h-11 cursor-pointer content-center text-small font-semibold">
            Change points
          </summary>
          <ScoringForm groupId={group.id} rules={scoring.rules} />
        </details>
      ) : null}
    </div>
  );
};
