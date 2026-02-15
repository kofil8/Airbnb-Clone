import { describe, expect, it, vi } from 'vitest';
import { ConflictException } from '@nestjs/common';
import { BookingsService } from './bookings.service';

describe('BookingsService conflict handling', () => {
  it('returns dates unavailable on unique conflict', async () => {
    const prisma = {
      listing: { findUnique: vi.fn().mockResolvedValue({ base_price_cents: 10000, cleaning_fee_cents: 1000, currency: 'USD' }) },
      listingCalendarBlock: { findMany: vi.fn().mockResolvedValue([]) },
      $transaction: vi.fn().mockRejectedValue({ code: 'P2002' }),
    } as any;
    const quoteService = { calculate: vi.fn().mockReturnValue({ totalCents: 100, platformFeeCents: 10, quoteHash: 'x', nights: [], subtotalCents: 80, cleaningFeeCents: 10, currency: 'USD' }) } as any;
    const service = new BookingsService(prisma, quoteService);

    await expect(service.createBooking({ listingId: '11111111-1111-1111-1111-111111111111', checkinDate: '2026-01-01', checkoutDate: '2026-01-02', guestsCount: 1, guestUserId: '22222222-2222-2222-2222-222222222222' })).rejects.toBeInstanceOf(ConflictException);
  });
});
