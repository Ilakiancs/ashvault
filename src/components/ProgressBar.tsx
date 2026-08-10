import { StyleSheet, View } from 'react-native';

import { color, radius } from '@/theme/tokens';

type ProgressBarProps = {
  /** 0–1. Values outside the range are clamped. */
  progress: number;
  /** Fill colour. Defaults to sage — progress is a positive thing here. */
  fill?: string;
};

export function ProgressBar({ progress, fill = color.sage }: ProgressBarProps) {
  const clamped = Math.min(1, Math.max(0, progress));

  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
    >
      <View style={[styles.fill, { width: `${clamped * 100}%`, backgroundColor: fill }]} />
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
