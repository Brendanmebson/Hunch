'use client';

import { CREST_COLOURS, CREST_SHAPES, crestLetters, isCrestLetters, type GroupCrest } from '@hunch/scoring';
import type { Group } from '@hunch/types';
import { useState } from 'react';
import { CrestArt } from '@/components/group-crest';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { useGroupCrestQuery, useSetGroupCrestMutation } from '@/lib/data/queries';

const COLOUR_NAMES: Readonly<Record<GroupCrest['colour'], string>> = {
  '#0d5c3a': 'Pitch green',
  '#b8282b': 'Derby red',
  '#1d4ed8': 'Royal blue',
  '#6d28d9': 'Purple',
  '#b45309': 'Amber',
  '#111827': 'Black',
};

const choice = 'min-h-11 rounded-lg border px-3 text-small font-semibold capitalize';

const CrestForm = ({ group, saved }: { readonly group: Group; readonly saved: GroupCrest | null }) => {
  const save = useSetGroupCrestMutation(group.id);
  const [draft, setDraft] = useState<GroupCrest>(
    () => saved ?? { shape: 'shield', colour: CREST_COLOURS[0], letters: crestLetters(group.name) },
  );
  const isValid = isCrestLetters(draft.letters);
  return (
    <form
      className="mt-3 grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (isValid) save.mutate(draft);
      }}
    >
      <CrestArt crest={isValid ? draft : { ...draft, letters: '?' }} className="size-20" />
      <div role="group" aria-label="Shape" className="flex flex-wrap gap-2">
        {CREST_SHAPES.map((shape) => (
          <button
            key={shape}
            type="button"
            aria-pressed={draft.shape === shape}
            className={cn(choice, draft.shape === shape ? 'border-pick bg-soft' : 'border-line')}
            onClick={() => setDraft({ ...draft, shape })}
          >
            {shape}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Colour" className="flex flex-wrap gap-2">
        {CREST_COLOURS.map((colour) => (
          <button
            key={colour}
            type="button"
            aria-label={COLOUR_NAMES[colour]}
            aria-pressed={draft.colour === colour}
            className={cn(
              'size-11 rounded-full border-2',
              draft.colour === colour ? 'border-ink' : 'border-transparent',
            )}
            style={{ backgroundColor: colour }}
            onClick={() => setDraft({ ...draft, colour })}
          />
        ))}
      </div>
      <label className="grid max-w-40 gap-1 text-small font-semibold">
        Letters
        <Input
          value={draft.letters}
          maxLength={3}
          aria-invalid={!isValid}
          onChange={(event) => setDraft({ ...draft, letters: event.target.value.toUpperCase() })}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={!isValid || save.isPending}>
          Save crest
        </Button>
        {saved ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={save.isPending}
            onClick={() => save.mutate(null)}
          >
            Remove
          </Button>
        ) : null}
      </div>
      <p role="status" className="text-small">
        {save.isSuccess ? 'Saved.' : ''}
        {save.isError ? <span className="text-danger">Couldn’t save that. Try again.</span> : null}
      </p>
    </form>
  );
};

/** For whoever can change the group's crest. Everyone else just sees it beside the group's name. */
export const CrestPanel = ({ group }: { readonly group: Group }) => {
  const { data } = useGroupCrestQuery(group.id);
  if (!data?.canEdit) return null;
  return (
    <details className="mb-4 rounded-xl border border-line bg-surface p-4">
      <summary className="min-h-11 cursor-pointer content-center text-small font-semibold">
        {data.crest ? 'Change the group crest' : 'Design the group crest'}
      </summary>
      <CrestForm group={group} saved={data.crest} />
    </details>
  );
};
