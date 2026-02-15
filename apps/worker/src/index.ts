import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { PrismaClient } from '@prisma/client';

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', { maxRetriesPerRequest: null });
const prisma = new PrismaClient();

export const emailQueue = new Queue('email', { connection });
export const cleanupExpiredBookingsQueue = new Queue('cleanupExpiredBookings', { connection });
export const imageProcessingQueue = new Queue('imageProcessing', { connection });

new Worker(
  'cleanupExpiredBookings',
  async () => {
    const threshold = new Date(Date.now() - 30 * 60 * 1000);
    const stale = await prisma.booking.findMany({ where: { status: 'pending_payment', created_at: { lt: threshold } } });

    for (const booking of stale) {
      await prisma.$transaction([
        prisma.booking.update({ where: { id: booking.id }, data: { status: 'expired' } }),
        prisma.bookingNight.deleteMany({ where: { booking_id: booking.id } }),
      ]);
    }
  },
  { connection },
);

new Worker('email', async (job) => {
  console.log('send email job', job.data);
}, { connection });

new Worker('imageProcessing', async (job) => {
  console.log('image processing placeholder', job.data);
}, { connection });

async function bootstrap() {
  await cleanupExpiredBookingsQueue.upsertJobScheduler(
    'cleanup-expired-bookings-every-5-min',
    { every: 5 * 60 * 1000 },
    { name: 'cleanup', data: {} },
  );

  await emailQueue.upsertJobScheduler(
    'transactional-email-every-10-min',
    { every: 10 * 60 * 1000 },
    { name: 'digest', data: {} },
  );

  console.log('worker started');
}

bootstrap();
