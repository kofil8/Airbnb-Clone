import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { quoteRequestSchema, dayList } from '@acme/shared';
import { PrismaService } from '../prisma/prisma.service';
import { QuoteService } from '../common/quote.service';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly quoteService: QuoteService,
  ) {}

  async quote(body: unknown) {
    const payload = quoteRequestSchema.parse(body);
    const listing = await this.prisma.listing.findUnique({ where: { id: payload.listingId } });
    if (!listing) throw new NotFoundException('Listing not found');

    const blocks = await this.prisma.listingCalendarBlock.findMany({
      where: { listing_id: payload.listingId, date: { gte: new Date(payload.checkinDate), lt: new Date(payload.checkoutDate) } },
    });

    const blocked = new Set(blocks.filter((b) => b.is_blocked).map((b) => b.date.toISOString().slice(0, 10)));
    const overrides = new Map(
      blocks.filter((b) => b.price_override_cents !== null).map((b) => [b.date.toISOString().slice(0, 10), b.price_override_cents as number]),
    );

    return this.quoteService.calculate({
      checkinDate: payload.checkinDate,
      checkoutDate: payload.checkoutDate,
      basePriceCents: listing.base_price_cents,
      cleaningFeeCents: listing.cleaning_fee_cents,
      platformFeeBps: 1000,
      currency: listing.currency,
      blockedDates: blocked,
      overrides,
    });
  }

  async createBooking(body: any) {
    const quote = await this.quote(body);
    const days = dayList(body.checkinDate, body.checkoutDate);

    try {
      const booking = await this.prisma.$transaction(async (tx) => {
        const created = await tx.booking.create({
          data: {
            listing_id: body.listingId,
            guest_user_id: body.guestUserId,
            status: 'pending_payment',
            checkin_date: new Date(body.checkinDate),
            checkout_date: new Date(body.checkoutDate),
            guests_count: body.guestsCount,
            price_snapshot: quote,
            total_amount_cents: quote.totalCents,
            platform_fee_cents: quote.platformFeeCents,
            host_payout_cents: quote.totalCents - quote.platformFeeCents,
            cancellation_policy_snapshot: { type: 'flexible' },
          },
        });

        await tx.bookingNight.createMany({
          data: days.map((date) => ({ booking_id: created.id, listing_id: body.listingId, date: new Date(date) })),
        });

        return created;
      });

      return {
        bookingId: booking.id,
        checkoutUrl: `https://checkout.stripe.com/pay/mock-session-${booking.id}`,
      };
    } catch (error: any) {
      if (error?.code === 'P2002') {
        throw new ConflictException('dates unavailable');
      }
      throw error;
    }
  }

  getBooking(id: string) {
    return this.prisma.booking.findUnique({ where: { id }, include: { messages: true } });
  }

  cancel(id: string) {
    return this.prisma.$transaction([
      this.prisma.booking.update({ where: { id }, data: { status: 'cancelled' } }),
      this.prisma.bookingNight.deleteMany({ where: { booking_id: id } }),
    ]);
  }
}
