import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useReducedMotion } from '@/components/useReducedMotion';
import { duration } from '@/lib/motion';
import { color, radius } from '@/theme/tokens';

type ProgressBarProps = {
  /** 0–1. Values outside the range are clamped. */
  progress: number;
  /** Fill colour. Defaults to sage — progress is a positive thing here. */
  fill?: string;
};

export function ProgressBar({ progress, fill = color.sage }: ProgressBarProps) {
  const clamped = Math.min(1, Math.max(0, progress));
  const reduced = useReducedMotion();
  const width = useSharedValue(reduced ? clamped : 0);

  // Fills on mount — the taper bar animates when the screen comes into focus,
  // never continuously.
  useEffect(() => {
    width.value = reduced
      ? clamped
      : withTiming(clamped, { duration: duration.large, easing: Easing.out(Easing.cubic) });
  }, [clamped, reduced, width]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
    >
      <Animated.View style={[styles.fill, { backgroundColor: fill }, animatedStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 10,
    borderRadius: radius.bar,
    backgroundColor: color.track,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.bar,
  },
});
