import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { GhostButton } from '@/components/GhostButton';
import { copy } from '@/copy/en';
import type { Profile, TaperPlan } from '@/db/schema';
import { formatLKR } from '@/lib/money';
import { weeksBetween } from '@/lib/taper';
import { buildExportJson, deleteAllData } from '@/repo/exportData';
import { completePlan, getActivePlan } from '@/repo/plans';
import { listProfiles } from '@/repo/profiles';
import { useOnboardingStore } from '@/stores/useOnboardingStore';
import { color, radius, space, touch, type } from '@/theme/tokens';

/** Settings — habits, plan, and the user's data. */
export default function SettingsScreen() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [plan, setPlan] = useState<TaperPlan | null>(null);
  const resetDraft = useOnboardingStore((state) => state.reset);

  const load = useCallback(async () => {
    const rows = await listProfiles();
    setProfiles(rows);
    setPlan(rows[0] ? ((await getActivePlan(rows[0].id)) ?? null) : null);
  }, []);

  // Refresh on focus so an edit made elsewhere shows immediately.
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const onExport = useCallback(async () => {
    try {
      await Share.share({ message: await buildExportJson() });
    } catch {
      Alert.alert(copy.settings.exportFailed);
    }
  }, []);

  /** Erasing everything is irreversible, so it asks first. */
  const onDeleteAll = useCallback(() => {
    Alert.alert(copy.settings.deleteAll, copy.settings.deleteAllConfirm, [
      { text: copy.common.cancel, style: 'cancel' },
      {
        text: copy.settings.deleteConfirmAction,
        style: 'destructive',
        onPress: async () => {
          await deleteAllData();
          // With no profile left, the root gate sends the user to onboarding.
          router.replace('/');
        },
      },
    ]);
  }, []);

  const onEndPlan = useCallback(() => {
    if (!plan) return;
    Alert.alert(copy.settings.plan, copy.settings.endPlanConfirm, [
      { text: copy.common.cancel, style: 'cancel' },
      {
        text: copy.settings.endPlanAction,
        onPress: async () => {
          await completePlan(plan.id);
          await load();
        },
      },
    ]);
  }, [plan, load]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{copy.settings.title}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{copy.settings.profiles}</Text>
          {profiles.map((profile) => (
            <Pressable
              key={profile.id}
              onPress={() => router.push(`/profile/${profile.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`${copy.settings.editProfile}: ${profile.productLabel}`}
              style={({ pressed }) => [styles.rowCard, pressed && styles.rowPressed]}
            >
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{profile.productLabel}</Text>
                <Text style={styles.rowDetail}>
                  {copy.settings.profileSummary(
                    formatLKR(profile.unitPriceCents),
                    profile.baselinePerDay,
                  )}
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}

          <GhostButton
            label={copy.settings.addProfile}
            onPress={() => {
              // Start from a clean draft so the new habit does not inherit
              // answers left over from the first run.
              resetDraft();
              router.push('/onboarding/substance');
            }}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{copy.settings.plan}</Text>
          <Card>
            <Text style={styles.rowTitle}>
              {plan
                ? copy.settings.activePlan(weeksBetween(plan.startDate, plan.targetDate))
                : copy.settings.noPlan}
            </Text>
            {plan ? (
              <View style={styles.cardAction}>
                <GhostButton label={copy.settings.endPlanAction} onPress={onEndPlan} />
              </View>
            ) : null}
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{copy.settings.translationValues}</Text>
          <Pressable
            onPress={() => router.push('/translations')}
            accessibilityRole="button"
            accessibilityLabel={copy.settings.translationValues}
            style={({ pressed }) => [styles.rowCard, pressed && styles.rowPressed]}
          >
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{copy.settings.translationValues}</Text>
              <Text style={styles.rowDetail}>{copy.settings.translationValuesDetail}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{copy.settings.data}</Text>
          <Card>
            <Text style={styles.rowTitle}>{copy.settings.exportData}</Text>
            <Text style={styles.rowDetail}>{copy.settings.exportDetail}</Text>
            <View style={styles.cardAction}>
              <GhostButton label={copy.settings.exportData} onPress={onExport} />
            </View>
          </Card>

          <Card>
            <Text style={styles.rowTitle}>{copy.settings.deleteAll}</Text>
            <Text style={styles.rowDetail}>{copy.settings.deleteAllDetail}</Text>
            <View style={styles.cardAction}>
              {/* Ember appears here only as destructive confirmation — the one
                  exception in docs/05-theme.md §Usage rules. */}
              <Pressable
                onPress={onDeleteAll}
                accessibilityRole="button"
                accessibilityLabel={copy.settings.deleteAll}
                style={({ pressed }) => [styles.danger, pressed && styles.dangerPressed]}
              >
                <Text style={styles.dangerLabel}>{copy.settings.deleteConfirmAction}</Text>
              </Pressable>
            </View>
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{copy.settings.currency}</Text>
          <Card>
            <Text style={styles.rowDetail}>{copy.settings.currencyLocked}</Text>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.canvas,
  },
  body: {
    paddingHorizontal: space.s5,
    paddingTop: space.s6,
    paddingBottom: space.s6,
    gap: space.s6,
  },
  title: {
    ...type.title,
    color: color.ink,
  },
  section: {
    gap: space.s3,
  },
  sectionLabel: {
    ...type.label,
    color: color.inkMuted,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    minHeight: touch.minTarget + 16,
    paddingHorizontal: space.s5,
    paddingVertical: space.s4,
    borderRadius: radius.card,
    backgroundColor: color.surface,
  },
  rowPressed: {
    backgroundColor: color.surfacePressed,
  },
  rowText: {
    flex: 1,
    gap: space.s1,
  },
  rowTitle: {
    ...type.heading,
    color: color.ink,
  },
  rowDetail: {
    ...type.bodySmall,
    color: color.inkMuted,
    marginTop: space.s1,
  },
  cardAction: {
    marginTop: space.s3,
  },
  chevron: {
    ...type.title,
    color: color.inkMuted,
  },
  danger: {
    minHeight: touch.minTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
    backgroundColor: color.ember,
  },
  dangerPressed: {
    backgroundColor: color.emberPressed,
  },
  dangerLabel: {
    ...type.button,
    color: color.onAccent,
  },
});
