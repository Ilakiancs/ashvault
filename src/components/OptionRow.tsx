import { Pressable, StyleSheet, Text, View } from 'react-native';

import { color, elevation, font, radius, space, touch, type } from '@/theme/tokens';

type OptionRowProps = {
  label: string;
  /** Right-aligned secondary text, e.g. a price. */
  detail?: string;
  selected: boolean;
  onPress: () => void;
};

/**
 * A single selectable option. Selection is shown by a filled mark and a border,
 * never by colour alone, so it survives a colour-blind reading.
 */
export function OptionRow({ label, detail, selected, onPress }: OptionRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      style={({ pressed }) => [
        styles.row,
        elevation.card,
        selected && styles.rowSelected,
        pressed && styles.rowPressed,
        pressed && styles.rowPressedScale,
      ]}
    >
      <View style={[styles.mark, selected && styles.markSelected]}>
        {selected ? <View style={styles.markDot} /> : null}
      </View>

      <Text style={styles.label} numberOfLines={2}>
        {label}
      </Text>

      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    minHeight: touch.minTarget + 16,
    paddingHorizontal: space.s4,
    paddingVertical: space.s3,
    borderRadius: radius.chip,
    backgroundColor: color.surface,
    borderWidth: 2,
    borderColor: color.transparent,
  },
  rowSelected: {
    borderColor: color.ink,
  },
  rowPressed: {
    backgroundColor: color.surfacePressed,
  },
  /** Preset card tap: scale 0.97 (docs/04-ui-ux.md §Motion). */
  rowPressedScale: {
    transform: [{ scale: 0.97 }],
  },
  mark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: color.track,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markSelected: {
    borderColor: color.ink,
  },
  markDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: color.ink,
  },
  label: {
    ...type.body,
    color: color.ink,
    flex: 1,
  },
  detail: {
    ...type.body,
    ...font.tabularNums,
    color: color.inkMuted,
  },
});
