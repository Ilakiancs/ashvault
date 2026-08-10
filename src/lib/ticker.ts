/**
 * Live ticker maths (3.4). PURE.
 * See docs/03-architecture.md §Live ticker.
 *
 * Purely presentational: the displayed figure drifts upward between events and
 * reconciles to the true derived value on every log and app focus. It never
 * writes anything, and it is never the source of a stored number.
 */

/** Money burned per second at a given daily rate. */
export function burnPerSecondCents(ratePerDayCents: number): number {
  return ratePerDayCents / 86_400;
}

/**
 * What to display `elapsedMs` after the last reconciliation.
 *
 * Rounded to whole cents so the figure steps rather than jitters, and floored
 * at the base so a clock adjustment can never make the burn appear to fall.
 */
export function tickedBurnCents(params: {
  /** The true derived value at the last reconciliation. */
  baseCents: number;
  ratePerDayCents: number;
  elapsedMs: number;
}): number {
  const { baseCents, ratePerDayCents, elapsedMs } = params;
  if (elapsedMs <= 0 || ratePerDayCents <= 0) return baseCents;

  const drift = burnPerSecondCents(ratePerDayCents) * (elapsedMs / 1000);
  return baseCents + Math.max(0, Math.round(drift));
}
