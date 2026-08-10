import { subDays } from 'date-fns';

import type { LossTranslation } from '@/config/translations';
import type { Profile } from '@/db/schema';
import { burnLifetimeCents, burnRatePerDayCents } from '@/lib/burn';
import { loadTranslationCatalog } from './translations';
import { listProfiles } from './profiles';
import { firstLogTs, sumBurnCents, sumBurnCentsBetween, sumUnitsBetween } from './logs';

/**
 * Assembles everything the burn screen shows, in one place.
 *
 * The component renders this and nothing else — no derived value is ever
 * computed inside a component (docs/03-architecture.md §State flow). The pure
 * math lives in src/lib; this layer only fetches and wires it together.
 */

/** Window used for the "burning Rs X / day" rate line. */
const RATE_WINDOW_DAYS = 7;

export type ProfileBurn = {
  profile: Profile;
  lifetimeCents: number;
  thisMonthCents: number;
  ratePerDayCents: number;
  /** Year the habit began, for the hero label. */
  startYear: string;
};

export type BurnView = ProfileBurn & {
  /** Every profile, for the switcher. Ordered by creation (ULID order). */
  profiles: Profile[];
  /** The loss-translation catalog with the user's edits applied. */
  translationCatalog: LossTranslation[];
  /**
   * Lifetime burn across all profiles. Only meaningful — and only shown —
   * when more than one profile exists (docs/03-architecture.md §Multi-profile).
   */
  combinedLifetimeCents: number;
};

/** Burn figures for a single profile. */
async function loadProfileBurn(profile: Profile): Promise<ProfileBurn> {
  const now = new Date();

  // The pre-app estimate runs until tracking began: the first log, or failing
  // that, when the profile was created.
  const firstTs = await firstLogTs(profile.id);
  const trackingStart = firstTs ? new Date(firstTs) : new Date(profile.createdAt);

  const loggedBurnCents = await sumBurnCents(profile.id);

  const lifetimeCents = burnLifetimeCents({
    startDate: profile.startDate,
    baselinePerDay: profile.baselinePerDay,
    unitPriceCents: profile.unitPriceCents,
    trackingStart,
    loggedBurnCents,
  });

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonthCents = await sumBurnCentsBetween(
    profile.id,
    monthStart.toISOString(),
    now.toISOString(),
  );

  const windowStart = subDays(now, RATE_WINDOW_DAYS);
  const recentUnits = await sumUnitsBetween(
    profile.id,
    windowStart.toISOString(),
    now.toISOString(),
  );

  const ratePerDayCents = burnRatePerDayCents({
    recentUnits,
    windowDays: RATE_WINDOW_DAYS,
    unitPriceCents: profile.unitPriceCents,
    baselinePerDay: profile.baselinePerDay,
    hasLogs: firstTs !== undefined,
  });

  return {
    profile,
    lifetimeCents,
    thisMonthCents,
    ratePerDayCents,
    startYear: profile.startDate.slice(0, 4),
  };
}

/**
 * Load the burn screen for `profileId`, or the first profile when none is
 * given. Returns null when there is no profile at all — the onboarding gate
 * handles that case.
 */
export async function loadBurnView(profileId?: string): Promise<BurnView | null> {
  const profiles = await listProfiles();
  if (profiles.length === 0) return null;

  // Fall back to the first profile if the requested one has been deleted.
  const active = profiles.find((row) => row.id === profileId) ?? profiles[0];
  if (!active) return null;

  const activeBurn = await loadProfileBurn(active);

  // The combined total only matters with 2+ profiles; skip the extra queries
  // entirely in the common single-profile case.
  let combinedLifetimeCents = activeBurn.lifetimeCents;
  if (profiles.length > 1) {
    const others = await Promise.all(
      profiles
        .filter((row) => row.id !== active.id)
        .map((row) => loadProfileBurn(row)),
    );
    combinedLifetimeCents = others.reduce(
      (total, entry) => total + entry.lifetimeCents,
      activeBurn.lifetimeCents,
    );
  }

  return {
    ...activeBurn,
    profiles,
    combinedLifetimeCents,
    translationCatalog: await loadTranslationCatalog(),
  };
}
