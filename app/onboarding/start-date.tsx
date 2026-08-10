import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { OnboardingStep } from '@/components/OnboardingStep';
import { copy } from '@/copy/en';
import { createProfile } from '@/repo/profiles';
import { draftStartDate, useOnboardingStore } from '@/stores/useOnboardingStore';
import { color, font, radius, space, touch, type } from '@/theme/tokens';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** How far back the year picker goes. */
const YEARS_BACK = 40;

/**
 * Onboarding step 4 — when the habit began, then write the profile.
 *
 * The month is optional: many people only remember the year, and forcing a
 * false precision would make the burn estimate feel arbitrary.
 */
export default function StartDateStep() {
  const draft = useOnboardingStore();
  const setStart = useOnboardingStore((state) => state.setStart);
  const reset = useOnboardingStore((state) => state.reset);
  const [saving, setSaving] = useState(false);

  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: YEARS_BACK }, (_, index) => thisYear - index);

  const startDate = draftStartDate(draft);
  const canFinish = startDate !== null && draft.substance !== null && draft.unitPriceCents !== null;

  const onFinish = async () => {
    if (!canFinish || saving) return;
    setSaving(true);
    try {
      const created = await createProfile({
        substance: draft.substance!,
        productLabel: draft.productLabel ?? copy.onboarding.productCustom,
        unitPriceCents: draft.unitPriceCents!,
        baselinePerDay: draft.baselinePerDay,
        startDate: startDate!,
      });
      reset();
      // Land on the burn screen showing the habit just created, not whichever
      // one happens to sort first.
      router.replace({ pathname: '/', params: { profileId: created.id } });
    } catch {
      // Leave the flow intact so the user can retry rather than lose their answers.
      setSaving(false);
    }
  };

  return (
    <OnboardingStep
      step={4}
      title={copy.onboarding.startDateTitle}
      onNext={onFinish}
      onBack={() => router.back()}
      nextLabel={copy.onboarding.done}
      nextDisabled={!canFinish || saving}
      disabledReason={startDate === null ? copy.onboarding.startDateMissing : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.sectionLabel}>{copy.onboarding.startYearLabel}</Text>
        <View style={styles.grid}>
          {years.map((year) => (
            <Pressable
              key={year}
              onPress={() => setStart(year, draft.startMonth)}
              accessibilityRole="radio"
              accessibilityState={{ selected: draft.startYear === year }}
              style={({ pressed }) => [
                styles.cell,
                draft.startYear === year && styles.cellSelected,
                pressed && styles.cellPressed,
              ]}
            >
              <Text
                style={[styles.cellText, draft.startYear === year && styles.cellTextSelected]}
              >
                {year}
              </Text>
            </Pressable>
          ))}
        </View>

        {draft.startYear !== null ? (
          <>
            <Text style={styles.sectionLabel}>{copy.onboarding.startMonthLabel}</Text>
            <View style={styles.grid}>
              {MONTHS.map((month, index) => (
                <Pressable
                  key={month}
                  onPress={() => setStart(draft.startYear!, index + 1)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: draft.startMonth === index + 1 }}
                  style={({ pressed }) => [
                    styles.cell,
                    draft.startMonth === index + 1 && styles.cellSelected,
                    pressed && styles.cellPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.cellText,
                      draft.startMonth === index + 1 && styles.cellTextSelected,
                    ]}
                  >
                    {month}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={() => setStart(draft.startYear!, null)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.skip, pressed && styles.cellPressed]}
            >
              <Text style={styles.skipText}>{copy.onboarding.startDateSkipMonth}</Text>
            </Pressable>
          </>
        ) : null}

        <Text style={styles.hint}>{copy.onboarding.startDateHint}</Text>
      </ScrollView>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: space.s3,
    paddingBottom: space.s5,
  },
  sectionLabel: {
    ...type.label,
    color: color.inkMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.s2,
  },
  cell: {
    minWidth: 76,
    minHeight: touch.minTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.s3,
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
  skip: {
    minHeight: touch.minTarget,
    justifyContent: 'center',
  },
  skipText: {
    ...type.body,
    color: color.inkMuted,
    textDecorationLine: 'underline',
  },
  hint: {
    ...type.bodySmall,
    color: color.inkMuted,
  },
});
