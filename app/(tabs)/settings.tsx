import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { GhostButton } from '@/components/GhostButton';
import { copy } from '@/copy/en';
import type { Profile } from '@/db/schema';
import { formatLKR } from '@/lib/money';
import { listProfiles } from '@/repo/profiles';
import { useOnboardingStore } from '@/stores/useOnboardingStore';
import { color, radius, space, touch, type } from '@/theme/tokens';

/** Settings — habits, plan, data. Sections land as their features are built. */
export default function SettingsScreen() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const resetDraft = useOnboardingStore((state) => state.reset);

  // Refresh on focus so an edit made on the profile screen shows immediately.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      listProfiles().then((rows) => {
        if (active) setProfiles(rows);
      });
      return () => {
        active = false;
      };
    }, []),
  );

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
  },
  chevron: {
    ...type.title,
    color: color.inkMuted,
  },
});
