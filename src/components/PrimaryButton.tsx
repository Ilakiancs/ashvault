import { Pressable, StyleSheet, Text, View } from 'react-native';

import { color, elevation, radius, space, touch, type } from '@/theme/tokens';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  onLongPress?: () => void;
  accessibilityLabel?: string;
  disabled?: boolean;
  /** Shown under the button when disabled — never disable without a reason. */
  disabledReason?: string;
};

/**
 * The primary pill CTA. Feedback is applied on press-in, not on release, so the
 * button acknowledges the touch the instant it happens rather than after the
 * gesture completes.
 *
 * A disabled button always states why (docs/04-ui-ux.md §Design principles).
 */
export function PrimaryButton({
  label,
  onPress,
  onLongPress,
  accessibilityLabel,
  disabled = false,
  disabledReason,
}: PrimaryButtonProps) {
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          styles.button,
          !disabled && elevation.button,
          // Scale on press-in, not on release: the button must acknowledge the
          // touch the instant it happens.
          pressed && styles.pressed,
          pressed && !disabled && styles.pressedScale,
          disabled && styles.disabled,
        ]}
      >
        <Text style={[styles.label, disabled && styles.labelDisabled]} numberOfLines={1}>
          {label}
        </Text>
      </Pressable>

      {disabled && disabledReason ? <Text style={styles.reason}>{disabledReason}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: space.s2,
  },
  button: {
    minHeight: touch.minTarget + 12,
    borderRadius: radius.button,
    backgroundColor: color.ember,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.s6,
  },
  pressed: {
    backgroundColor: color.emberPressed,
  },
  pressedScale: {
    transform: [{ scale: 0.97 }],
  },
  disabled: {
    backgroundColor: color.disabled,
  },
  label: {
    ...type.button,
    color: color.onAccent,
  },
  labelDisabled: {
    color: color.inkMuted,
  },
  reason: {
    ...type.caption,
    color: color.inkMuted,
    textAlign: 'center',
  },
});
