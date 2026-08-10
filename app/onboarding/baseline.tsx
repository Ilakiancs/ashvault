import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { OnboardingStep } from '@/components/OnboardingStep';
import { Stepper } from '@/components/Stepper';
import { copy } from '@/copy/en';
import { useOnboardingStore } from '@/stores/useOnboardingStore';
import { color, type } from '@/theme/tokens';

/** Onboarding step 3 — how much the user gets through on a normal day. */
export default function BaselineStep() {
  const substance = useOnboardingStore((state) => state.substance);
  const baselinePerDay = useOnboardingStore((state) => state.baselinePerDay);
  const setBaseline = useOnboardingStore((state) => state.setBaseline);

  const isCigarette = substance === 'cigarette';

  return (
    <OnboardingStep
      step={3}
      title={
        isCigarette
          ? copy.onboarding.baselineTitleCigarette
          : copy.onboarding.baselineTitleAlcohol
      }
      onNext={() => router.push('/onboarding/start-date')}
      onBack={() => router.back()}
    >
      <Stepper
        value={baselinePerDay}
        onChange={setBaseline}
        min={1}
        max={60}
        accessibilityLabel={
          isCigarette
            ? copy.onboarding.baselineTitleCigarette
            : copy.onboarding.baselineTitleAlcohol
        }
        unitLabel={
          isCigarette
            ? copy.onboarding.baselineUnitCigarette
            : copy.onboarding.baselineUnitAlcohol
        }
      />

      <Text style={styles.hint}>{copy.onboarding.baselineHint}</Text>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  hint: {
    ...type.bodySmall,
    color: color.inkMuted,
    textAlign: 'center',
  },
});
