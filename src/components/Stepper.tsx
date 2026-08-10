import { Pressable, StyleSheet, Text, View } from 'react-native';

import { color, font, radius, space, touch, type } from '@/theme/tokens';

type StepperProps = {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Describes what is being counted, for screen readers. */
  accessibilityLabel: string;
  /** Rendered under the value, e.g. "a day". */
  unitLabel?: string;
};

/**
 * Numeric stepper used for the onboarding baseline and for multi-logging.
 * Bounds are enforced here so callers cannot produce an out-of-range value.
 */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  accessibilityLabel,
  unitLabel,
}: StepperProps) {
  const canDecrease = value - step >= min;
  const canIncrease = value + step <= max;

  return (
    <View style={styles.row} accessibilityLabel={accessibilityLabel}>
      <Pressable
        onPress={() => canDecrease && onChange(value - step)}
        disabled={!canDecrease}
        accessibilityRole="button"
        accessibilityLabel="Decrease"
        style={({ pressed }) => [
          styles.control,
          pressed && styles.controlPressed,
          !canDecrease && styles.controlDisabled,
        ]}
      >
        <Text style={[styles.symbol, !canDecrease && styles.symbolDisabled]}>−</Text>
      </Pressable>

      <View style={styles.valueWrap}>
        <Text style={styles.value}>{value}</Text>
        {unitLabel ? <Text style={styles.unit}>{unitLabel}</Text> : null}
      </View>

      <Pressable
        onPress={() => canIncrease && onChange(value + step)}
        disabled={!canIncrease}
        accessibilityRole="button"
        accessibilityLabel="Increase"
        style={({ pressed }) => [
          styles.control,
          pressed && styles.controlPressed,
          !canIncrease && styles.controlDisabled,
        ]}
      >
        <Text style={[styles.symbol, !canIncrease && styles.symbolDisabled]}>+</Text>
      </Pressable>
    </View>
  );
}

const CONTROL = 56;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.s4,
  },
  control: {
    width: CONTROL,
    height: CONTROL,
    minWidth: touch.minTarget,
    minHeight: touch.minTarget,
    borderRadius: radius.button,
    backgroundColor: color.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlPressed: {
    backgroundColor: color.surfacePressed,
  },
  controlDisabled: {
    backgroundColor: color.surfaceSunken,
  },
  symbol: {
    fontSize: 28,
    lineHeight: 32,
    color: color.ink,
  },
  symbolDisabled: {
    color: color.inkMuted,
  },
  valueWrap: {
    flex: 1,
    alignItems: 'center',
    gap: space.s1,
  },
  value: {
    ...type.hero,
    ...font.tabularNums,
    color: color.ink,
  },
  unit: {
    ...type.bodySmall,
    color: color.inkMuted,
  },
});
