import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { OnboardingStep } from '@/components/OnboardingStep';
import { OptionRow } from '@/components/OptionRow';
import { presetsFor } from '@/config/presets';
import { copy } from '@/copy/en';
import { formatLKR, rupeesToCents } from '@/lib/money';
import { useActiveHabit, useOnboardingStore } from '@/stores/useOnboardingStore';
import { color, radius, space, touch, type } from '@/theme/tokens';

const CUSTOM = 'custom';

/** Q2 — which product, and what it costs per unit. */
export default function ProductStep() {
  const habits = useOnboardingStore((state) => state.habits);
  const activeIndex = useOnboardingStore((state) => state.activeIndex);
  const setProduct = useOnboardingStore((state) => state.setProduct);

  const habit = useActiveHabit();
  const presets = habit ? presetsFor(habit.substance) : [];
  const matchedPreset = presets.find((preset) => preset.label === habit?.productLabel);

  // 'custom' is selected when a label is set that is not one of the presets.
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (!habit?.productLabel) return null;
    return matchedPreset ? matchedPreset.id : CUSTOM;
  });
  const [customRupees, setCustomRupees] = useState('');

  const customCents = rupeesToCents(Number(customRupees));
  const customValid = customRupees.trim() !== '' && Number.isFinite(customCents) && customCents > 0;
  const isCustom = selectedId === CUSTOM;
  const canContinue = isCustom ? customValid : selectedId !== null;

  const onNext = () => {
    if (isCustom) {
      setProduct(copy.onboarding.productCustom, customCents);
    }
    router.push('/onboarding/baseline');
  };

  return (
    <OnboardingStep
      step={2}
      title={copy.onboarding.productTitle}
      // Shown only when setting up more than one habit.
      subtitle={
        habits.length > 1
          ? copy.onboarding.substanceStepOf(activeIndex + 1, habits.length)
          : undefined
      }
      onNext={onNext}
      onBack={() => router.back()}
      nextDisabled={!canContinue}
      disabledReason={
        isCustom && !customValid ? copy.onboarding.customPriceInvalid : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.options}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {presets.map((preset) => (
          <OptionRow
            key={preset.id}
            label={preset.label}
            detail={formatLKR(preset.unitPriceCents)}
            selected={selectedId === preset.id}
            onPress={() => {
              setSelectedId(preset.id);
              setProduct(preset.label, preset.unitPriceCents);
            }}
          />
        ))}

        <OptionRow
          label={copy.onboarding.productCustom}
          selected={isCustom}
          onPress={() => setSelectedId(CUSTOM)}
        />

        {isCustom ? (
          <View style={styles.customWrap}>
            <Text style={styles.customLabel}>{copy.onboarding.customPriceLabel}</Text>
            <TextInput
              value={customRupees}
              onChangeText={setCustomRupees}
              keyboardType="number-pad"
              placeholder={copy.onboarding.customPricePlaceholder}
              placeholderTextColor={color.inkMuted}
              style={styles.input}
              accessibilityLabel={copy.onboarding.customPriceLabel}
            />
          </View>
        ) : null}

        <Text style={styles.hint}>{copy.onboarding.productHint}</Text>
      </ScrollView>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: space.s3,
    paddingBottom: space.s5,
  },
  customWrap: {
    gap: space.s2,
  },
  customLabel: {
    ...type.label,
    color: color.inkMuted,
  },
  input: {
    ...type.body,
    color: color.ink,
    backgroundColor: color.surface,
    borderRadius: radius.chip,
    paddingHorizontal: space.s4,
    minHeight: touch.minTarget + 8,
  },
  hint: {
    ...type.bodySmall,
    color: color.inkMuted,
  },
});
