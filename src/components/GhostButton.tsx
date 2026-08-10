import { Pressable, StyleSheet, Text } from 'react-native';

import { color, radius, space, touch, type } from '@/theme/tokens';

type GhostButtonProps = {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

/**
 * Secondary action — a quiet filled pill on a white card. Used for invitations
 * such as "create a taper plan" that must not compete with the ember CTA.
 */
export function GhostButton({ label, onPress, accessibilityLabel }: GhostButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touch.minTarget,
    borderRadius: radius.button,
    backgroundColor: color.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.s5,
  },
  pressed: {
    backgroundColor: color.surfacePressed,
  },
  label: {
    ...type.button,
    color: color.ink,
  },
});
