import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type PlaceholderScreenProps = {
  readonly title: string;
  /** What this screen will do, and which web screen it mirrors. */
  readonly description: string;
  readonly children?: ReactNode;
};

/** Stands in for a screen the mobile build stages fill in. Uses the shared tokens, safe areas and type scale. */
export const PlaceholderScreen = ({ title, description, children }: PlaceholderScreenProps) => (
  <SafeAreaView edges={['top']} className="flex-1 bg-canvas">
    <View className="px-4 pt-6 pb-3">
      <Text accessibilityRole="header" className="text-[34px] font-extrabold italic text-ink">
        {title}
      </Text>
      <Text className="mt-2 text-body text-mute">{description}</Text>
    </View>
    {children}
  </SafeAreaView>
);
