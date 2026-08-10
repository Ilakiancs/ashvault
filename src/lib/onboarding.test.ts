import { beforeEach, describe, expect, it } from 'vitest';

import { draftStartDate, useOnboardingStore } from '@/stores/useOnboardingStore';

/**
 * The onboarding draft is the one place a half-finished profile lives, so its
 * transitions are worth testing directly: F1's acceptance criterion is that
 * back navigation never corrupts state.
 */

const store = () => useOnboardingStore.getState();

beforeEach(() => {
  store().reset();
});

describe('onboarding draft', () => {
  it('starts empty with a sensible cigarette baseline', () => {
    expect(store().substance).toBeNull();
    expect(store().unitPriceCents).toBeNull();
    expect(store().baselinePerDay).toBe(10);
  });

  it('keeps every earlier answer when a later step is revisited', () => {
    store().setSubstance('cigarette');
    store().setProduct('Gold Leaf', 10_000);
    store().setBaseline(12);
    store().setStart(2019, 3);

    // Simulate stepping back and re-confirming the same substance.
    store().setSubstance('cigarette');

    expect(store().productLabel).toBe('Gold Leaf');
    expect(store().unitPriceCents).toBe(10_000);
    expect(store().baselinePerDay).toBe(12);
    expect(store().startYear).toBe(2019);
  });

  it('clears a product that belonged to the other substance', () => {
    store().setSubstance('cigarette');
    store().setProduct('Gold Leaf', 10_000);

    store().setSubstance('alcohol');

    // Gold Leaf is meaningless under alcohol, so it must not carry over.
    expect(store().productLabel).toBeNull();
    expect(store().unitPriceCents).toBeNull();
    // ...and the baseline falls back to the alcohol default.
    expect(store().baselinePerDay).toBe(1);
  });

  it('resets fully after a completed flow', () => {
    store().setSubstance('alcohol');
    store().setProduct('Lion lager 625ml', 90_000);
    store().reset();

    expect(store().substance).toBeNull();
    expect(store().productLabel).toBeNull();
  });
});

describe('draftStartDate', () => {
  it('is null until a year is chosen', () => {
    expect(draftStartDate(store())).toBeNull();
  });

  it('builds an ISO date from year and month', () => {
    store().setStart(2019, 3);
    expect(draftStartDate(store())).toBe('2019-03-01');
  });

  it('anchors to January when only the year is known', () => {
    // The conservative choice: it never understates how long the habit has run.
    store().setStart(2019, null);
    expect(draftStartDate(store())).toBe('2019-01-01');
  });

  it('pads single-digit months', () => {
    store().setStart(2020, 7);
    expect(draftStartDate(store())).toBe('2020-07-01');
  });
});
