import { describe, expect, it } from 'vitest';

import { burnPerSecondCents, tickedBurnCents } from './ticker';

describe('burnPerSecondCents', () => {
  it('divides the daily rate across a day', () => {
    // Rs 864/day = 86_400 cents/day = exactly 1 cent per second.
    expect(burnPerSecondCents(86_400)).toBe(1);
  });

  it('is zero at a zero rate', () => {
    expect(burnPerSecondCents(0)).toBe(0);
  });
});

describe('tickedBurnCents', () => {
  const base = 1_000_000;

  it('returns the base before any time has passed', () => {
    expect(tickedBurnCents({ baseCents: base, ratePerDayCents: 86_400, elapsedMs: 0 })).toBe(
      base,
    );
  });

  it('adds one cent per second at 86,400 cents a day', () => {
    expect(
      tickedBurnCents({ baseCents: base, ratePerDayCents: 86_400, elapsedMs: 10_000 }),
    ).toBe(base + 10);
  });

  it('does not move when the rate is zero', () => {
    // A user with no logged history and no baseline has nothing ticking.
    expect(
      tickedBurnCents({ baseCents: base, ratePerDayCents: 0, elapsedMs: 60_000 }),
    ).toBe(base);
  });

  it('never falls below the base if the clock jumps backwards', () => {
    expect(
      tickedBurnCents({ baseCents: base, ratePerDayCents: 86_400, elapsedMs: -5_000 }),
    ).toBe(base);
  });

  it('steps in whole cents rather than drifting fractionally', () => {
    const value = tickedBurnCents({
      baseCents: base,
      ratePerDayCents: 100_000,
      elapsedMs: 1_500,
    });
    expect(Number.isInteger(value)).toBe(true);
  });

  it('accumulates over a realistic session', () => {
    // Rs 1,200/day for 5 minutes = 120_000 x 300/86_400 ~= 417 cents.
    const value = tickedBurnCents({
      baseCents: base,
      ratePerDayCents: 120_000,
      elapsedMs: 300_000,
    });
    expect(value - base).toBe(417);
  });
});
