import { describe, expect, it } from 'vitest';

import {
  burnForUnits,
  burnLifetimeCents,
  burnRatePerDayCents,
  preAppBurnCents,
  preAppDays,
  type BurnInputs,
} from './burn';

/**
 * Fixture: started smoking 2019-01-01, installed the app 2024-01-01.
 * 10 Gold Leaf a day at Rs 100 (10_000 cents).
 * 2019-01-01 -> 2024-01-01 is 1826 days (2020 was a leap year).
 */
const base: BurnInputs = {
  startDate: '2019-01-01',
  baselinePerDay: 10,
  unitPriceCents: 10_000,
  trackingStart: new Date('2024-01-01T00:00:00Z'),
  loggedBurnCents: 0,
};

describe('preAppDays', () => {
  it('counts calendar days including the leap day', () => {
    expect(preAppDays('2019-01-01', new Date('2024-01-01T00:00:00Z'))).toBe(1826);
  });

  it('is zero on the day tracking starts', () => {
    expect(preAppDays('2024-01-01', new Date('2024-01-01T00:00:00Z'))).toBe(0);
  });

  it('never goes negative when the start date is in the future', () => {
    expect(preAppDays('2025-01-01', new Date('2024-01-01T00:00:00Z'))).toBe(0);
  });
});

describe('preAppBurnCents', () => {
  it('estimates pre-app spend to the cent', () => {
    // 1826 days x 10/day x 10_000 cents = 182_600_000 cents = Rs 1,826,000
    expect(preAppBurnCents(base)).toBe(182_600_000);
  });

  it('is zero when the habit started the day tracking began', () => {
    expect(preAppBurnCents({ ...base, startDate: '2024-01-01' })).toBe(0);
  });

  it('handles fractional baselines without floating-point drift', () => {
    // 1826 x 0.5 x 10_000 = 9_130_000
    expect(preAppBurnCents({ ...base, baselinePerDay: 0.5 })).toBe(9_130_000);
  });
});

describe('burnLifetimeCents', () => {
  it('is pre-app estimate plus logged actuals', () => {
    // 182_600_000 + 500 logs x Rs 100
    const logged = burnForUnits(500, 10_000);
    expect(burnLifetimeCents({ ...base, loggedBurnCents: logged })).toBe(182_600_000 + 5_000_000);
  });

  it('equals the logged total when there is no pre-app period', () => {
    expect(
      burnLifetimeCents({ ...base, startDate: '2024-01-01', loggedBurnCents: 5_000_000 }),
    ).toBe(5_000_000);
  });

  it('reflects undo rows, which arrive as negative logged burn', () => {
    // One log then its undo nets to zero — lifetime falls back to the estimate.
    const logged = burnForUnits(1, 10_000) + burnForUnits(-1, 10_000);
    expect(logged).toBe(0);
    expect(burnLifetimeCents({ ...base, loggedBurnCents: logged })).toBe(182_600_000);
  });
});

describe('burnRatePerDayCents', () => {
  const common = { unitPriceCents: 10_000, baselinePerDay: 10 };

  it('falls back to the stated baseline before anything is logged', () => {
    expect(
      burnRatePerDayCents({ ...common, recentUnits: 0, windowDays: 7, hasLogs: false }),
    ).toBe(100_000); // 10 x Rs 100 = Rs 1,000/day
  });

  it('prefers actual recent behaviour once logs exist', () => {
    // 49 units over 7 days = 7/day -> Rs 700/day
    expect(
      burnRatePerDayCents({ ...common, recentUnits: 49, windowDays: 7, hasLogs: true }),
    ).toBe(70_000);
  });

  it('never reports a negative rate when undo rows dominate the window', () => {
    expect(
      burnRatePerDayCents({ ...common, recentUnits: -5, windowDays: 7, hasLogs: true }),
    ).toBe(0);
  });

  it('falls back to baseline rather than dividing by a zero-length window', () => {
    expect(
      burnRatePerDayCents({ ...common, recentUnits: 10, windowDays: 0, hasLogs: true }),
    ).toBe(100_000);
  });
});

describe('burnForUnits', () => {
  it('multiplies units by price in integer cents', () => {
    expect(burnForUnits(3, 10_000)).toBe(30_000);
  });

  it('supports negative units for undo compensation', () => {
    expect(burnForUnits(-1, 10_000)).toBe(-10_000);
  });
});
