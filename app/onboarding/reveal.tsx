import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FadeIn } from '@/components/FadeIn';
import { GhostButton } from '@/components/GhostButton';
import { HeroNumber } from '@/components/HeroNumber';
import { PrimaryButton } from '@/components/PrimaryButton';
import { CHIP_TINTS, StatChip } from '@/components/StatChip';
import { useCountUp } from '@/components/useCountUp';
import { useReducedMotion } from '@/components/useReducedMotion';
import { useRevealHaptics } from '@/components/useRevealHaptics';
import { copy } from '@/copy/en';
import {
  buttonsAt,
  chipsStartAt,
  countUpEndsAt,
  revealTiming,
  stillBurningAt,
} from '@/lib/motion';
import { formatLKR, formatNumber } from '@/lib/money';
import { loadRevealView, type RevealView } from '@/repo/revealView';
import { useOnboardingStore } from '@/stores/useOnboardingStore';
import { color, font, space, type } from '@/theme/tokens';

/**
 * The reveal (S0 step 4) — the payoff the entire flow exists to deliver.
 *
 * Phase 1 renders the finished state; the count-up choreography lands in the
 * motion pass. The fork at the bottom never forces a plan: "just track for now"
 * is a first-class choice, not a decline.
 */
export default function RevealScreen() {
  const [view, setView] = useState<RevealView | null>(null);
  const reset = useOnboardingStore((state) => state.reset);
  const createdIds = useOnboardingStore((state) => state.createdProfileIds);
  const reduced = useReducedMotion();

  useEffect(() => {
    let active = true;
    loadRevealView().then((next) => {
      if (active) setView(next);
    });
    return () => {
      active = false;
    };
  }, []);

  // The count-up only starts once the numbers have loaded, so the sequence
  // never runs against a placeholder zero.
  const counted = useCountUp(view?.lifetimeCents ?? 0, {
    delayMs: revealTiming.hold + revealTiming.labelFade,
    enabled: !reduced && view !== null,
  });

  // Light haptic ticks over the final stretch, stopping when the number lands.
  useRevealHaptics({ enabled: !reduced && view !== null });

  const chipCount = view?.translations.length ?? 0;

  /** Clear the draft on the way out — the profiles now hold the real answers. */
  const leave = (destination: 'plan' | 'home') => {
    const profileId = createdIds[0];
    reset();
    if (destination === 'plan' && profileId) {
      router.replace({ pathname: '/plan/create', params: { profileId } });
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {view ? (
          <>
            {/* The label arrives first, after a brief hold. */}
            <FadeIn delayMs={revealTiming.hold} durationMs={revealTiming.labelFade}>
              <HeroNumber
                label={
                  view.startYear
                    ? copy.reveal.label(view.startYear)
                    : copy.reveal.labelUnknown
                }
                value={formatLKR(counted)}
                accessibilityLabel={copy.burn.heroAccessibility(
                  formatLKR(view.lifetimeCents),
                  view.startYear ?? '',
                )}
              />
            </FadeIn>

            {/* Only present when tracking more than one habit. */}
            {view.breakdown.length > 0 ? (
              <FadeIn delayMs={countUpEndsAt()} style={styles.breakdown}>
                {view.breakdown.map((entry) => (
                  <Text key={entry.label} style={styles.breakdownRow}>
                    {copy.reveal.breakdownRow(
                      entry.label,
                      formatLKR(entry.lifetimeCents),
                    )}
                  </Text>
                ))}
              </FadeIn>
            ) : null}

            {view.translations.length > 0 ? (
              <View style={styles.chipRow}>
                {view.translations.map(({ translation, quantity }, index) => (
                  <FadeIn
                    key={translation.id}
                    delayMs={chipsStartAt() + index * revealTiming.chipStagger}
                    durationMs={revealTiming.chipFade}
                    style={styles.chipWrap}
                  >
                    <StatChip
                      value={formatNumber(quantity, 1)}
                      label={translation.label}
                      tint={CHIP_TINTS[index % CHIP_TINTS.length]}
                    />
                  </FadeIn>
                ))}
              </View>
            ) : null}

            <FadeIn delayMs={stillBurningAt(chipCount)}>
              <Text style={styles.stillBurning}>
                {copy.reveal.stillBurning(formatLKR(view.ratePerDayCents))}
              </Text>
            </FadeIn>
          </>
        ) : null}
      </ScrollView>

      {/* Buttons appear last, so the number has the screen to itself first. */}
      <FadeIn delayMs={buttonsAt(chipCount)} style={styles.footer}>
        <PrimaryButton
          label={copy.reveal.primaryAction}
          onPress={() => leave('plan')}
          disabled={!view}
        />
        <GhostButton label={copy.reveal.ghostAction} onPress={() => leave('home')} />
      </FadeIn>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.canvas,
  },
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: space.s5,
    paddingVertical: space.s6,
    gap: space.s6,
  },
  breakdown: {
    gap: space.s2,
    marginTop: -space.s3,
  },
  breakdownRow: {
    ...type.bodySmall,
    ...font.tabularNums,
    color: color.inkMuted,
  },
  chipRow: {
    flexDirection: 'row',
    gap: space.s3,
  },
  /** Each chip fades in individually, so the wrapper carries the flex. */
  chipWrap: {
    flex: 1,
  },
  stillBurning: {
    ...type.body,
    color: color.emberText,
    fontWeight: font.weight.medium,
  },
  footer: {
    paddingHorizontal: space.s5,
    paddingBottom: space.s4,
    gap: space.s3,
  },
});
