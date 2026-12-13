import { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

type RevealProps = {
  children: React.ReactNode;
  /** Milliseconds to wait before this block appears. */
  delay?: number;
  /** Distance in points the block travels up into place. */
  offset?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Motion for content that arrives on screen: a short fade with a small rise.
 * Blocks that share a screen pass a rising delay, so the page settles in order.
 */
export function Reveal({
  children,
  delay = 0,
  offset = 16,
  duration = 460,
  style,
}: RevealProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, {
        duration,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [delay, duration, progress]);

  const animated = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: offset * (1 - progress.value) }],
  }));

  return (
    <Animated.View style={[style, animated]}>{children}</Animated.View>
  );
}
