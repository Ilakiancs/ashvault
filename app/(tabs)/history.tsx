import { FlashList } from '@shopify/flash-list';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DayRow } from '@/components/DayRow';
import { copy } from '@/copy/en';
import { groupByMonth, loadHistory, type HistoryDay } from '@/repo/historyView';
import { listProfiles } from '@/repo/profiles';
import { color, space, type } from '@/theme/tokens';

/** A flattened list entry: either a month heading or one day. */
type Row =
  | { kind: 'month'; month: string }
  | { kind: 'day'; day: HistoryDay };

/**
 * History (F7) — the daily log, newest first.
 *
 * Virtualized with FlashList so a year of data stays smooth. Month headings are
 * flattened into the same list rather than nested, which keeps recycling simple.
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
          flat.push({ kind: 'month', month: group.month });
          for (const day of group.days) flat.push({ kind: 'day', day });
        }
        if (active) setRows(flat);
      })();

      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Text style={styles.title}>{copy.history.title}</Text>

      {rows !== null && rows.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>{copy.history.empty}</Text>
        </View>
      ) : (
        <FlashList
          data={rows ?? []}
          keyExtractor={(row) =>
            row.kind === 'month' ? `m:${row.month}` : `d:${row.day.date}`
          }
          getItemType={(row) => row.kind}
          stickyHeaderIndices={
            (rows ?? [])
              .map((row, index) => (row.kind === 'month' ? index : -1))
              .filter((index) => index >= 0)
          }
          renderItem={({ item }) =>
            item.kind === 'month' ? (
              <Text style={styles.month}>{item.month}</Text>
            ) : (
              <DayRow day={item.day} />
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
    paddingBottom: space.s6,
  },
  month: {
    ...type.label,
    color: color.inkMuted,
    backgroundColor: color.canvas,
    paddingHorizontal: space.s5,
    paddingTop: space.s4,
    paddingBottom: space.s2,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.s5,
  },
  emptyText: {
    ...type.body,
    color: color.inkMuted,
    textAlign: 'center',
  },
});
