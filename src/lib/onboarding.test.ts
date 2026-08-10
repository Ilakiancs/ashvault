import { beforeEach, describe, expect, it, vi } from 'vitest';

// The store persists through AsyncStorage, which has no implementation under
// Node. A memory-backed stub keeps these tests about the draft logic itself.
vi.mock('@react-native-async-storage/async-storage', () => {
  const memory = new Map<string, string>();
  return {
    default: {
      getItem: async (key: string) => memory.get(key) ?? null,
      setItem: async (key: string, value: string) => void memory.set(key, value),
      removeItem: async (key: string) => void memory.delete(key),
    },
  };
});

const { activeHabit, habitStartDate, useOnboardingStore } = await import(
  '@/stores/useOnboardingStore'
);

/**
 * The onboarding draft is the one place a half-finished profile lives, so its
 * transitions are worth testing directly: F1's acceptance criterion is that back
 * navigation never corrupts state, and S0 requires resuming after an app kill.
 */

const store = () => useOnboardingStore.getState();

beforeEach(() => {
  store().reset();
});

describe('onboarding draft', () => {
  it('starts empty', () => {
    expect(store().choice).toBeNull();
    expect(store().habits).toEqual([]);
  });

  it('creates one habit for a single substance', () => {
    store().setChoice('cigarette');
    expect(store().habits).toHaveLength(1);
    expect(store().habits[0]?.substance).toBe('cigarette');
    // Sensible default for cigarettes.
    expect(store().habits[0]?.baselinePerDay).toBe(10);
  });

  it('creates two habits for "both"', () => {
    store().setChoice('both');
    expect(store().habits.map((h) => h.substance)).toEqual(['cigarette', 'alcohol']);
    // Each carries its own default.
    expect(store().habits[0]?.baselinePerDay).toBe(10);
    expect(store().habits[1]?.baselinePerDay).toBe(1);
  });

  it('keeps every earlier answer when a step is revisited', () => {
    store().setChoice('cigarette');
    store().setProduct('Gold Leaf', 10_000);
    store().setBaseline(12);
    store().setStart(2019, 3);

    // Stepping back and re-confirming the same choice must not wipe answers.
    store().setChoice('cigarette');

    const habit = activeHabit(store());
    expect(habit?.productLabel).toBe('Gold Leaf');
    expect(habit?.unitPriceCents).toBe(10_000);
    expect(habit?.baselinePerDay).toBe(12);
    expect(habit?.startYear).toBe(2019);
  });

  it('starts over when the choice actually changes', () => {
    store().setChoice('cigarette');
    store().setProduct('Gold Leaf', 10_000);
    store().setChoice('alcohol');

    // Gold Leaf is meaningless under alcohol, so it must not carry over.
    expect(activeHabit(store())?.productLabel).toBeNull();
    expect(activeHabit(store())?.baselinePerDay).toBe(1);
  });

  it('writes answers to the active habit only', () => {
    store().setChoice('both');
    store().setProduct('Gold Leaf', 10_000);

    expect(store().habits[0]?.productLabel).toBe('Gold Leaf');
    expect(store().habits[1]?.productLabel).toBeNull();
  });

  it('advances through habits and reports when the last is done', () => {
    store().setChoice('both');
    expect(store().activeIndex).toBe(0);

    expect(store().nextHabit()).toBe(true);
    expect(store().activeIndex).toBe(1);

    // No third habit to move to.
    expect(store().nextHabit()).toBe(false);
    expect(store().activeIndex).toBe(1);
  });

  it('resets fully after a completed flow', () => {
    store().setChoice('both');
    store().setProduct('Lion lager 625ml', 90_000);
    store().reset();

    expect(store().choice).toBeNull();
    expect(store().habits).toEqual([]);
    expect(store().activeIndex).toBe(0);
  });
});

describe('habitStartDate', () => {
  it('is null until a year is chosen', () => {
    store().setChoice('cigarette');
    expect(habitStartDate(activeHabit(store()))).toBeNull();
  });

  it('is null for a missing habit', () => {
    expect(habitStartDate(undefined)).toBeNull();
  });

  it('builds an ISO date from year and month', () => {
    store().setChoice('cigarette');
    store().setStart(2019, 3);
    expect(habitStartDate(activeHabit(store()))).toBe('2019-03-01');
  });

  it('anchors to January when only the year is known', () => {
    // The conservative choice: it never understates how long the habit has run.
    store().setChoice('cigarette');
    store().setStart(2019, null);
    expect(habitStartDate(activeHabit(store()))).toBe('2019-01-01');
  });

  it('pads single-digit months', () => {
    store().setChoice('cigarette');
    store().setStart(2020, 7);
    expect(habitStartDate(activeHabit(store()))).toBe('2020-07-01');
  });
});
