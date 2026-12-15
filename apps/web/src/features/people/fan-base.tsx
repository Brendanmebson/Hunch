'use client';

import type { FanBase } from '@hunch/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PlayerList } from './player-list';

const LISTS = [
  { key: 'friends', label: 'Friends', empty: 'No friends yet. Friends are people who follow each other.' },
  { key: 'followers', label: 'Followers', empty: 'No followers yet.' },
  { key: 'following', label: 'Following', empty: 'Not following anyone yet.' },
] as const;

/** Friends, followers and following, with the count on each tab. */
export const FanBaseTabs = ({ fans }: { readonly fans: FanBase }) => (
  <Tabs defaultValue="friends">
    <TabsList aria-label="Fan base">
      {LISTS.map((list) => (
        <TabsTrigger key={list.key} value={list.key} className="gap-1.5">
          {list.label}
          <span className="tabular-nums">{fans[list.key].length}</span>
        </TabsTrigger>
      ))}
    </TabsList>
    {LISTS.map((list) => (
      <TabsContent key={list.key} value={list.key}>
        {fans[list.key].length ? (
          <PlayerList players={fans[list.key]} />
        ) : (
          <p className="text-small text-mute">{list.empty}</p>
        )}
      </TabsContent>
    ))}
  </Tabs>
);
