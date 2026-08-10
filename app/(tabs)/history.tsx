import { FlashList } from '@shopify/flash-list';
import { useFocusEffect } from 'expo-router';
import { CalendarDays } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DayRow } from '@/components/DayRow';
import { copy } from '@/copy/en';
import { formatLKR } from '@/lib/money';
import { groupByMonth, loadHistory, type HistoryDay } from '@/repo/historyView';
import { listProfiles } from '@/repo/profiles';
import { color, font, radius, space, type } from '@/theme/tokens';

/**
 * A flattened list entry. Days carry their position within the month so the
 * card grouping can round only the first and last row of each run.
 */
type Row =
  | { kind: 'month'; month: string; totalCents: number }
  | { kind: 'day'; day: HistoryDay; first: boolean; last: boolean };

/**
 * History (F7) — the daily log, newest first.
 *
 * Days are grouped into a card per month rather than floating on the canvas,
 * which gives the list an edge to read against and makes each month a distinct
 * block. Month headers carry that month's total, so scrolling answers "how much
 * did August cost me" without arithmetic.
 */
export default function HistoryScreen() {
  const [rows, setRows] = useState<Row[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      (async () => {
        const [profile] = await listProfiles();
        if (!profile) {
          if (active) setRows([]);
          return;
        }

        const days = await loadHistory(profile.id);
        const flat: Row[] = [];
        for (const group of groupByMonth(days)) {
          flat.push({ kind: 'month', month: group.month, totalCents: group.totalCents });
          group.days.forEach((day, index) => {
            flat.push({
              kind: 'day',
              day,
              first: index === 0,
              last: index === group.days.length - 1,
            });
          });
        }
        if (active) setRows(flat);
      })();

      return () => {
        active = false;
      };
    }, []),
  );

  const isEmpty = rows !== null && rows.length === 0;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Text style={styles.title}>{copy.history.title}</Text>

      {isEmpty ? (
        <View style={styles.empty}>
          <CalendarDays size={28} color={color.inkMuted} />
          <Text style={styles.emptyText}>{copy.history.empty}</Text>
        </View>
      ) : (
        <FlashList
          data={rows ?? []}
          keyExtractor={(row) =>
            row.kind === 'month' ? `m:${row.month}` : `d:${row.day.date}`
          }
          getItemType={(row) => row.kind}
          renderItem={({ item }) =>
            item.kind === 'month' ? (
              <View style={styles.monthHeader}>
                <Text style={styles.monthName}>{item.month}</Text>
                <Text style={styles.monthTotal}>
                  {copy.history.monthTotal(formatLKR(item.totalCents))}
                </Text>
              </View>
            ) : (
              <View
                style={[
                  styles.dayCard,
                  item.first && styles.dayCardFirst,
                  item.last && styles.dayCardLast,
                ]}
              >
                <DayRow day={item.day} />
                {/* Hairline between rows, but never under the last one. */}
                {!item.last ? <View style={styles.separator} /> : null}
              </View>
            )
          }
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.canvas,
  },
  title: {
    ...type.title,
    color: color.ink,
    paddingHorizontal: space.s5,
    paddingTop: space.s6,
    paddingBottom: space.s3,
  },
  list: {
    paddingHorizontal: space.s5,
    paddingBottom: space.s6,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.s3,
    paddingTop: space.s5,
    paddingBottom: space.s3,
  },
  monthName: {
    ...type.label,
    color: color.inkMuted,
  },
  monthTotal: {
    ...type.label,
    ...font.tabularNums,
    color: color.inkMuted,
  },
  /** Days sit in one continuous card per month. */
  dayCard: {
    backgroundColor: color.surface,
  },
  dayCardFirst: {
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
  },
  dayCardLast: {
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  separator: {
    height: 1,
    marginLeft: space.s5,
    backgroundColor: color.hairline,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s3,
    paddingHorizontal: space.s7,
  },
  emptyText: {
    ...type.body,
    color: color.inkMuted,
    textAlign: 'center',
  },
});
