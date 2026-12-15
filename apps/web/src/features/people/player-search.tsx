'use client';

import { Search } from 'lucide-react';
import { useDeferredValue, useId, useState } from 'react';
import { Input } from '@/components/ui/input';
import { usePlayerSearchQuery } from '@/lib/data/people-queries';
import { PlayerList } from './player-list';

export const PlayerSearch = () => {
  const [query, setQuery] = useState('');
  const settled = useDeferredValue(query.trim());
  const { data: results } = usePlayerSearchQuery(settled);
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        Search by username
      </label>
      <div className="relative">
        <Search aria-hidden="true" className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-mute" />
        <Input
          id={id}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by username"
          autoComplete="off"
          autoCapitalize="none"
          maxLength={20}
          className="pl-10"
        />
      </div>
      <div aria-live="polite" className="mt-2">
        {settled.length < 2 || !results ? null : results.length ? (
          <PlayerList players={results} />
        ) : (
          <p className="text-small text-mute">No one has a username like “{settled}”.</p>
        )}
      </div>
    </div>
  );
};
