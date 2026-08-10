import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { color, font, space, type } from '@/theme/tokens';

type HeroNumberProps = {
  /** Already formatted, e.g. "Rs 812,440". */
  value: string;
  label: string;
  /** Announced to screen readers in place of the raw digits. */
  accessibilityLabel: string;
  /**
   * True when the value is ticking. A live region that fires every second
   * would make the screen unusable with a screen reader, so announcements are
   * throttled to once a minute (docs/04-ui-ux.md §Accessibility).
   */
  live?: boolean;
};

/**
 * The one hero element on the burn screen. Nothing else may compete with it in
 * size or contrast (docs/04-ui-ux.md §Design principles).
 *
 * Tabular numerals keep digit width fixed so the number never jitters when it
 * changes; `adjustsFontSizeToFit` keeps very large figures on one line without
 * hardcoding a smaller size.
 */
/** How often a ticking hero may announce itself. */
const ANNOUNCE_INTERVAL_MS = 60_000;

export function HeroNumber({
  value,
  label,
  accessibilityLabel,
  live = false,
}: HeroNumberProps) {
  // Only the throttled snapshot reaches the accessibility layer, so the live
  // region fires at most once a minute even though the text changes each second.
  const [announced, setAnnounced] = useState(accessibilityLabel);

  useEffect(() => {
    if (!live) {
      setAnnounced(accessibilityLabel);
      return;
    }
    const interval = setInterval(
      () => setAnnounced(accessibilityLabel),
      ANNOUNCE_INTERVAL_MS,
    );
    return () => clearInterval(interval);
  }, [live, accessibilityLabel]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={styles.value}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        accessibilityLabel={announced}
        accessibilityLiveRegion={live ? 'polite' : 'none'}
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
