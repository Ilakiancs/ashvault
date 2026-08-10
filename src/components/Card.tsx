import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { color, elevation, radius, space } from '@/theme/tokens';

type CardProps = {
  children: ReactNode;
  /**
   * 'surface' is the default white card. The tint variants give a card its own
   * quiet colour — use them to distinguish a metric, never for decoration.
   */
  variant?: 'surface' | 'peach' | 'mint' | 'sky' | 'lilac';
  /** Tinted cards are flat by default; the white card carries the shadow. */
  elevated?: boolean;
  style?: ViewStyle;
};

/**
 * Surface primitive. Cards lift off the canvas with a soft, wide shadow rather
 * than a border — see docs/05-theme.md §Elevation.
 */
export function Card({ children, variant = 'surface', elevated, style }: CardProps) {
  const lifted = elevated ?? variant === 'surface';

  return (
    <View style={[styles.card, styles[variant], lifted && elevation.card, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    padding: space.s5,
  },
  surface: {
    backgroundColor: color.surface,
  },
  peach: {
    backgroundColor: color.tintPeach,
  },
  mint: {
    backgroundColor: color.tintMint,
  },
  sky: {
    backgroundColor: color.tintSky,
  },
  lilac: {
    backgroundColor: color.tintLilac,
  },
});
