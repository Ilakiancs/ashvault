import { StyleSheet, Text, View } from 'react-native';

import { color, font, radius, space, type } from '@/theme/tokens';

/** Tint families available to a chip. Cycled so adjacent chips differ. */
export const CHIP_TINTS = ['peach', 'mint', 'sky', 'lilac'] as const;
export type ChipTint = (typeof CHIP_TINTS)[number];

type StatChipProps = {
  /** Already formatted, e.g. "2.8". */
  value: string;
  label: string;
  tint?: ChipTint;
};

/**
 * Equal-width tinted card used for loss translations ("2.4 Yamaha FZ bikes").
 *
 * The tint is decoration-with-a-job: it separates adjacent metrics at a glance.
 * Each tint pairs with its own darkened ink so the text clears 4.5:1 — the tint
 * and its ink must always be used together.
 */
export function StatChip({ value, label, tint = 'sky' }: StatChipProps) {
  return (
    <View style={[styles.chip, tintStyles[tint].surface]}>
      <Text style={[styles.value, tintStyles[tint].ink]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={[styles.label, tintStyles[tint].ink]} numberOfLines={3}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flex: 1,
    borderRadius: radius.chip,
    paddingVertical: space.s4,
    paddingHorizontal: space.s4,
    gap: space.s1,
    minHeight: 118,
  },
  value: {
    ...type.chipValue,
    ...font.tabularNums,
  },
  label: {
    ...type.caption,
  },
});

const tintStyles: Record<ChipTint, { surface: { backgroundColor: string }; ink: { color: string } }> =
  {
    peach: { surface: { backgroundColor: color.tintPeach }, ink: { color: color.tintPeachInk } },
    mint: { surface: { backgroundColor: color.tintMint }, ink: { color: color.tintMintInk } },
    sky: { surface: { backgroundColor: color.tintSky }, ink: { color: color.tintSkyInk } },
    lilac: { surface: { backgroundColor: color.tintLilac }, ink: { color: color.tintLilacInk } },
  };
