import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

import { PrimaryButton } from '@/components/PrimaryButton';
import {
  SHARE_FORMATS,
  ShareCard,
  type ShareFormat,
} from '@/components/ShareCard';
import { copy } from '@/copy/en';
import { goBackOr } from '@/lib/navigation';
import { formatLKR } from '@/lib/money';
import { selectTranslations } from '@/lib/translations';
import { loadBurnView, type BurnView } from '@/repo/burnView';
import { color, elevation, radius, space, touch, type } from '@/theme/tokens';

/** Anchors shown on the card, per F8. */
const CARD_ANCHORS = 2;

/**
 * Share preview (S5).
 *
 * The card is rendered as a real, scaled-down view rather than a separate
 * preview design, so what the user sees is exactly what gets exported.
 */
export default function ShareScreen() {
  const { profileId } = useLocalSearchParams<{ profileId?: string }>();
  const [view, setView] = useState<BurnView | null>(null);
  const [format, setFormat] = useState<ShareFormat>('story');
  const [busy, setBusy] = useState(false);
  const cardRef = useRef<View>(null);

  useEffect(() => {
    let active = true;
    loadBurnView(profileId).then((next) => {
      if (active) setView(next);
    });
    return () => {
      active = false;
    };
  }, [profileId]);

  /**
   * Fit the card to the space the preview area actually has.
   *
   * Measured with onLayout rather than from `Dimensions`, so the card respects
   * safe-area insets and the real chrome height instead of a guessed fraction
   * of the screen — a fixed 52% left a tall story card cramped on small phones
   * and a square card swimming in dead space on large ones.
   */
  const [previewBox, setPreviewBox] = useState({ width: 0, height: 0 });
  const size = SHARE_FORMATS[format];
  const scale =
    previewBox.width > 0 && previewBox.height > 0
      ? Math.min(previewBox.width / size.width, previewBox.height / size.height)
      : 0;

  const onShare = useCallback(async () => {
    if (!cardRef.current || busy) return;
    setBusy(true);
    try {
      // Capture at full export resolution regardless of the preview scale.
      const uri = await captureRef(cardRef, {
        format: 'png',
        quality: 1,
        width: size.width,
        height: size.height,
      });
      await Share.share({ url: uri });
    } catch {
      Alert.alert(copy.share.failed);
    } finally {
      setBusy(false);
    }
  }, [busy, size.height, size.width]);

  const translations = view
    ? selectTranslations(view.lifetimeCents, view.translationCatalog, CARD_ANCHORS)
    : [];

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

      <View style={styles.body}>
        <Text style={styles.title}>{copy.share.title}</Text>

        <View
          style={styles.preview}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setPreviewBox({ width, height });
          }}
        >
          {view && scale > 0 ? (
            <View ref={cardRef} collapsable={false} style={styles.cardFrame}>
              <ShareCard
                format={format}
                burn={formatLKR(view.lifetimeCents)}
                startYear={view.startYear}
                translations={translations}
                scale={scale}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.toggle}>
          {(['story', 'square'] as const).map((option) => (
            <Pressable
              key={option}
              onPress={() => setFormat(option)}
              accessibilityRole="radio"
              accessibilityState={{ selected: format === option }}
              style={({ pressed }) => [
                styles.toggleOption,
                format === option && styles.toggleSelected,
                pressed && format !== option && styles.togglePressed,
              ]}
            >
              <Text
                style={[
                  styles.toggleLabel,
                  format === option && styles.toggleLabelSelected,
                ]}
              >
                {option === 'story' ? copy.share.formatStory : copy.share.formatSquare}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label={copy.share.exportAction}
          onPress={onShare}
          disabled={!view || busy}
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
    flex: 1,
    paddingHorizontal: space.s5,
    // Extra room at the bottom so the format toggle clears the Share button.
    paddingBottom: space.s4,
    gap: space.s4,
  },
  title: {
    ...type.title,
    color: color.ink,
  },
  preview: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** Lifts the card off the canvas so its edges are visible in the preview. */
  cardFrame: {
    borderRadius: radius.card,
    overflow: 'hidden',
    ...elevation.card,
  },
  toggle: {
    flexDirection: 'row',
    gap: space.s2,
    alignSelf: 'center',
  },
  toggleOption: {
    minHeight: touch.minTarget,
    justifyContent: 'center',
    paddingHorizontal: space.s5,
    borderRadius: radius.button,
    backgroundColor: color.surface,
  },
  toggleSelected: {
    backgroundColor: color.ink,
  },
  togglePressed: {
    backgroundColor: color.surfacePressed,
  },
  toggleLabel: {
    ...type.button,
    color: color.inkMuted,
  },
  toggleLabelSelected: {
    color: color.onAccent,
  },
  footer: {
    paddingHorizontal: space.s5,
    paddingBottom: space.s4,
  },
});
