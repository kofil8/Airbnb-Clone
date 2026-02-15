import { createHash } from 'crypto';
import { z } from 'zod';

export const roleSchema = z.enum(['guest', 'host', 'admin']);

export const quoteRequestSchema = z.object({
  listingId: z.string().uuid(),
  checkinDate: z.string().date(),
  checkoutDate: z.string().date(),
  guestsCount: z.number().int().positive(),
});

export const bookingStatusSchema = z.enum([
  'pending_payment',
  'confirmed',
  'cancelled',
  'refunded',
  'expired',
]);

export type QuoteRequest = z.infer<typeof quoteRequestSchema>;

export type NightlyBreakdown = {
  date: string;
  amountCents: number;
  source: 'base' | 'override';
};

export type Quote = {
  nights: NightlyBreakdown[];
  subtotalCents: number;
  cleaningFeeCents: number;
  platformFeeCents: number;
  totalCents: number;
  currency: string;
  quoteHash: string;
};

export const dayList = (checkinDate: string, checkoutDate: string): string[] => {
  const out: string[] = [];
  const start = new Date(`${checkinDate}T00:00:00.000Z`);
  const end = new Date(`${checkoutDate}T00:00:00.000Z`);
  while (start < end) {
    out.push(start.toISOString().slice(0, 10));
    start.setUTCDate(start.getUTCDate() + 1);
  }
  return out;
};

export const makeQuoteHash = (quote: Omit<Quote, 'quoteHash'>): string =>
  createHash('sha256').update(JSON.stringify(quote)).digest('hex');

export const computeQuote = (params: {
  checkinDate: string;
  checkoutDate: string;
  basePriceCents: number;
  cleaningFeeCents: number;
  platformFeeBps: number;
  currency: string;
  blockedDates: Set<string>;
  overrides: Map<string, number>;
}): Quote => {
  const dates = dayList(params.checkinDate, params.checkoutDate);
  if (dates.length === 0) {
    throw new Error('Invalid date range');
  }

  const nights = dates.map((date) => {
    if (params.blockedDates.has(date)) {
      throw new Error('Date is blocked');
    }
    const override = params.overrides.get(date);
    return {
      date,
      amountCents: override ?? params.basePriceCents,
      source: override !== undefined ? ('override' as const) : ('base' as const),
    };
  });

  const subtotalCents = nights.reduce((sum, n) => sum + n.amountCents, 0);
  const platformFeeCents = Math.round((subtotalCents * params.platformFeeBps) / 10000);
  const totalCents = subtotalCents + params.cleaningFeeCents + platformFeeCents;

  const payload = {
    nights,
    subtotalCents,
    cleaningFeeCents: params.cleaningFeeCents,
    platformFeeCents,
    totalCents,
    currency: params.currency,
  };

  return {
    ...payload,
    quoteHash: makeQuoteHash(payload),
  };
};
