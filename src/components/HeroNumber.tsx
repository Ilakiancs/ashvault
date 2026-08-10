import { StyleSheet, Text, View } from 'react-native';

import { color, font, space, type } from '@/theme/tokens';

type HeroNumberProps = {
  /** Already formatted, e.g. "Rs 812,440". */
  value: string;
  label: string;
  /** Announced to screen readers in place of the raw digits. */
  accessibilityLabel: string;
};

/**
 * The one hero element on the burn screen. Nothing else may compete with it in
 * size or contrast (docs/04-ui-ux.md §Design principles).
 *
 * Tabular numerals keep digit width fixed so the number never jitters when it
 * changes; `adjustsFontSizeToFit` keeps very large figures on one line without
 * hardcoding a smaller size.
 */
export function HeroNumber({ value, label, accessibilityLabel }: HeroNumberProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={styles.value}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        accessibilityLabel={accessibilityLabel}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: space.s2,
  },
  label: {
    ...type.label,
    color: color.inkMuted,
  },
  value: {
    ...type.hero,
    ...font.tabularNums,
    color: color.ink,
  },
});
