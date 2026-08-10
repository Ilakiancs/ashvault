import { LOSS_TRANSLATIONS } from '@/config/translations';
import { burnLifetimeCents, burnRatePerDayCents } from '@/lib/burn';
import { selectTranslations, type SelectedTranslation } from '@/lib/translations';
import { listProfiles } from './profiles';

/**
 * The numbers behind the reveal (S0 step 4).
 *
 * Computed from the profiles just created, so it works before any log exists.
 * With more than one habit the combined total leads and each habit is broken
 * out beneath it, per the spec.
 */

export type RevealBreakdown = {
  label: string;
  lifetimeCents: number;
};

export type RevealView = {
  /** Combined across every habit — the number that counts up. */
  lifetimeCents: number;
  /** Combined burn per day, for the "still burning" line. */
  ratePerDayCents: number;
  /** Earliest start year across habits, for the label. */
  startYear: string | null;
  translations: SelectedTranslation[];
  /** Populated only when there is more than one habit. */
  breakdown: RevealBreakdown[];
};

export async function loadRevealView(): Promise<RevealView | null> {
  const profiles = await listProfiles();
  if (profiles.length === 0) return null;

  const now = new Date();
  let lifetimeCents = 0;
  let ratePerDayCents = 0;
  let earliestYear: string | null = null;
  const breakdown: RevealBreakdown[] = [];

  for (const profile of profiles) {
    // Nothing has been logged yet at reveal time, so the whole figure is the
    // pre-app estimate — tracking begins the moment the profile is created.
    const burn = burnLifetimeCents({
      startDate: profile.startDate,
      baselinePerDay: profile.baselinePerDay,
      unitPriceCents: profile.unitPriceCents,
      trackingStart: now,
      loggedBurnCents: 0,
    });

    lifetimeCents += burn;
    ratePerDayCents += burnRatePerDayCents({
      recentUnits: 0,
      windowDays: 7,
      unitPriceCents: profile.unitPriceCents,
      baselinePerDay: profile.baselinePerDay,
      hasLogs: false,
    });

    const year = profile.startDate.slice(0, 4);
    if (earliestYear === null || year < earliestYear) earliestYear = year;

    breakdown.push({ label: profile.productLabel, lifetimeCents: burn });
  }

  return {
    lifetimeCents,
    ratePerDayCents,
    startYear: earliestYear,
    translations: selectTranslations(lifetimeCents, LOSS_TRANSLATIONS),
    // A one-habit breakdown would just repeat the hero number.
    breakdown: profiles.length > 1 ? breakdown : [],
  };
}
