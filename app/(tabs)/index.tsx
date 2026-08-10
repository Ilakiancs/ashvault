import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { GhostButton } from '@/components/GhostButton';
import { HeroNumber } from '@/components/HeroNumber';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileSwitcher } from '@/components/ProfileSwitcher';
import { CHIP_TINTS, StatChip } from '@/components/StatChip';
import { copy } from '@/copy/en';
import { formatLKR, formatNumber } from '@/lib/money';
import { measure } from '@/lib/perf';
import { selectTranslations } from '@/lib/translations';
import { appendLog, undoLog } from '@/repo/logs';
import { loadBurnView, type BurnView } from '@/repo/burnView';
import { loadPlanView, type PlanView } from '@/repo/planView';
import { useReducedMotion } from '@/components/useReducedMotion';
import { useTicker } from '@/components/useTicker';
import { Tooltip } from '@/components/Tooltip';
import { useFirstRunStore } from '@/stores/useFirstRunStore';
import { createPlan } from '@/repo/plans';
import { refitPlan } from '@/lib/taper';
import { TaperCard } from '@/components/TaperCard';
import { RecoveredRow } from '@/components/RecoveredRow';
import type { LogEvent } from '@/db/schema';
import { MultiLogSheet } from '@/components/MultiLogSheet';
import { Snackbar } from '@/components/Snackbar';
import { color, font, space, touch, type } from '@/theme/tokens';

/** A log awaiting its undo window, with the message to show while it is open. */
type PendingLog = {
  event: LogEvent;
  message: string;
};

/**
 * Burn screen (home) — F2.
 *
 * Vertical order follows docs/04-ui-ux.md S2. The lifetime burn appears exactly
 * once, as the hero; nothing else on this screen repeats that figure.
 */
