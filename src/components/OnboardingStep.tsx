import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { copy } from '@/copy/en';
import { color, radius, space, touch, type } from '@/theme/tokens';

export const ONBOARDING_STEPS = 4;

type OnboardingStepProps = {
  /** 1-based index, for the progress dots. */
  step: number;
  title: string;
  /** Optional context line, e.g. "Habit 2 of 2" in the both-substance path. */
  subtitle?: string;
  children: ReactNode;
  onNext: () => void;
  onBack?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  /** Why the next action is unavailable — never disable silently. */
  disabledReason?: string;
};

/**
 * Shared scaffold for the onboarding steps: progress dots, one question, and a
 * single forward action in the thumb zone.
 */
export function OnboardingStep({
  step,
  title,
  subtitle,
  children,
  onNext,
  onBack,
  nextLabel,
  nextDisabled = false,
  disabledReason,
}: OnboardingStepProps) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.dots} accessibilityLabel={`Step ${step} of ${ONBOARDING_STEPS}`}>
          {Array.from({ length: ONBOARDING_STEPS }, (_, index) => (
            <View key={index} style={[styles.dot, index < step && styles.dotFilled]} />
          ))}
        </View>

        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={copy.onboarding.back}
            style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
          >
            <Text style={styles.backLabel}>{copy.onboarding.back}</Text>
          </Pressable>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.titleBlock}>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          <Text style={styles.title}>{title}</Text>
        </View>
        {children}
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label={nextLabel ?? copy.onboarding.next}
          onPress={onNext}
          disabled={nextDisabled}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.s5,
    paddingTop: space.s4,
  },
  dots: {
    flexDirection: 'row',
    gap: space.s2,
  },
  dot: {
    width: 24,
    height: 4,
    borderRadius: radius.bar,
    backgroundColor: color.track,
  },
  dotFilled: {
    backgroundColor: color.ink,
  },
  back: {
    minHeight: touch.minTarget,
    justifyContent: 'center',
    paddingHorizontal: space.s2,
  },
  backPressed: {
    opacity: 0.6,
  },
  backPlaceholder: {
    minHeight: touch.minTarget,
  },
  backLabel: {
    ...type.body,
    color: color.inkMuted,
  },
  body: {
    flex: 1,
    paddingHorizontal: space.s5,
    paddingTop: space.s6,
    gap: space.s6,
  },
  titleBlock: {
    gap: space.s1,
  },
  subtitle: {
    ...type.label,
    color: color.inkMuted,
  },
  title: {
    ...type.title,
    color: color.ink,
  },
  footer: {
    paddingHorizontal: space.s5,
    paddingBottom: space.s4,
  },
});
