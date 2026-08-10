import { describe, expect, it } from 'vitest';

import {
  displayRecoveredCents,
  expectedBurnCents,
  isOnBaseline,
  recoveredCents,
  type RecoveredInputs,
} from './recovered';

/**
 * Fixture: plan started 2026-01-01, old baseline 10 a day at Rs 100.
 * Ten days in (2026-01-11), the counterfactual is 10 x 10 x Rs 100 = Rs 10,000.
 */
const base: RecoveredInputs = {
  planStartDate: '2026-01-01',
  baselinePerDay: 10,
  unitPriceCents: 10_000,
  actualBurnCents: 0,
  today: '2026-01-11',
};

describe('expectedBurnCents', () => {
  it('is the old baseline carried forward, to the cent', () => {
    // 10 days x 10/day x 10_000 cents = 1_000_000 cents = Rs 10,000
    expect(expectedBurnCents(base)).toBe(1_000_000);
  });

  it('is zero on the day the plan starts', () => {
    expect(expectedBurnCents({ ...base, today: '2026-01-01' })).toBe(0);
  });

  it('never goes negative if the clock is behind the plan start', () => {
    expect(expectedBurnCents({ ...base, today: '2025-12-20' })).toBe(0);
  });

  it('handles a fractional baseline without drift', () => {
    // 10 days x 0.5/day x 380_000 = 1_900_000
    expect(
      expectedBurnCents({
        ...base,
        baselinePerDay: 0.5,
        unitPriceCents: 380_000,
      }),
    ).toBe(1_900_000);
  });
});

describe('recoveredCents', () => {
  it('is the full counterfactual when nothing was burned', () => {
    expect(recoveredCents(base)).toBe(1_000_000);
  });

  it('is the difference when some was burned', () => {
    // Burned Rs 4,000 of an expected Rs 10,000 -> recovered Rs 6,000.
    expect(recoveredCents({ ...base, actualBurnCents: 400_000 })).toBe(600_000);
  });

  it('is zero when actual exactly matches the old baseline', () => {
    expect(recoveredCents({ ...base, actualBurnCents: 1_000_000 })).toBe(0);
  });

  it('goes negative internally when burning above the old baseline', () => {
    // This is allowed in the model; the UI must not show it.
    expect(recoveredCents({ ...base, actualBurnCents: 1_500_000 })).toBe(-500_000);
  });
});

describe('displayRecoveredCents', () => {
  it('matches the true figure when positive', () => {
    expect(displayRecoveredCents({ ...base, actualBurnCents: 400_000 })).toBe(600_000);
  });

  it('never displays a negative amount', () => {
    expect(displayRecoveredCents({ ...base, actualBurnCents: 1_500_000 })).toBe(0);
  });

  it('is zero, not negative, at exactly baseline', () => {
    expect(displayRecoveredCents({ ...base, actualBurnCents: 1_000_000 })).toBe(0);
  });
});

describe('isOnBaseline', () => {
  it('is false while the user is genuinely ahead', () => {
    expect(isOnBaseline({ ...base, actualBurnCents: 400_000 })).toBe(false);
  });

  it('is true at exactly baseline', () => {
    expect(isOnBaseline({ ...base, actualBurnCents: 1_000_000 })).toBe(true);
  });

  it('is true when above baseline', () => {
    expect(isOnBaseline({ ...base, actualBurnCents: 1_500_000 })).toBe(true);
  });

  it('is true on day zero, when there is nothing to report yet', () => {
    expect(isOnBaseline({ ...base, today: '2026-01-01' })).toBe(true);
  });
});
