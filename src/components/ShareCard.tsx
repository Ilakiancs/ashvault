import { StyleSheet, Text, View } from 'react-native';

import { copy } from '@/copy/en';
import { formatLKR, formatNumber } from '@/lib/money';
import type { SelectedTranslation } from '@/lib/translations';
// The card is laid out in export pixels rather than screen points, so its
// spacing is scaled explicitly instead of using the on-screen spacing scale.
import { color, font } from '@/theme/tokens';

/** Export sizes (docs/02-mvp-scope.md F8). */
export const SHARE_FORMATS = {
  story: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
} as const;

export type ShareFormat = keyof typeof SHARE_FORMATS;

type ShareCardProps = {
  format: ShareFormat;
  /** Already formatted, e.g. "Rs 3,263,200". */
  burn: string;
  startYear: string;
  /** Top 2 anchors, per F8. */
  translations: SelectedTranslation[];
  /**
   * Scale factor. The card is laid out at export resolution (1080 wide) and
   * scaled down for on-screen preview, so preview and export are the same
   * composition rather than two designs that can drift apart.
   */
  scale: number;
};

/**
 * The exported image (F8).
 *
 * Contains only the numbers — no dates, no habit name, no personal data beyond
 * what the user chose to show. It is designed to be posted to a WhatsApp status
 * where the viewer has no other context.
 */
export function ShareCard({ format, burn, startYear, translations, scale }: ShareCardProps) {
  const size = SHARE_FORMATS[format];
  const s = (value: number) => value * scale;

  return (
    <View
      style={[
        styles.card,
        {
          width: size.width * scale,
          height: size.height * scale,
          padding: s(88),
        },
      ]}
    >
      {/* The number and its anchors are one block: the anchors are what the
          number MEANS, so separating them across the card weakens both. */}
      <View style={{ gap: s(56) }}>
        <View style={{ gap: s(16) }}>
          <Text style={[styles.label, { fontSize: s(34), letterSpacing: s(1) }]}>
            {copy.burn.sinceLabel(startYear)}
          </Text>
          <Text
            style={[styles.hero, { fontSize: s(128), lineHeight: s(140) }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {burn}
          </Text>
        </View>

        <View style={{ gap: s(28) }}>
          {translations.map(({ translation, quantity }) => (
            <View key={translation.id} style={[styles.anchorRow, { gap: s(20) }]}>
              <Text style={[styles.anchorValue, { fontSize: s(64) }]}>
                {formatNumber(quantity, 1)}
              </Text>
              <Text style={[styles.anchorLabel, { fontSize: s(40) }]} numberOfLines={2}>
                {translation.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.footer, { gap: s(8) }]}>
        <Text style={[styles.wordmark, { fontSize: s(40) }]}>{copy.share.appName}</Text>
        <Text style={[styles.handle, { fontSize: s(28) }]}>{copy.share.handle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    // White, not the app canvas: the card is an artifact seen on someone else's
    // feed, so it needs its own ground rather than borrowing the app's.
    backgroundColor: color.surface,
    justifyContent: 'space-between',
  },
  label: {
    ...font.tabularNums,
    color: color.inkMuted,
    fontWeight: '500',
  },
  hero: {
    ...font.tabularNums,
    color: color.ink,
    fontWeight: '600',
    letterSpacing: -2,
  },
  anchorRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  anchorValue: {
    ...font.tabularNums,
    color: color.emberText,
    fontWeight: '600',
  },
  anchorLabel: {
    color: color.inkMuted,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  wordmark: {
    color: color.ink,
    fontWeight: '600',
  },
  handle: {
    color: color.inkMuted,
  },
});
