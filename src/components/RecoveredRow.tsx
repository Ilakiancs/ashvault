import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { copy } from '@/copy/en';
import { formatLKR } from '@/lib/money';
import { color, font, space, type } from '@/theme/tokens';

type RecoveredRowProps = {
  recoveredCents: number;
  /** True when there is nothing positive to report yet. */
  onBaseline: boolean;
};

/**
 * Money earned back since the plan began (F5).
 *
 * Direction is carried by the "+" glyph and the label, never by colour alone —
 * a colour-blind reader must be able to tell recovered from burned without the
 * mint tint (docs/05-theme.md).
 *
 * Never shows a negative figure: at or above the old baseline it reads
 * "On baseline" instead of reprimanding the user with a minus sign.
 */
export function RecoveredRow({ recoveredCents, onBaseline }: RecoveredRowProps) {
  return (
    <Card variant="mint">
      <View style={styles.row}>
        <Text style={styles.label}>{copy.recovered.label}</Text>
        <Text style={styles.value}>
          {onBaseline
            ? copy.recovered.onBaseline
            : copy.recovered.amount(formatLKR(recoveredCents))}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.s3,
  },
  label: {
    ...type.bodySmall,
    color: color.tintMintInk,
    flex: 1,
  },
  value: {
    ...type.money,
    ...font.tabularNums,
    color: color.tintMintInk,
  },
});
