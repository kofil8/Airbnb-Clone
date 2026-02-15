import { describe, expect, it, vi } from 'vitest';
import { PaymentsService } from './payments.service';

describe('PaymentsService webhook idempotency', () => {
  it('ignores duplicate webhook events', async () => {
    const prisma = {
      webhookEvent: { create: vi.fn().mockRejectedValue(new Error('duplicate')) },
      booking: { update: vi.fn() },
      bookingNight: { deleteMany: vi.fn() },
      $transaction: vi.fn(),
      user: { findUniqueOrThrow: vi.fn(), update: vi.fn() },
    } as any;
    const service = new PaymentsService(prisma);
    (service as any).stripe.webhooks.constructEvent = vi.fn().mockReturnValue({ id: 'evt_1', type: 'noop', data: { object: {} } });

    const result = await service.processWebhook(Buffer.from('{}'), 'sig');
    expect(result.received).toBe(true);
  });
});
