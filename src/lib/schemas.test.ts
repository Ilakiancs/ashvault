import { describe, expect, it } from 'vitest';

import { isoDateSchema, profileSchema, substanceSchema, taperPlanSchema } from './schemas';

const validProfile = {
  id: 'p1',
  substance: 'cigarette',
  productLabel: 'Gold Leaf',
  unitPriceCents: 10_000,
  baselinePerDay: 10,
  startDate: '2019-01-01',
  createdAt: '2026-08-10T00:00:00Z',
};

const validPlan = {
  id: 't1',
  profileId: 'p1',
  startDate: '2026-08-10',
  targetDate: '2026-10-05',
  startRate: 10,
  curve: 'linear',
  status: 'active',
  createdAt: '2026-08-10T00:00:00Z',
};

describe('substanceSchema', () => {
  it('accepts the two MVP substances', () => {
    expect(substanceSchema.safeParse('cigarette').success).toBe(true);
    expect(substanceSchema.safeParse('alcohol').success).toBe(true);
  });

  it('rejects anything else', () => {
    expect(substanceSchema.safeParse('vape').success).toBe(false);
  });
});

describe('isoDateSchema', () => {
  it('accepts YYYY-MM-DD', () => {
    expect(isoDateSchema.safeParse('2019-04-01').success).toBe(true);
  });

  it('rejects other date formats', () => {
    expect(isoDateSchema.safeParse('01/04/2019').success).toBe(false);
    expect(isoDateSchema.safeParse('2019-4-1').success).toBe(false);
  });
});

describe('profileSchema', () => {
  it('parses a valid profile', () => {
    expect(profileSchema.safeParse(validProfile).success).toBe(true);
  });

  it('rejects fractional cents — money is always an integer', () => {
    expect(profileSchema.safeParse({ ...validProfile, unitPriceCents: 100.5 }).success).toBe(false);
  });

  it('rejects a non-positive price', () => {
    expect(profileSchema.safeParse({ ...validProfile, unitPriceCents: -1 }).success).toBe(false);
    expect(profileSchema.safeParse({ ...validProfile, unitPriceCents: 0 }).success).toBe(false);
  });

  it('rejects a negative baseline', () => {
    expect(profileSchema.safeParse({ ...validProfile, baselinePerDay: -1 }).success).toBe(false);
  });
});

describe('taperPlanSchema', () => {
  it('parses a valid active linear plan', () => {
    expect(taperPlanSchema.safeParse(validPlan).success).toBe(true);
  });

  it('accepts every plan status', () => {
    for (const status of ['active', 'completed', 'replaced']) {
      expect(taperPlanSchema.safeParse({ ...validPlan, status }).success).toBe(true);
    }
  });

  it('rejects an unknown status or curve', () => {
    expect(taperPlanSchema.safeParse({ ...validPlan, status: 'paused' }).success).toBe(false);
    expect(taperPlanSchema.safeParse({ ...validPlan, curve: 'exponential' }).success).toBe(false);
  });
});
