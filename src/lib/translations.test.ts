import { describe, expect, it } from 'vitest';

import { LOSS_TRANSLATIONS } from '@/config/translations';
import { selectTranslations } from './translations';

/**
 * Catalog costs (cents):
 *   Yamaha FZ bike      115_000_000  (Rs 1,150,000)
 *   years of university  40_000_000  (Rs   400,000)
 *   iPhone 15            29_500_000  (Rs   295,000)
 *   trips to Bali        24_000_000  (Rs   240,000)
 *   months of rent        9_000_000  (Rs    90,000)
 */

describe('selectTranslations', () => {
  it('returns nothing for zero or negative burn', () => {
    expect(selectTranslations(0, LOSS_TRANSLATIONS)).toEqual([]);
    expect(selectTranslations(-100, LOSS_TRANSLATIONS)).toEqual([]);
  });

  it('shows small anchors for a small burn', () => {
    // Rs 100,000 — only rent (1.1 months) clears the 0.5 threshold.
    const picked = selectTranslations(10_000_000, LOSS_TRANSLATIONS);
    expect(picked.map((p) => p.translation.id)).toEqual(['colombo-rent']);
    expect(picked[0]?.quantity).toBe(1.1);
  });

  it('shows large anchors once the burn is large', () => {
    // Rs 2,000,000 — the bike now qualifies and leads.
    const picked = selectTranslations(200_000_000, LOSS_TRANSLATIONS);
    expect(picked[0]?.translation.id).toBe('yamaha-fz');
    expect(picked[0]?.quantity).toBe(1.7);
  });

  it('drops anchors the user could not half-afford', () => {
    // Rs 300,000 buys 0.26 of a Rs 1.15m bike — below the 0.5 threshold, so it
    // is dropped. University (0.75 of Rs 400k) still clears it and is kept.
    const picked = selectTranslations(30_000_000, LOSS_TRANSLATIONS);
    const ids = picked.map((p) => p.translation.id);
    expect(ids).not.toContain('yamaha-fz');
    expect(ids).toContain('university-year');
  });

  it('keeps an anchor at exactly half', () => {
    // Half a Bali trip = 12_000_000 cents.
    const picked = selectTranslations(12_000_000, LOSS_TRANSLATIONS);
    const bali = picked.find((p) => p.translation.id === 'bali-trip');
    expect(bali?.quantity).toBe(0.5);
  });

  it('returns at most three, largest anchor first', () => {
    const picked = selectTranslations(500_000_000, LOSS_TRANSLATIONS);
    expect(picked).toHaveLength(3);
    expect(picked.map((p) => p.translation.id)).toEqual([
      'yamaha-fz',
      'university-year',
      'iphone-15',
    ]);
  });

  it('rounds quantities to one decimal', () => {
    for (const entry of selectTranslations(812_440_00, LOSS_TRANSLATIONS)) {
      expect(entry.quantity).toBe(Math.round(entry.quantity * 10) / 10);
    }
  });

  it('honours a custom limit', () => {
    expect(selectTranslations(500_000_000, LOSS_TRANSLATIONS, 2)).toHaveLength(2);
  });
});
