import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { OnboardingStep } from '@/components/OnboardingStep';
import { OptionRow } from '@/components/OptionRow';
import { goBackOr } from '@/lib/navigation';
import { copy } from '@/copy/en';
import { useOnboardingStore, type TrackChoice } from '@/stores/useOnboardingStore';
import { color, space, type } from '@/theme/tokens';

const OPTIONS: { value: TrackChoice; label: string }[] = [
  { value: 'cigarette', label: copy.onboarding.substanceCigarette },
  { value: 'alcohol', label: copy.onboarding.substanceAlcohol },
  { value: 'both', label: copy.onboarding.substanceBoth },
];

/** Q1 — what the user wants to track. "Both" runs the question set twice. */
export default function SubstanceStep() {
  const choice = useOnboardingStore((state) => state.choice);
  const setChoice = useOnboardingStore((state) => state.setChoice);

  return (
    <OnboardingStep
      step={1}
      title={copy.onboarding.substanceTitle}
      onNext={() => router.push('/onboarding/product')}
      onBack={() => goBackOr('/onboarding/intro')}
      nextDisabled={choice === null}
      disabledReason={choice === null ? copy.onboarding.substanceMissing : undefined}
    >
      <View style={styles.options}>
        {OPTIONS.map((option) => (
          <OptionRow
            key={option.value}
            label={option.label}
            selected={choice === option.value}
            onPress={() => setChoice(option.value)}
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
