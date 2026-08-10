import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { Stepper } from '@/components/Stepper';
import { copy } from '@/copy/en';
import { formatLKR } from '@/lib/money';
import { color, radius, space, type } from '@/theme/tokens';

type MultiLogSheetProps = {
  visible: boolean;
  unitPriceCents: number;
  onCancel: () => void;
  onConfirm: (units: number) => void;
};

const MAX_AT_ONCE = 20;

/**
 * Long-press sheet for logging several units at once (docs/02-mvp-scope.md F3).
 *
 * The running total updates as the count changes, so the cost of the entry is
 * visible before it is committed rather than only afterwards.
 */
export function MultiLogSheet({
  visible,
  unitPriceCents,
  onCancel,
  onConfirm,
}: MultiLogSheetProps) {
  const [count, setCount] = useState(2);

  const handleConfirm = () => {
    onConfirm(count);
    setCount(2);
  };

  const handleCancel = () => {
    onCancel();
    setCount(2);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      {/* Tapping the scrim dismisses — the sheet is not a commitment. */}
      <Pressable style={styles.scrim} onPress={handleCancel} accessibilityRole="button" />

      <View style={styles.sheet}>
        <Text style={styles.title}>{copy.log.multiTitle}</Text>

        <Stepper
          value={count}
          onChange={setCount}
          min={1}
          max={MAX_AT_ONCE}
          accessibilityLabel={copy.log.multiTitle}
        />

        <PrimaryButton
          label={copy.log.multiple(count, formatLKR(count * unitPriceCents))}
          onPress={handleConfirm}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: color.scrim,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: color.canvas,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    padding: space.s5,
    paddingBottom: space.s7,
    gap: space.s5,
  },
  title: {
    ...type.heading,
    color: color.ink,
  },
});
