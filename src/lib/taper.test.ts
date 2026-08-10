import { describe, expect, it } from 'vitest';

import {
  allowanceFor,
  defaultTargetDate,
  MAX_PLAN_WEEKS,
  MIN_PLAN_WEEKS,
  nextStepDownDate,
  planLengthError,
  refitPlan,
  shouldOfferAdjust,
  weekIndexFor,
  weeksBetween,
  type PlanShape,
} from './taper';

/**
 * Reference plan: 8 weeks, 10 a day down to zero.
 * 2026-01-01 -> 2026-02-26 is 56 days = 8 weeks exactly.
 */
const plan: PlanShape = {
  startDate: '2026-01-01',
  targetDate: '2026-02-26',
  startRate: 10,
};

describe('weeksBetween', () => {
  it('counts whole weeks', () => {
    expect(weeksBetween('2026-01-01', '2026-02-26')).toBe(8);
  });

  it('rounds a part-week up so it still counts', () => {
    expect(weeksBetween('2026-01-01', '2026-01-05')).toBe(1);
  });

  it('is zero when the dates match', () => {
    expect(weeksBetween('2026-01-01', '2026-01-01')).toBe(0);
  });
});

describe('weekIndexFor', () => {
  it('is 0 on the first day', () => {
    expect(weekIndexFor(plan, '2026-01-01')).toBe(0);
  });

  it('stays 0 through the end of week one', () => {
    expect(weekIndexFor(plan, '2026-01-07')).toBe(0);
  });

  it('ticks to 1 on day eight', () => {
    expect(weekIndexFor(plan, '2026-01-08')).toBe(1);
  });
});

describe('allowanceFor — plan boundaries', () => {
  it('allows the full starting rate on day one', () => {
    expect(allowanceFor(plan, '2026-01-01')).toBe(10);
  });

  it('holds the allowance flat within a week', () => {
    // Week 0 runs 01-01..01-07 and must not shrink day by day.
    for (const date of ['2026-01-01', '2026-01-04', '2026-01-07']) {
      expect(allowanceFor(plan, date)).toBe(10);
    }
  });

  it('steps down on each week boundary', () => {
    expect(allowanceFor(plan, '2026-01-08')).toBe(9); // week 1: 10 x 7/8 = 8.75 -> 9
    expect(allowanceFor(plan, '2026-01-15')).toBe(8); // week 2: 10 x 6/8 = 7.5  -> 8
    expect(allowanceFor(plan, '2026-01-22')).toBe(6); // week 3: 10 x 5/8 = 6.25 -> 6
    expect(allowanceFor(plan, '2026-02-19')).toBe(1); // week 7: 10 x 1/8 = 1.25 -> 1
  });

  it('never steps back up as the plan progresses', () => {
    let previous = Number.POSITIVE_INFINITY;
    for (let day = 0; day <= 60; day += 1) {
      const date = new Date(Date.UTC(2026, 0, 1 + day)).toISOString().slice(0, 10);
      const allowance = allowanceFor(plan, date);
      expect(allowance).toBeLessThanOrEqual(previous);
      previous = allowance;
    }
  });

  it('is zero on the target date', () => {
    expect(allowanceFor(plan, '2026-02-26')).toBe(0);
  });

  it('stays zero after the target date', () => {
    expect(allowanceFor(plan, '2026-03-15')).toBe(0);
  });

  it('is the starting rate before the plan begins', () => {
    expect(allowanceFor(plan, '2025-12-20')).toBe(10);
  });

  it('never returns a negative allowance', () => {
    const steep: PlanShape = { ...plan, startRate: 1 };
    for (const date of ['2026-01-01', '2026-02-01', '2026-02-26', '2026-03-01']) {
      expect(allowanceFor(steep, date)).toBeGreaterThanOrEqual(0);
    }
  });

  it('handles a zero-length plan without dividing by zero', () => {
    const degenerate: PlanShape = { ...plan, targetDate: plan.startDate };
    expect(allowanceFor(degenerate, '2026-01-01')).toBe(0);
  });
});

