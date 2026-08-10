import type { ReactNode } from 'react';
import { useEffect } from 'react';
import type { ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { duration } from '@/lib/motion';
import { useReducedMotion } from './useReducedMotion';

type FadeInProps = {
  children: ReactNode;
  /** Milliseconds to wait before starting. */
  delayMs?: number;
  durationMs?: number;
  /** Small upward drift alongside the fade. 0 disables it. */
  translateY?: number;
  style?: ViewStyle;
};

/**
 * Fades content in on mount, ease-out only.
 *
 * Under reduced motion the content is simply present from the first frame — a
 * fade becomes a cut, and nothing the user is waiting for is withheld.
 */
export function FadeIn({
  children,
  delayMs = 0,
  durationMs = duration.element,
  translateY = 8,
  style,
}: FadeInProps) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? 1 : 0);

  useEffect(() => {
    if (reduced) {
      progress.value = 1;
      return;
    }
    progress.value = withDelay(
      delayMs,
      withTiming(1, { duration: durationMs, easing: Easing.out(Easing.cubic) }),
    );
  }, [delayMs, durationMs, progress, reduced]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * translateY }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
