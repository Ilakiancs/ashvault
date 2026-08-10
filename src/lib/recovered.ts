import { differenceInCalendarDays, parseISO } from 'date-fns';

/**
 * Recovered money. PURE — no React, no DB.
 * See docs/03-architecture.md §Recovered and docs/02-mvp-scope.md F5.
 *
 * The framing is deliberate: money not spent since the plan began is shown as
 * something the user is EARNING BACK, not as a smaller loss. That is the whole
 * point of the plan — the burn number goes up forever, but this one grows in
 * the user's favour.
 */

export type RecoveredInputs = {
  /** ISO date the plan started. */
  planStartDate: string;
  /** Units per day the user was doing before the plan. */
  baselinePerDay: number;
  /** Price per unit, in integer cents. */
  unitPriceCents: number;
  /** Actual money burned since the plan started, in cents. */
  actualBurnCents: number;
  /** Today, as an ISO date. */
  today: string;
};

/**
 * What the habit WOULD have cost since the plan started, had nothing changed.
 * This is the counterfactual the recovered figure is measured against.
 */
export function expectedBurnCents(inputs: RecoveredInputs): number {
  const days = Math.max(
    0,
    differenceInCalendarDays(parseISO(inputs.today), parseISO(inputs.planStartDate)),
  );
  return Math.round(days * inputs.baselinePerDay * inputs.unitPriceCents);
}

/**
 * Recovered = expected − actual.
 *
 * May be negative internally: a user burning MORE than their old baseline has
 * recovered nothing. Callers must not show a negative figure — see
 * `displayRecoveredCents`.
 */
export function recoveredCents(inputs: RecoveredInputs): number {
  return expectedBurnCents(inputs) - Math.round(inputs.actualBurnCents);
}

/**
 * The figure to display, floored at zero.
 *
 * Showing a negative "recovered" would turn a supportive metric into a
 * reprimand; when the user is at or above baseline the UI says "on baseline"
 * instead (docs/02-mvp-scope.md F5).
 */
export function displayRecoveredCents(inputs: RecoveredInputs): number {
  return Math.max(0, recoveredCents(inputs));
}

/** True when there is nothing positive to report yet. */
export function isOnBaseline(inputs: RecoveredInputs): boolean {
  return recoveredCents(inputs) <= 0;
}
