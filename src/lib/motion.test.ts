import { describe, expect, it } from 'vitest';

import {
  buttonsAt,
  chipsStartAt,
  countUpEndsAt,
  duration,
  revealTiming,
  stillBurningAt,
} from './motion';

/**
 * The reveal is the app's one choreographed sequence, and its beats are
 * scheduled off a shared origin rather than chained callbacks — so the
 * arithmetic is worth pinning down.
 */

describe('motion durations', () => {
  it('keeps everyday motion at or under the 400ms ceiling', () => {
    expect(duration.tap).toBeLessThanOrEqual(duration.large);
    expect(duration.element).toBeLessThanOrEqual(duration.large);
    expect(duration.large).toBe(400);
  });

  it('allows the two ceremonies to exceed it', () => {
    expect(duration.countUp).toBeGreaterThan(duration.large);
    expect(duration.planConfirm).toBeGreaterThan(duration.large);
  });
});

describe('reveal choreography', () => {
  it('lands the number after the hold, label fade and count-up', () => {
    // 300 + 400 + 2500
    expect(countUpEndsAt()).toBe(3200);
  });

  it('starts the chips after the number lands', () => {
    expect(chipsStartAt()).toBe(countUpEndsAt() + revealTiming.chipsDelay);
    expect(chipsStartAt()).toBe(3600);
  });

  it('staggers the still-burning line behind the last chip', () => {
    // Three chips stagger twice: 3600 + 2x250 + 400
    expect(stillBurningAt(3)).toBe(4500);
  });

  it('handles a single chip without over-counting the stagger', () => {
    expect(stillBurningAt(1)).toBe(chipsStartAt() + revealTiming.stillBurningDelay);
  });

  it('handles zero chips', () => {
    expect(stillBurningAt(0)).toBe(chipsStartAt() + revealTiming.stillBurningDelay);
  });

  it('shows the buttons last', () => {
    expect(buttonsAt(3)).toBeGreaterThan(stillBurningAt(3));
  });

  it('runs to roughly 5.5s in total, as the spec states', () => {
    const total = buttonsAt(3) + revealTiming.buttonsFade;
    expect(total).toBeGreaterThan(4500);
    expect(total).toBeLessThan(6000);
  });

  it('fits the haptic tail inside the count-up', () => {
    expect(revealTiming.hapticTailMs).toBeLessThan(revealTiming.countUp);
  });
});
