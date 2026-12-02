import { useEffect } from 'react';
import { Pressable, Text } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { haptics } from '@/lib/haptics';

const BOB_HEIGHT = 7;
const BOB_HALF_MS = 1600;

/**
 * The floating Hunch Slip button, bobbing gently on the UI thread like the web
 * version. Still when the phone asks for reduced motion. The slip sheet itself
 * comes with the Today/Match stage.
 */
export const SlipButton = ({ count }: { readonly count: number }) => {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const offset = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(offset);
      offset.value = 0;
      return;
    }
    const half = { duration: BOB_HALF_MS, easing: Easing.inOut(Easing.sin) };
    offset.value = withRepeat(withSequence(withTiming(-BOB_HEIGHT, half), withTiming(0, half)), -1);
    return () => cancelAnimation(offset);
  }, [offset, reduceMotion]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));

  return (
    <Animated.View style={[style, { position: 'absolute', right: 18, bottom: insets.bottom + 72 }]}>
      <Pressable
        onPress={haptics.pick}
        accessibilityRole="button"
        accessibilityLabel={count ? `Open your Hunch Slip, ${count} unsaved picks` : 'Open your Hunch Slip'}
        className="h-[66px] w-[66px] items-center justify-center rounded-full border-[3px] border-referee bg-pitch-deep"
      >
        <Text className="text-[26px] font-extrabold italic text-chalk">H</Text>
      </Pressable>
    </Animated.View>
  );
};
