import { differenceInCalendarDays, parseISO } from 'date-fns';

/**
 * Burn math. PURE — no React, no DB imports.
 * See docs/03-architecture.md §Derived values.
 *
 * The burn total is NEVER stored. It is always computed from profile + logs +
 * elapsed time, so it cannot drift out of sync with the underlying ledger.
 *
 * All money is integer cents.
 */

export type BurnInputs = {
  /** ISO date (YYYY-MM-DD) — when the habit began. */
  startDate: string;
  /** Units per day before the app existed. */
  baselinePerDay: number;
  /** Current unit price, used only for the pre-app estimate. */
  unitPriceCents: number;
  /**
   * Boundary between estimate and actuals: the first logged event, or the
   * profile's creation time if nothing has been logged yet. Everything before
   * this is estimated from the baseline; everything after comes from the ledger.
   */
  trackingStart: Date;
  /** Σ (units × unit_price_cents) over all log rows. Already includes undo rows. */
  loggedBurnCents: number;
};

/**
 * Money burned before the user installed the app, estimated from their stated
 * baseline. This is an estimate by nature — the user told us "about 10 a day".
 */
export function preAppBurnCents(inputs: BurnInputs): number {
  const days = preAppDays(inputs.startDate, inputs.trackingStart);
  return Math.round(days * inputs.baselinePerDay * inputs.unitPriceCents);
}

/** Whole days between the habit's start and when tracking began. Never negative. */
export function preAppDays(startDate: string, trackingStart: Date): number {
  const days = differenceInCalendarDays(trackingStart, parseISO(startDate));
  return Math.max(0, days);
}

/**
 * Lifetime burn = estimated pre-app spend + everything actually logged.
 *
 * This is the hero number on the burn screen.
 */
export function burnLifetimeCents(inputs: BurnInputs): number {
  return preAppBurnCents(inputs) + Math.round(inputs.loggedBurnCents);
}

/**
 * Average money burned per day, used for the rate line ("burning Rs X / day").
 *
 * Prefers recent logged behaviour over the stated baseline: if there are logs in
 * the window, they describe what the user actually does now. Falls back to the
 * baseline when there is nothing logged yet.
 */
export function burnRatePerDayCents(params: {
  /** Net units logged in the recent window (undo rows already cancelled out). */
  recentUnits: number;
  /** Length of that window in days. */
  windowDays: number;
  unitPriceCents: number;
  baselinePerDay: number;
  /** True when the window contains no log rows at all. */
  hasLogs: boolean;
}): number {
  const { recentUnits, windowDays, unitPriceCents, baselinePerDay, hasLogs } = params;

  if (!hasLogs || windowDays <= 0) {
    return Math.round(baselinePerDay * unitPriceCents);
  }

  const unitsPerDay = recentUnits / windowDays;
  // A window of pure undo rows can go negative; a negative burn rate is meaningless.
  return Math.round(Math.max(0, unitsPerDay) * unitPriceCents);
}

/**
 * Money burned across a set of logged units at a given price.
 * Kept separate so callers never hand-multiply units by price.
 */
export function burnForUnits(units: number, unitPriceCents: number): number {
  return Math.round(units * unitPriceCents);
}
