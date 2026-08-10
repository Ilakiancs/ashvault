import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FadeIn } from '@/components/FadeIn';
import { copy } from '@/copy/en';
import { duration } from '@/lib/motion';
import { color, elevation, radius, space, touch, type } from '@/theme/tokens';

type TooltipProps = {
  message: string;
  onDismiss: () => void;
  /** Which edge the pointer sits on, relative to the tooltip body. */
  pointer?: 'top' | 'bottom';
  delayMs?: number;
};

/**
 * A single first-run hint (S0 step 6).
 *
 * Inline and non-blocking: it sits in the layout next to what it describes
 * rather than covering the screen, and dismissing it is one tap. At most two
 * are ever shown, and only on the first visit.
 */
export function Tooltip({ message, onDismiss, pointer = 'bottom', delayMs = 0 }: TooltipProps) {
  return (
    <FadeIn delayMs={delayMs} durationMs={duration.element}>
      <View style={[styles.body, elevation.card]}>
        <Text style={styles.message}>{message}</Text>
        <Pressable
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel={copy.tooltips.dismiss}
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <Text style={styles.actionLabel}>{copy.tooltips.dismiss}</Text>
        </Pressable>
      </View>
      <View style={pointer === 'bottom' ? styles.pointerBottom : styles.pointerTop} />
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    paddingLeft: space.s4,
    paddingRight: space.s2,
    paddingVertical: space.s2,
    borderRadius: radius.chip,
    backgroundColor: color.ink,
  },
  message: {
    ...type.bodySmall,
    color: color.onAccent,
    flex: 1,
  },
  action: {
    minHeight: touch.minTarget,
    justifyContent: 'center',
    paddingHorizontal: space.s3,
    borderRadius: radius.button,
  },
  actionPressed: {
    opacity: 0.7,
  },
  actionLabel: {
    ...type.button,
    color: color.onAccent,
  },
  /** Small triangle tying the tooltip to what it points at. */
  pointerBottom: {
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 8,
    borderLeftColor: color.transparent,
    borderRightColor: color.transparent,
    borderTopColor: color.ink,
  },
  pointerTop: {
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 8,
    borderLeftColor: color.transparent,
    borderRightColor: color.transparent,
    borderBottomColor: color.ink,
  },
});
