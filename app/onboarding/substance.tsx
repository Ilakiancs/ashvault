import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { OnboardingStep } from '@/components/OnboardingStep';
import { OptionRow } from '@/components/OptionRow';
import { copy } from '@/copy/en';
import type { Substance } from '@/lib/schemas';
import { useOnboardingStore } from '@/stores/useOnboardingStore';
import { color, space, type } from '@/theme/tokens';

const OPTIONS: { value: Substance; label: string }[] = [
  { value: 'cigarette', label: copy.onboarding.substanceCigarette },
  { value: 'alcohol', label: copy.onboarding.substanceAlcohol },
];

/** Onboarding step 1 — what the user is tracking. */
export default function SubstanceStep() {
  const substance = useOnboardingStore((state) => state.substance);
  const setSubstance = useOnboardingStore((state) => state.setSubstance);

  return (
    <OnboardingStep
      step={1}
      title={copy.onboarding.substanceTitle}
      onNext={() => router.push('/onboarding/product')}
      nextDisabled={substance === null}
      disabledReason={substance === null ? copy.onboarding.substanceHint : undefined}
    >
      <View style={styles.options}>
        {OPTIONS.map((option) => (
          <OptionRow
            key={option.value}
            label={option.label}
            selected={substance === option.value}
            onPress={() => setSubstance(option.value)}
          />
        ))}
      </View>

      <Text style={styles.hint}>{copy.onboarding.substanceHint}</Text>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: space.s3,
  },
  hint: {
    ...type.bodySmall,
    color: color.inkMuted,
  },
});
