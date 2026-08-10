import { format, parseISO } from 'date-fns';
import { StyleSheet, Text, View } from 'react-native';

import { copy } from '@/copy/en';
import { formatLKR } from '@/lib/money';
import type { HistoryDay } from '@/repo/historyView';
import { color, font, radius, space, type } from '@/theme/tokens';

type DayRowProps = {
  day: HistoryDay;
};

/**
 * One day in the history list.
 *
 * The allowance delta is a chip carrying its own words ("2 under" / "1 over"),
 * so the direction reads without relying on the tint — the same rule the
 * recovered row follows.
 */
export function DayRow({ day }: DayRowProps) {
  const delta = day.allowance === null ? null : day.allowance - day.units;
  const under = delta !== null && delta > 0;
  const over = delta !== null && delta < 0;

  return (
    <View style={styles.row}>
      <Text style={styles.date}>{format(parseISO(day.date), 'EEE d MMM')}</Text>

      <View style={styles.middle}>
        <Text style={styles.units}>
          {day.units === 0 ? copy.history.noneLogged : copy.history.dayUnits(day.units)}
        </Text>
        {delta !== null ? (
          <View style={[styles.chip, under && styles.chipUnder, over && styles.chipOver]}>
            <Text
              style={[
                styles.chipText,
                under && styles.chipTextUnder,
                over && styles.chipTextOver,
              ]}
            >
              {under
                ? copy.history.underAllowance(delta)
                : over
                  ? copy.history.overAllowance(-delta)
                  : copy.history.onAllowance}
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.money}>{formatLKR(day.burnCents)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    paddingVertical: space.s3,
    paddingHorizontal: space.s5,
  },
  date: {
    ...type.bodySmall,
    color: color.inkMuted,
    width: 92,
  },
  middle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s2,
  },
  units: {
    ...type.body,
    ...font.tabularNums,
    color: color.ink,
  },
  chip: {
    paddingHorizontal: space.s2,
    paddingVertical: space.s1,
    borderRadius: radius.chip,
    backgroundColor: color.surfaceSunken,
  },
  chipUnder: {
    backgroundColor: color.tintMint,
  },
  chipOver: {
    backgroundColor: color.surfaceSunken,
  },
  chipText: {
    ...type.caption,
    ...font.tabularNums,
    color: color.inkMuted,
  },
  chipTextUnder: {
    color: color.tintMintInk,
  },
  chipTextOver: {
    color: color.inkMuted,
  },
  money: {
    ...type.body,
    ...font.tabularNums,
    color: color.ink,
  },
});