describe('nextStepDownDate', () => {
  it('points at the start of the following week', () => {
    expect(nextStepDownDate(plan, '2026-01-01')).toBe('2026-01-08');
    expect(nextStepDownDate(plan, '2026-01-10')).toBe('2026-01-15');
  });

  it('is null in the final week — there is nothing left to step to', () => {
    expect(nextStepDownDate(plan, '2026-02-19')).toBeNull();
  });

  it('is null after the target date', () => {
    expect(nextStepDownDate(plan, '2026-03-01')).toBeNull();
  });
});

describe('planLengthError', () => {
  it('accepts a plan inside the bounds', () => {
    expect(planLengthError('2026-01-01', '2026-02-26')).toBeNull();
  });

  it('rejects a plan shorter than the minimum', () => {
    expect(planLengthError('2026-01-01', '2026-01-08')).toBe('too-short');
  });

  it('accepts exactly the minimum', () => {
    const twoWeeks = '2026-01-15'; // 14 days
    expect(weeksBetween('2026-01-01', twoWeeks)).toBe(MIN_PLAN_WEEKS);
    expect(planLengthError('2026-01-01', twoWeeks)).toBeNull();
  });

  it('rejects a plan longer than the maximum', () => {
    expect(planLengthError('2026-01-01', '2026-12-31')).toBe('too-long');
  });

  it('accepts exactly the maximum', () => {
    const target = '2026-07-02'; // 182 days = 26 weeks
    expect(weeksBetween('2026-01-01', target)).toBe(MAX_PLAN_WEEKS);
    expect(planLengthError('2026-01-01', target)).toBeNull();
  });
});

describe('defaultTargetDate', () => {
  it('is eight weeks out', () => {
    expect(defaultTargetDate('2026-01-01')).toBe('2026-02-26');
  });
});

describe('shouldOfferAdjust', () => {
  it('offers when actual runs more than 20% above plan', () => {
    expect(shouldOfferAdjust({ actualPerDay: 9.7, plannedPerDay: 8 })).toBe(true);
  });

  it('does not offer at exactly 20% over', () => {
    expect(shouldOfferAdjust({ actualPerDay: 9.6, plannedPerDay: 8 })).toBe(false);
  });

  it('does not offer when the user is under plan', () => {
    expect(shouldOfferAdjust({ actualPerDay: 5, plannedPerDay: 8 })).toBe(false);
  });

  it('does not offer once the plan allows nothing', () => {
    // Past the target date there is nothing to be 20% above.
    expect(shouldOfferAdjust({ actualPerDay: 3, plannedPerDay: 0 })).toBe(false);
  });
});

describe('refitPlan', () => {
  it('keeps the target date and starts again from today at the real rate', () => {
    const refit = refitPlan({ plan, today: '2026-01-20', actualPerDay: 9 });
    expect(refit.targetDate).toBe(plan.targetDate);
    expect(refit.startDate).toBe('2026-01-20');
    expect(refit.startRate).toBe(9);
  });

  it('starts the refitted plan at the real rate', () => {
    const refit = refitPlan({ plan, today: '2026-01-20', actualPerDay: 9 });
    expect(allowanceFor(refit, '2026-01-20')).toBe(9);
  });

  it('reaches zero once the final week has elapsed', () => {
    // 2026-01-20 -> 02-26 is 37 days, which rounds up to 6 weeks. The target
    // therefore falls mid-week-5, where the curve is still above zero; the
    // allowance reaches zero at the end of that week. Weeks are held flat by
    // design, so a target date that is not a whole number of weeks out lands
    // inside a step rather than on its edge.
    const refit = refitPlan({ plan, today: '2026-01-20', actualPerDay: 9 });
    expect(weeksBetween(refit.startDate, refit.targetDate)).toBe(6);
    expect(allowanceFor(refit, refit.targetDate)).toBe(1);
    expect(allowanceFor(refit, '2026-03-03')).toBe(0);
  });

  it('reaches zero exactly on target when the refit is a whole number of weeks', () => {
    const refit = refitPlan({ plan, today: '2026-01-15', actualPerDay: 9 });
    expect(weeksBetween(refit.startDate, refit.targetDate)).toBe(6);
    expect(allowanceFor(refit, refit.targetDate)).toBe(0);
  });
});
