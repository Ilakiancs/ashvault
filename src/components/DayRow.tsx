import { format, isToday, isYesterday, parseISO } from 'date-fns';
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
 * Layout is a three-part row: date on the left, the day's money on the right,
 * and the unit count plus allowance delta beneath. Money leads because that is
 * what the app is about — the unit count is supporting detail.
 *
 * The allowance chip carries its own words ("2 under" / "1 over"), so direction
 * reads without relying on the tint.
 */
export function DayRow({ day }: DayRowProps) {
  const date = parseISO(day.date);
  const delta = day.allowance === null ? null : day.allowance - day.units;
  const under = delta !== null && delta > 0;
  const over = delta !== null && delta < 0;
  const isClear = day.units === 0;

  const label = isToday(date)
    ? copy.history.today
    : isYesterday(date)
      ? copy.history.yesterday
      : format(date, 'EEE d MMM');

  return (
    <View style={styles.row}>
      <View style={styles.main}>
        <Text style={styles.date}>{label}</Text>
        <Text style={[styles.money, isClear && styles.moneyClear]}>
          {formatLKR(day.burnCents)}
        </Text>
      </View>

      <View style={styles.meta}>
        <Text style={styles.units}>
          {isClear
            ? copy.history.clearDay
            : `${copy.history.units(day.units)} ${copy.history.unitsLabel}`}
        </Text>

        {delta !== null ? (
          <View style={[styles.chip, under && styles.chipUnder]}>
            <Text style={[styles.chipText, under && styles.chipTextUnder]}>
              {under
                ? copy.history.underAllowance(delta)
                : over
                  ? copy.history.overAllowance(-delta)
                  : copy.history.onAllowance}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: space.s3,
    paddingHorizontal: space.s5,
    gap: space.s1,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.s3,
  },
  date: {
    ...type.heading,
    color: color.ink,
  },
  money: {
    ...type.money,
    ...font.tabularNums,
    color: color.ink,
  },
  /** A day with nothing logged has no money to emphasise. */
  moneyClear: {
    color: color.inkMuted,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s2,
  },
  units: {
    ...type.bodySmall,
    ...font.tabularNums,
    color: color.inkMuted,
    flex: 1,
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
  chipText: {
    ...type.caption,
    ...font.tabularNums,
    color: color.inkMuted,
  },
  chipTextUnder: {
    color: color.tintMintInk,
  },
});
