import { describe, expect, it } from 'vitest';
import { computeQuote } from './index';

describe('computeQuote', () => {
  it('uses overrides and computes totals', () => {
    const quote = computeQuote({
      checkinDate: '2026-01-01',
      checkoutDate: '2026-01-03',
      basePriceCents: 10000,
      cleaningFeeCents: 2000,
      platformFeeBps: 1000,
      currency: 'USD',
      blockedDates: new Set(),
      overrides: new Map([['2026-01-02', 12000]]),
    });

    expect(quote.subtotalCents).toBe(22000);
    expect(quote.platformFeeCents).toBe(2200);
    expect(quote.totalCents).toBe(26200);
    expect(quote.nights[1].source).toBe('override');
  });

  it('throws when blocked date exists', () => {
    expect(() =>
      computeQuote({
        checkinDate: '2026-01-01',
        checkoutDate: '2026-01-02',
        basePriceCents: 10000,
        cleaningFeeCents: 2000,
        platformFeeBps: 1000,
        currency: 'USD',
        blockedDates: new Set(['2026-01-01']),
        overrides: new Map(),
      }),
    ).toThrow(/blocked/i);
  });
});
