import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { Stepper } from '@/components/Stepper';
import { copy } from '@/copy/en';
import type { Profile } from '@/db/schema';
import { goBackOr } from '@/lib/navigation';
import { centsToRupees, rupeesToCents } from '@/lib/money';
import { getProfile, updateProfile } from '@/repo/profiles';
import { color, radius, space, touch, type } from '@/theme/tokens';

/**
 * Edit a habit's price and baseline (feature 1.3).
 *
 * The habit's start date is deliberately not editable here — it is the anchor
 * the lifetime estimate is measured from, and changing it silently would move
 * the hero number for reasons the user cannot see.
 */
export default function EditProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [rupees, setRupees] = useState('');
  const [baseline, setBaseline] = useState(1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getProfile(id).then((row) => {
      if (!active || !row) return;
      setProfile(row);
      setRupees(String(centsToRupees(row.unitPriceCents)));
      setBaseline(row.baselinePerDay);
    });
    return () => {
      active = false;
    };
  }, [id]);

  const priceCents = rupeesToCents(Number(rupees));
  const priceValid = rupees.trim() !== '' && Number.isFinite(priceCents) && priceCents > 0;

  const onSave = async () => {
    if (!priceValid || saving || !profile) return;
    setSaving(true);
    // Only price and baseline change. Existing log rows keep their own captured
    // price, so history is untouched by this edit.
    await updateProfile(profile.id, {
      unitPriceCents: priceCents,
      baselinePerDay: baseline,
    });
    goBackOr('/');
  };

  if (!profile) {
    return <SafeAreaView style={styles.screen} edges={['top']} />;
  }

  const isCigarette = profile.substance === 'cigarette';

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => goBackOr('/')}
          accessibilityRole="button"
          accessibilityLabel={copy.common.cancel}
          style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
        >
          <Text style={styles.backLabel}>{copy.common.cancel}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{profile.productLabel}</Text>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>{copy.settings.priceLabel}</Text>
          <TextInput
            value={rupees}
            onChangeText={setRupees}
            keyboardType="number-pad"
            style={styles.input}
            accessibilityLabel={copy.settings.priceLabel}
          />
          <Text style={styles.note}>{copy.settings.priceChangeNote}</Text>
          {!priceValid ? (
            <Text style={styles.invalid}>{copy.onboarding.customPriceInvalid}</Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>{copy.settings.baselineLabel}</Text>
          <Stepper
            value={baseline}
            onChange={setBaseline}
            min={1}
            max={60}
            accessibilityLabel={copy.settings.baselineLabel}
            unitLabel={
              isCigarette
                ? copy.onboarding.baselineUnitCigarette
                : copy.onboarding.baselineUnitAlcohol
            }
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label={copy.common.save}
          onPress={onSave}
          disabled={!priceValid || saving}
          disabledReason={!priceValid ? copy.onboarding.customPriceInvalid : undefined}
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
    gap: space.s6,
  },
  title: {
    ...type.title,
    color: color.ink,
  },
  field: {
    gap: space.s2,
  },
  fieldLabel: {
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
  note: {
    ...type.bodySmall,
    color: color.inkMuted,
  },
  invalid: {
    ...type.bodySmall,
    color: color.emberText,
  },
  footer: {
    paddingHorizontal: space.s5,
    paddingBottom: space.s4,
  },
});
