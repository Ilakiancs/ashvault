import { format, addWeeks, parseISO } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { copy } from '@/copy/en';
import type { Profile } from '@/db/schema';
import { goBackOr } from '@/lib/navigation';
import { DEFAULT_PLAN_WEEKS, planLengthError } from '@/lib/taper';
import { createPlan } from '@/repo/plans';
import { getProfile } from '@/repo/profiles';
import { color, font, radius, space, touch, type } from '@/theme/tokens';

/** Offered plan lengths, in weeks. */
const CHOICES = [2, 4, 8, 12, 16, 26];

/**
 * Create a taper plan (5.1).
 *
 * The user picks a length rather than a raw date — "how long do you want to
 * take" is the question they can actually answer. The resulting target date is
 * shown so the commitment stays concrete.
 */
export default function CreatePlanScreen() {
  const { profileId } = useLocalSearchParams<{ profileId: string }>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [weeks, setWeeks] = useState(DEFAULT_PLAN_WEEKS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getProfile(profileId).then((row) => {
      if (active && row) setProfile(row);
    });
    return () => {
      active = false;
    };
  }, [profileId]);

  const today = format(new Date(), 'yyyy-MM-dd');
  const targetDate = format(addWeeks(parseISO(today), weeks), 'yyyy-MM-dd');
  const lengthError = planLengthError(today, targetDate);

  const disabledReason =
    lengthError === 'too-short'
      ? copy.taper.minLength
      : lengthError === 'too-long'
        ? copy.taper.maxLength
        : undefined;

  /**
   * This screen is reached two ways: pushed from the burn screen (a back entry
   * exists) and REPLACED into from the onboarding reveal (none does), so it
   * cannot assume history — see `goBackOr`.
   */
  const leave = () => goBackOr('/');

  const onCreate = async () => {
    if (!profile || lengthError || saving) return;
    setSaving(true);
    await createPlan({
      profileId: profile.id,
      startDate: today,
      targetDate,
      // The plan starts from what the user actually does now.
      startRate: profile.baselinePerDay,
    });

    // Success notification, not a light impact: creating a plan is one of the
    // two moments in the app that earns a distinct haptic.
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    leave();
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={leave}
          accessibilityRole="button"
          accessibilityLabel={copy.common.cancel}
          style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
        >
          <Text style={styles.backLabel}>{copy.common.cancel}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{copy.taper.createTitle}</Text>

        <View style={styles.grid}>
          {CHOICES.map((choice) => (
            <Pressable
              key={choice}
              onPress={() => setWeeks(choice)}
              accessibilityRole="radio"
              accessibilityState={{ selected: weeks === choice }}
              accessibilityLabel={copy.taper.weeksLabel(choice)}
              style={({ pressed }) => [
                styles.cell,
                weeks === choice && styles.cellSelected,
                pressed && weeks !== choice && styles.cellPressed,
              ]}
            >
              <Text style={[styles.cellText, weeks === choice && styles.cellTextSelected]}>
                {copy.taper.weeksLabel(choice)}
              </Text>
            </Pressable>
          ))}
        </View>

        {profile ? (
          <Card variant="lilac">
            <Text style={styles.summaryStrong}>
              {copy.taper.startingAt(profile.baselinePerDay)}
            </Text>
            <Text style={styles.summary}>
              {copy.taper.targetLabel(format(parseISO(targetDate), 'd MMM yyyy'))}
            </Text>
          </Card>
        ) : null}

        <Text style={styles.hint}>{copy.taper.createHint}</Text>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label={copy.taper.createAction}
          onPress={onCreate}
          disabled={!profile || lengthError !== null || saving}
          disabledReason={disabledReason}
        />
      </View>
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
    gap: space.s5,
  },
  title: {
    ...type.title,
    color: color.ink,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.s2,
  },
  cell: {
    minWidth: 96,
    minHeight: touch.minTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.s4,
    borderRadius: radius.chip,
    backgroundColor: color.surface,
  },
  cellSelected: {
    backgroundColor: color.ink,
  },
  cellPressed: {
    backgroundColor: color.surfacePressed,
  },
  cellText: {
    ...type.body,
    ...font.tabularNums,
    color: color.ink,
  },
  cellTextSelected: {
    color: color.onAccent,
  },
  summaryStrong: {
    ...type.heading,
    color: color.tintLilacInk,
  },
  summary: {
    ...type.bodySmall,
    color: color.tintLilacInk,
  },
  hint: {
    ...type.bodySmall,
    color: color.inkMuted,
  },
  footer: {
    paddingHorizontal: space.s5,
    paddingBottom: space.s4,
  },
});
