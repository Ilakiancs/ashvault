import { describe, expect, it } from 'vitest';

import { centsToRupees, formatLKR, formatNumber, rupeesToCents } from './money';

describe('formatLKR', () => {
  it('formats cents with en-LK grouping and no decimals', () => {
    // The exact example from docs/02-mvp-scope.md F2.
    expect(formatLKR(81_244_000)).toBe('Rs 812,440');
  });

  it('formats zero', () => {
    expect(formatLKR(0)).toBe('Rs 0');
  });

  it('rounds to whole rupees rather than showing cents', () => {
    expect(formatLKR(10_049)).toBe('Rs 100');
    expect(formatLKR(10_050)).toBe('Rs 101');
  });

  it('formats negative amounts', () => {
    expect(formatLKR(-10_000)).toBe('Rs -100');
  });
});

describe('cents conversion', () => {
  it('round-trips rupees through cents', () => {
    expect(rupeesToCents(100)).toBe(10_000);
    expect(centsToRupees(10_000)).toBe(100);
  });

  it('rounds fractional cents rather than truncating', () => {
    expect(rupeesToCents(100.005)).toBe(10_001);
  });
});

describe('formatNumber', () => {
  it('groups thousands', () => {
    expect(formatNumber(1_234_567)).toBe('1,234,567');
  });

  it('honours the fraction-digit cap', () => {
    expect(formatNumber(2.44, 1)).toBe('2.4');
  });
});
