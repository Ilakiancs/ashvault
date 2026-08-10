import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { copy } from '@/copy/en';
import { color, space, type } from '@/theme/tokens';

/**
 * Intro (S0 step 2) — the only screen before the questions.
 *
 * There is no carousel: the questions ARE the intro and the payoff is the
 * user's own number. This screen exists to do two things — set the premise, and
 * state the privacy position, which for this subject matter is a conversion
 * feature rather than boilerplate.
 */
export default function IntroScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.body}>
        <Text style={styles.headline}>{copy.onboarding.introHeadline}</Text>
        <Text style={styles.subline}>{copy.onboarding.introSubline}</Text>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label={copy.onboarding.introAction}
          onPress={() => router.push('/onboarding/substance')}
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
  body: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: space.s5,
    gap: space.s4,
  },
  headline: {
    ...type.hero,
    fontSize: 36,
    lineHeight: 42,
    color: color.ink,
  },
  subline: {
    ...type.body,
    color: color.inkMuted,
  },
  footer: {
    paddingHorizontal: space.s5,
    paddingBottom: space.s4,
  },
});
