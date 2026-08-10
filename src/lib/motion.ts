/**
 * Motion constants. PURE — no React, no Reanimated imports.
 * See docs/04-ui-ux.md §Motion spec.
 *
 * The house style is calm and heavy: ease-out only, no springs or overshoot on
 * money. Everything is ≤400ms except the two ceremonies (the reveal and plan
 * confirmation), which are allowed to take their time.
 */

export const duration = {
  /** Taps and immediate feedback. */
  tap: 150,
  /** Screen elements entering or leaving. */
  element: 250,
  /** Anything larger; the ceiling for non-ceremony motion. */
  large: 400,
  /** Ceremony: the reveal count-up. */
  countUp: 2500,
  /** Ceremony: plan confirmation bar fill. */
  planConfirm: 600,
} as const;

/** Reveal choreography beats, in ms from the screen appearing. */
export const revealTiming = {
  /** Initial hold — tension before anything moves. */
  hold: 300,
  labelFade: 400,
  countUp: duration.countUp,
  /** Haptic ticks run over the final stretch of the count-up. */
  hapticTailMs: 800,
  hapticIntervalMs: 200,
  /** Gap after the number lands before the chips start. */
  chipsDelay: 400,
  chipFade: 300,
  chipStagger: 250,
  /** Gap after the chips before the "still burning" line. */
  stillBurningDelay: 400,
  buttonsFade: 300,
} as const;

/**
 * When the count-up should have finished, so later beats can be scheduled off
 * a single origin rather than chaining callbacks.
 */
export function countUpEndsAt(): number {
  return revealTiming.hold + revealTiming.labelFade + revealTiming.countUp;
}

/** When the translation chips begin appearing. */
export function chipsStartAt(): number {
  return countUpEndsAt() + revealTiming.chipsDelay;
}

/** When the "still burning" line appears and the ticker starts. */
export function stillBurningAt(chipCount: number): number {
  const chipsDone = chipsStartAt() + Math.max(0, chipCount - 1) * revealTiming.chipStagger;
  return chipsDone + revealTiming.stillBurningDelay;
}

/** When the fork buttons appear — last, per the spec. */
export function buttonsAt(chipCount: number): number {
  return stillBurningAt(chipCount) + revealTiming.buttonsFade;
}
