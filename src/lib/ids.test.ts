import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * expo-crypto is a native module with no Node implementation. The stub mirrors
 * the one contract `newId` depends on: filling a byte buffer in place.
 */
vi.mock('expo-crypto', () => ({
  getRandomValues: (buffer: Uint8Array) => {
    for (let i = 0; i < buffer.length; i += 1) {
      buffer[i] = Math.floor(Math.random() * 256);
    }
    return buffer;
  },
}));

const { newId } = await import('./ids');

/**
 * These ids are primary keys on an append-only ledger, so the properties that
 * matter are: they generate at all (the crash this replaced), they are unique,
 * and they sort in creation order.
 */

describe('newId', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it('generates without throwing', () => {
    // The bug this fixes: ulid's default PRNG is undefined under React Native,
    // so the first call threw "undefined is not a function".
    expect(() => newId()).not.toThrow();
  });

  it('produces a 26-character Crockford base32 ULID', () => {
    expect(newId()).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/);
  });

  it('never repeats across a large batch', () => {
    const ids = Array.from({ length: 5_000 }, () => newId());
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('sorts lexicographically in creation order', () => {
    // This is what lets ULID primary-key order stand in for time order.
    const ids = Array.from({ length: 500 }, () => newId());
    expect([...ids].sort()).toEqual(ids);
  });

  it('stays ordered within a single millisecond', () => {
    // monotonicFactory increments the random component rather than colliding.
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const ids = Array.from({ length: 100 }, () => newId());
    vi.useRealTimers();

    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(ids);
  });
});
