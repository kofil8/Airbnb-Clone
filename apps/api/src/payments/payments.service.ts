import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  private readonly stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_123', {
    apiVersion: '2024-11-20.acacia',
  });

  constructor(private readonly prisma: PrismaService) {}

  async createConnectOnboarding(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const accountId =
      user.stripe_connect_account_id ??
      (
        await this.stripe.accounts.create({
          type: 'express',
          email: user.email,
          metadata: { userId },
        })
      ).id;

    await this.prisma.user.update({ where: { id: userId }, data: { stripe_connect_account_id: accountId } });

    const link = await this.stripe.accountLinks.create({
      account: accountId,
      refresh_url: process.env.STRIPE_CONNECT_REFRESH_URL || 'http://localhost:3000/host/payouts',
      return_url: process.env.STRIPE_CONNECT_RETURN_URL || 'http://localhost:3000/host/payouts',
      type: 'account_onboarding',
    });

    return { url: link.url, accountId };
  }

  async processWebhook(rawBody: Buffer, signature: string) {
    const secret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test';
    const event = this.stripe.webhooks.constructEvent(rawBody, signature, secret);

    await this.prisma.webhookEvent.create({
      data: {
        provider: 'stripe',
        external_id: event.id,
        event_type: event.type,
        payload: event as any,
      },
    }).catch(async () => {
      return { duplicate: true };
    });

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const bookingId = session.metadata?.booking_id;
      if (bookingId) {
        await this.prisma.booking.update({
          where: { id: bookingId },
          data: {
            status: 'confirmed',
            payment_intent_id: String(session.payment_intent || ''),
            checkout_session_id: session.id,
          },
        });
      }
    }

    if (event.type === 'checkout.session.expired') {
      const session = event.data.object as Stripe.Checkout.Session;
      const bookingId = session.metadata?.booking_id;
      if (bookingId) {
        await this.prisma.$transaction([
          this.prisma.booking.update({ where: { id: bookingId }, data: { status: 'expired' } }),
          this.prisma.bookingNight.deleteMany({ where: { booking_id: bookingId } }),
        ]);
      }
    }

    return { received: true };
  }
}
