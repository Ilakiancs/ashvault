import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { OnboardingStep } from '@/components/OnboardingStep';
import { copy } from '@/copy/en';
import { createProfile } from '@/repo/profiles';
import {
  habitStartDate,
  useActiveHabit,
  useOnboardingStore,
} from '@/stores/useOnboardingStore';
import { color, font, radius, space, touch, type } from '@/theme/tokens';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** How far back the year picker goes. */
const YEARS_BACK = 40;

/**
 * Q4 — when the habit began, then either move to the next habit or finish.
 *
 * The month is optional: many people only remember the year, and forcing a
 * false precision would make the burn estimate feel arbitrary.
 */
export default function StartDateStep() {
  const habits = useOnboardingStore((state) => state.habits);
  const activeIndex = useOnboardingStore((state) => state.activeIndex);
  const setStart = useOnboardingStore((state) => state.setStart);
  const nextHabit = useOnboardingStore((state) => state.nextHabit);
  const setCreatedProfileIds = useOnboardingStore((state) => state.setCreatedProfileIds);
  const habit = useActiveHabit();
  const [saving, setSaving] = useState(false);

  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: YEARS_BACK }, (_, index) => thisYear - index);

  const startDate = habitStartDate(habit);
  const isLastHabit = activeIndex + 1 >= habits.length;
  const canFinish = startDate !== null && habit?.unitPriceCents !== null;

  const onNext = async () => {
    if (!canFinish || saving) return;

    // More habits to set up: loop back to the product question for the next one.
    if (!isLastHabit) {
      nextHabit();
      router.push('/onboarding/product');
      return;
    }

    setSaving(true);
    try {
      // Every habit is written at the end, so a half-finished flow leaves no
      // orphaned profiles behind.
      const ids: string[] = [];
      for (const entry of habits) {
        const date = habitStartDate(entry);
        if (!date || entry.unitPriceCents === null) continue;
        const created = await createProfile({
          substance: entry.substance,
          productLabel: entry.productLabel ?? copy.onboarding.productCustom,
          unitPriceCents: entry.unitPriceCents,
          baselinePerDay: entry.baselinePerDay,
          startDate: date,
        });
        ids.push(created.id);
      }
      setCreatedProfileIds(ids);
      router.replace('/onboarding/reveal');
    } catch {
      // Leave the flow intact so the user can retry rather than lose answers.
      setSaving(false);
    }
  };

  return (
    <OnboardingStep
      step={4}
      title={copy.onboarding.startDateTitle}
      subtitle={
        habits.length > 1
          ? copy.onboarding.substanceStepOf(activeIndex + 1, habits.length)
          : undefined
      }
      onNext={onNext}
      onBack={() => router.back()}
      nextLabel={isLastHabit ? copy.onboarding.done : copy.onboarding.next}
      nextDisabled={!canFinish || saving}
      disabledReason={startDate === null ? copy.onboarding.startDateMissing : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.sectionLabel}>{copy.onboarding.startYearLabel}</Text>
        <View style={styles.grid}>
          {years.map((year) => (
            <Pressable
              key={year}
              onPress={() => setStart(year, habit?.startMonth ?? null)}
              accessibilityRole="radio"
              accessibilityState={{ selected: habit?.startYear === year }}
              style={({ pressed }) => [
                styles.cell,
                habit?.startYear === year && styles.cellSelected,
                pressed && styles.cellPressed,
              ]}
            >
              <Text
                style={[styles.cellText, habit?.startYear === year && styles.cellTextSelected]}
              >
                {year}
              </Text>
            </Pressable>
          ))}
        </View>

        {habit?.startYear != null ? (
          <>
            <Text style={styles.sectionLabel}>{copy.onboarding.startMonthLabel}</Text>
            <View style={styles.grid}>
              {MONTHS.map((month, index) => (
                <Pressable
                  key={month}
                  onPress={() => setStart(habit.startYear!, index + 1)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: habit.startMonth === index + 1 }}
                  style={({ pressed }) => [
                    styles.cell,
                    habit.startMonth === index + 1 && styles.cellSelected,
                    pressed && styles.cellPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.cellText,
                      habit.startMonth === index + 1 && styles.cellTextSelected,
                    ]}
                  >
                    {month}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={() => setStart(habit.startYear!, null)}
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
