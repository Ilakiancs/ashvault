import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { color, elevation, radius, space, touch, type } from '@/theme/tokens';

/** How long the undo affordance stays available (docs/02-mvp-scope.md F3). */
export const UNDO_WINDOW_MS = 5000;

type SnackbarProps = {
  message: string;
  actionLabel: string;
  onAction: () => void;
  /** Called when the window elapses without the action being taken. */
  onDismiss: () => void;
};

/**
 * Transient confirmation with a single undo action.
 *
 * Mounted only while visible, so the timer starts fresh for each message — a
 * second log inside the window restarts the countdown rather than inheriting
 * the remainder of the previous one.
 */
export function Snackbar({ message, actionLabel, onAction, onDismiss }: SnackbarProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, UNDO_WINDOW_MS);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <View style={[styles.bar, elevation.card]} accessibilityLiveRegion="polite">
      <Text style={styles.message} numberOfLines={2}>
        {message}
      </Text>

      <Pressable
        onPress={onAction}
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
      >
        <Text style={styles.actionLabel}>{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    paddingLeft: space.s5,
    paddingRight: space.s2,
    paddingVertical: space.s2,
    borderRadius: radius.card,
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
    paddingHorizontal: space.s4,
    borderRadius: radius.button,
  },
  actionPressed: {
    backgroundColor: color.inkMuted,
  },
  actionLabel: {
    ...type.button,
    color: color.onAccent,
  },
});