export default function BurnScreen() {
  // Onboarding hands back the id of the habit it just created, so the screen
  // opens on that one rather than whichever sorts first.
  const { profileId } = useLocalSearchParams<{ profileId?: string }>();
  const [view, setView] = useState<BurnView | null | undefined>(undefined);
  // Which habit is on screen. Null means "whichever comes first".
  const [activeId, setActiveId] = useState<string | null>(profileId ?? null);
  // The most recent log, while its undo window is open.
  const [pending, setPending] = useState<PendingLog | null>(null);
  const [multiOpen, setMultiOpen] = useState(false);
  // The active taper plan for this habit, or null when none exists.
  const [planView, setPlanView] = useState<PlanView | null>(null);
  const reduced = useReducedMotion();

  // First-run hints. Gated on hydration so they cannot flash on a cold start.
  const tooltipsHydrated = useFirstRunStore((state) => state.hydrated);
  const tooltipsSeen = useFirstRunStore((state) => state.homeTooltipsSeen);
  const dismissTooltips = useFirstRunStore((state) => state.dismissHomeTooltips);

  const refresh = useCallback(async (profileId?: string) => {
    // F2 budget: burn screen data ready in < 500ms with 10k log rows.
    const next = await measure('burn-view-load', () =>
      loadBurnView(profileId ?? undefined),
    );
    setView(next);
    if (next) {
      setActiveId(next.profile.id);
      setPlanView(
        await loadPlanView(
          next.profile.id,
          next.profile.baselinePerDay,
          next.profile.unitPriceCents,
        ),
      );
    } else {
      setPlanView(null);
    }
  }, []);

  /**
   * Refit the plan to what the user is actually doing (5.5).
   * The old plan is archived by createPlan's transaction, never deleted.
   */
  const onAdjustPlan = useCallback(async () => {
    if (!view || !planView) return;
    const refit = refitPlan({
      plan: {
        startDate: planView.plan.startDate,
        targetDate: planView.plan.targetDate,
        startRate: planView.plan.startRate,
      },
      today: format(new Date(), 'yyyy-MM-dd'),
      actualPerDay: Math.max(1, Math.round(planView.recentPerDay)),
    });

    await createPlan({
      profileId: view.profile.id,
      startDate: refit.startDate,
      targetDate: refit.targetDate,
      startRate: refit.startRate,
    });
    await refresh(view.profile.id);
  }, [view, planView, refresh]);

  // Reload on focus so a profile edited in settings is reflected here.
  useFocusEffect(
    useCallback(() => {
      void refresh(activeId ?? undefined);
      // activeId is intentionally read, not depended on: adding it would
      // re-run this on every switch and fight the switcher's own reload.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refresh]),
  );

  /**
   * Log `units` and offer an undo.
   *
   * The written row is held so undo can write its exact inverse — including the
   * price captured at the time, which may differ from the profile's current one.
   */
  const logUnits = useCallback(
    async (units: number) => {
      if (!view) return;
      // Fire the haptic on the causal event itself, not after the write —
      // feedback that lags the tap reads as lag, not as confirmation.
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // F3 budget: tap-to-DB-write < 100ms.
      const written = await measure('log-write', () =>
        appendLog({
          profileId: view.profile.id,
          units,
          unitPriceCents: view.profile.unitPriceCents,
        }),
      );

      const total = formatLKR(units * view.profile.unitPriceCents);
      setPending({
        event: written,
        message:
          units === 1 ? copy.log.loggedOne(total) : copy.log.loggedMany(units, total),
      });

      await refresh(view.profile.id);
    },
    [view, refresh],
  );

  /**
   * The live figure. Declared before any early return so the hook order is
   * stable across the loading, empty and loaded states.
   */
  const tickedCents = useTicker({
    baseCents: view?.lifetimeCents ?? 0,
    ratePerDayCents: view?.ratePerDayCents ?? 0,
    enabled: !reduced && !!view,
  });

  /** Undo never deletes: it appends the compensating negative row. */
  const onUndo = useCallback(async () => {
    if (!pending) return;
    await undoLog(pending.event);
    setPending(null);
    await refresh(view?.profile.id);
  }, [pending, refresh, view]);

  if (view === undefined) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <View style={styles.center}>
          <ActivityIndicator color={color.inkMuted} />
        </View>
      </SafeAreaView>
    );
  }

  // No profile yet — onboarding (F1) will fill this gap in the next step.
  if (view === null) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>{copy.burn.emptyTitle}</Text>
          <Text style={styles.emptyDetail}>{copy.burn.emptyDetail}</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Uses the catalog with the user's edits applied, not the shipped defaults.
  const translations = selectTranslations(view.lifetimeCents, view.translationCatalog);

  const showTooltips = tooltipsHydrated && !tooltipsSeen;
  const priceLabel = formatLKR(view.profile.unitPriceCents);
  const isCigarette = view.profile.substance === 'cigarette';

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Only rendered with 2+ habits; a one-option switcher is just noise. */}
        <ProfileSwitcher
          profiles={view.profiles}
          activeId={view.profile.id}
          onSelect={(id) => void refresh(id)}
        />

        {/* Hero block: label, number and rate read as one unit. */}
        <View style={styles.heroBlock}>
          <HeroNumber
            label={copy.burn.sinceLabel(view.startYear)}
            value={formatLKR(tickedCents)}
            accessibilityLabel={copy.burn.heroAccessibility(
              formatLKR(tickedCents),
              view.startYear,
            )}
            live={!reduced}
          />
          <Text style={styles.rate}>
            {copy.burn.ratePerDay(formatLKR(view.ratePerDayCents))}
          </Text>
          {view.profiles.length > 1 ? (
            <Text style={styles.combined}>
              {copy.burn.combinedTotal(formatLKR(view.combinedLifetimeCents))}
            </Text>
          ) : null}

          {/* First visit only, and never blocking. */}
          {showTooltips ? (
            <Tooltip
              message={copy.tooltips.liveNumber}
              onDismiss={dismissTooltips}
              pointer="top"
              delayMs={600}
            />
          ) : null}
        </View>

        {translations.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{copy.burn.translationsLabel}</Text>
            <View style={styles.chipRow}>
              {translations.map(({ translation, quantity }, index) => (
                <StatChip
                  key={translation.id}
                  value={formatNumber(quantity, 1)}
                  label={translation.label}
                  // Cycle tints so adjacent chips always differ.
                  tint={CHIP_TINTS[index % CHIP_TINTS.length]}
                />
              ))}
            </View>
          </View>
        ) : null}

        {planView ? (
          <>
            <TaperCard view={planView} onAdjust={onAdjustPlan} />
            {/* Recovered is hidden until a plan exists — there is nothing to
                measure against before then. */}
            <RecoveredRow
              recoveredCents={planView.recoveredCents}
              onBaseline={planView.onBaseline}
            />
          </>
        ) : (
          /* No plan yet: a quiet invitation, not a demand. */
          <Card style={styles.planCard}>
            <Text style={styles.cardHeading}>{copy.taper.emptyTitle}</Text>
            <Text style={styles.cardDetail}>{copy.taper.emptyDetail}</Text>
            <GhostButton
              label={copy.taper.empty}
              onPress={() =>
                router.push({
                  pathname: '/plan/create',
                  params: { profileId: view.profile.id },
                })
              }
            />
          </Card>
        )}

        {/* The share card is the growth engine, so the invitation sits in the
            main flow rather than buried in settings (docs/01-product-brief). */}
        <GhostButton
          label={copy.share.action}
          onPress={() =>
            router.push({
              pathname: '/share',
              params: { profileId: view.profile.id },
            })
          }
        />

        {/* This month is a different figure from the lifetime hero, so it does
            not violate the "never render the same metric twice" rule. */}
        <Card style={styles.footerStat}>
          <Text style={styles.footerLabel}>{copy.burn.thisMonthLabel}</Text>
          <Text style={styles.footerValue}>{formatLKR(view.thisMonthCents)}</Text>
        </Card>
      </ScrollView>

      {/* Primary action sits in the thumb zone, above the tab bar. */}
      <View style={styles.actionBar}>
        {showTooltips ? (
          <Tooltip
            message={copy.tooltips.logButton}
            onDismiss={dismissTooltips}
            pointer="bottom"
            delayMs={900}
          />
        ) : null}

        {pending ? (
          <Snackbar
            message={pending.message}
            actionLabel={copy.log.undo}
            onAction={onUndo}
            onDismiss={() => setPending(null)}
          />
        ) : null}

        <PrimaryButton
          label={
            isCigarette ? copy.log.button(priceLabel) : copy.log.buttonDrink(priceLabel)
          }
          onPress={() => void logUnits(1)}
          onLongPress={() => setMultiOpen(true)}
        />
      </View>

      <MultiLogSheet
        visible={multiOpen}
        unitPriceCents={view.profile.unitPriceCents}
        onCancel={() => setMultiOpen(false)}
        onConfirm={(units) => {
          setMultiOpen(false);
          void logUnits(units);
        }}
      />
    </SafeAreaView>
  );
}

