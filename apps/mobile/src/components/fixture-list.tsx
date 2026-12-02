import type { Fixture } from '@hunch/types';
import { FlashList } from '@shopify/flash-list';
import { Link } from 'expo-router';
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { haptics } from '@/lib/haptics';

const kickoff = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' });

const FixtureRow = memo(({ fixture }: { readonly fixture: Fixture }) => (
  <Link href={`/match/${fixture.id}`} asChild>
    <Pressable
      onPress={haptics.pick}
      accessibilityRole="link"
      accessibilityLabel={`${fixture.home.name} v ${fixture.away.name}, ${fixture.league}`}
      className="mx-4 mb-3 min-h-[44px] rounded-xl border border-line bg-surface p-4 active:opacity-80"
    >
      <View className="mb-2 flex-row justify-between">
        <Text className="text-caption font-bold text-ink">
          {fixture.status.kind === 'scheduled' ? kickoff.format(new Date(fixture.kickoffAt)) : fixture.status.kind === 'live' ? `${fixture.status.minute}′ live` : 'FT'}
        </Text>
        <Text className="text-caption text-mute">{fixture.league}</Text>
      </View>
      <Text className="text-body font-semibold text-ink">{fixture.home.name}</Text>
      <Text className="mt-1 text-body font-semibold text-ink">{fixture.away.name}</Text>
    </Pressable>
  </Link>
));
FixtureRow.displayName = 'FixtureRow';

/**
 * FlashList, set up for the long fixture and chat lists to come: recycled rows,
 * stable keys and a memoised row component.
 */
export const FixtureList = ({ fixtures }: { readonly fixtures: readonly Fixture[] }) => (
  <FlashList
    data={fixtures}
    keyExtractor={(fixture) => fixture.id}
    renderItem={({ item }) => <FixtureRow fixture={item} />}
    contentContainerStyle={{ paddingBottom: 120 }}
  />
);
