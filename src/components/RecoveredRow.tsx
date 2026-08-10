import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Card } from '@/components/Card';
import { useReducedMotion } from '@/components/useReducedMotion';
import { copy } from '@/copy/en';
import { formatLKR } from '@/lib/money';
import { color, font, space, type } from '@/theme/tokens';

type RecoveredRowProps = {
  recoveredCents: number;
  /** True when there is nothing positive to report yet. */
  onBaseline: boolean;
};

/**
 * Money earned back since the plan began (F5).
 *
 * Direction is carried by the "+" glyph and the label, never by colour alone —
 * a colour-blind reader must be able to tell recovered from burned without the
 * mint tint (docs/05-theme.md).
 *
 * Never shows a negative figure: at or above the old baseline it reads
 * "On baseline" instead of reprimanding the user with a minus sign.
 */
export function RecoveredRow({ recoveredCents, onBaseline }: RecoveredRowProps) {
  const reduced = useReducedMotion();
  const pulse = useSharedValue(0);
  const previous = useRef(recoveredCents);

  // One quiet tint pulse when the figure grows — acknowledgement, not applause.
  useEffect(() => {
    const grew = recoveredCents > previous.current;
    previous.current = recoveredCents;
    if (!grew || reduced) return;

    pulse.value = withSequence(
      withTiming(1, { duration: 150, easing: Easing.out(Easing.cubic) }),
      withTiming(0, { duration: 150, easing: Easing.out(Easing.cubic) }),
    );
  }, [recoveredCents, reduced, pulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - pulse.value * 0.2,
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Card variant="mint">
        <View style={styles.row}>
          <Text style={styles.label}>{copy.recovered.label}</Text>
          <Text style={styles.value}>
            {onBaseline
              ? copy.recovered.onBaseline
              : copy.recovered.amount(formatLKR(recoveredCents))}
          </Text>
        </View>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.s3,
  },
  label: {
    ...type.bodySmall,
    color: color.tintMintInk,
    flex: 1,
  },
  value: {
    ...type.money,
    ...font.tabularNums,
    color: color.tintMintInk,
  },
});
