import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { copy } from '@/copy/en';
import type { LossTranslation } from '@/config/translations';
import { goBackOr } from '@/lib/navigation';
import { centsToRupees, rupeesToCents } from '@/lib/money';
import {
  editedTranslationIds,
  loadTranslationCatalog,
  resetTranslationValue,
  setTranslationValue,
} from '@/repo/translations';
import { color, font, radius, space, touch, type } from '@/theme/tokens';

/**
 * Edit what things cost (F6.3).
 *
 * Prices differ by city and by year, so an anchor the user disagrees with makes
 * the whole comparison feel invented. Editing is saved on blur — there is no
 * save button to forget, and every field is independently resettable.
 */
export default function TranslationsScreen() {
  const [catalog, setCatalog] = useState<LossTranslation[]>([]);
  const [edited, setEdited] = useState<Set<string>>(new Set());
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const rows = await loadTranslationCatalog();
    setCatalog(rows);
    setEdited(await editedTranslationIds());
    setDrafts(
      Object.fromEntries(rows.map((row) => [row.id, String(centsToRupees(row.unitCostCents))])),
    );
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /** Commit a field when it loses focus, ignoring anything unusable. */
  const commit = useCallback(
    async (entry: LossTranslation) => {
      const raw = drafts[entry.id] ?? '';
      const cents = rupeesToCents(Number(raw));
      if (raw.trim() === '' || !Number.isFinite(cents) || cents <= 0) {
        // Restore the last good value rather than storing nonsense.
        setDrafts((prev) => ({
          ...prev,
          [entry.id]: String(centsToRupees(entry.unitCostCents)),
        }));
        return;
      }
      if (cents === entry.unitCostCents) return;
      await setTranslationValue(entry.id, cents);
      await load();
    },
    [drafts, load],
  );

  const onReset = useCallback(
    async (id: string) => {
      await resetTranslationValue(id);
      await load();
    },
    [load],
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => goBackOr('/')}
          accessibilityRole="button"
          accessibilityLabel={copy.common.cancel}
          style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
        >
          <Text style={styles.backLabel}>{copy.common.cancel}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{copy.settings.translationValues}</Text>
        <Text style={styles.hint}>{copy.settings.translationValuesDetail}</Text>

        {catalog.map((entry) => (
          <Card key={entry.id}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>{entry.label}</Text>
              {edited.has(entry.id) ? (
                <Pressable
                  onPress={() => void onReset(entry.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${copy.settings.resetValue}: ${entry.label}`}
                  style={({ pressed }) => [styles.reset, pressed && styles.resetPressed]}
                >
                  <Text style={styles.resetLabel}>{copy.settings.resetValue}</Text>
                </Pressable>
              ) : null}
            </View>

            <TextInput
              value={drafts[entry.id] ?? ''}
              onChangeText={(text) =>
                setDrafts((prev) => ({ ...prev, [entry.id]: text }))
              }
              onBlur={() => void commit(entry)}
              keyboardType="number-pad"
              style={styles.input}
              accessibilityLabel={entry.label}
            />
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.canvas,
  },
  header: {
    paddingHorizontal: space.s5,
    paddingTop: space.s4,
  },
  back: {
    minHeight: touch.minTarget,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  backPressed: {
    opacity: 0.6,
  },
  backLabel: {
    ...type.body,
    color: color.inkMuted,
  },
  body: {
    paddingHorizontal: space.s5,
    paddingTop: space.s4,
    paddingBottom: space.s6,
    gap: space.s3,
  },
  title: {
    ...type.title,
    color: color.ink,
  },
  hint: {
    ...type.bodySmall,
    color: color.inkMuted,
    marginBottom: space.s2,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.s3,
    marginBottom: space.s2,
  },
  label: {
    ...type.heading,
    color: color.ink,
    flex: 1,
  },
  reset: {
    minHeight: touch.minTarget,
    justifyContent: 'center',
    paddingHorizontal: space.s3,
  },
  resetPressed: {
    opacity: 0.6,
  },
  resetLabel: {
    ...type.bodySmall,
    color: color.inkMuted,
    textDecorationLine: 'underline',
  },
  input: {
    ...type.body,
    ...font.tabularNums,
    color: color.ink,
    backgroundColor: color.surfaceSunken,
    borderRadius: radius.chip,
    paddingHorizontal: space.s4,
    minHeight: touch.minTarget,
  },
});