/** Button height (44 + 12) plus the bar's own vertical padding. */
const ACTION_BAR_HEIGHT = touch.minTarget + 12 + space.s3 + space.s4;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.canvas,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s2,
    paddingHorizontal: space.s5,
  },
  content: {
    paddingHorizontal: space.s5,
    paddingTop: space.s6,
    // The action bar floats over the scroll view, so the last card needs room
    // to clear it — otherwise it sits permanently half-hidden behind the CTA.
    paddingBottom: ACTION_BAR_HEIGHT + space.s5,
    gap: space.s6,
  },
  /** Label + number + rate belong together, so they sit tighter than the gap
   *  between major sections. */
  heroBlock: {
    gap: space.s2,
  },
  rate: {
    ...type.body,
    color: color.emberText,
    fontWeight: font.weight.medium,
  },
  /** Combined total across habits — secondary to the active habit's hero. */
  combined: {
    ...type.bodySmall,
    ...font.tabularNums,
    color: color.inkMuted,
  },
  section: {
    gap: space.s3,
  },
  sectionLabel: {
    ...type.label,
    color: color.inkMuted,
  },
  chipRow: {
    flexDirection: 'row',
    gap: space.s3,
  },
  planCard: {
    gap: space.s3,
  },
  cardHeading: {
    ...type.heading,
    color: color.ink,
  },
  cardDetail: {
    ...type.bodySmall,
    color: color.inkMuted,
  },
  /** Quiet closing stat. Card supplies the padding; this only sets the row. */
  footerStat: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLabel: {
    ...type.bodySmall,
    color: color.inkMuted,
  },
  footerValue: {
    ...type.money,
    ...font.tabularNums,
    color: color.ink,
  },
  emptyTitle: {
    ...type.title,
    color: color.ink,
    textAlign: 'center',
  },
  emptyDetail: {
    ...type.body,
    color: color.inkMuted,
    textAlign: 'center',
  },
  actionBar: {
    paddingHorizontal: space.s5,
    paddingTop: space.s3,
    paddingBottom: space.s4,
    gap: space.s3,
  },
});
