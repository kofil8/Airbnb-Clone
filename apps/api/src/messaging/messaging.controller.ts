import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('messages')
export class MessagingController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('bookings/:bookingId')
  list(@Param('bookingId') bookingId: string) {
    return this.prisma.message.findMany({ where: { booking_id: bookingId }, orderBy: { created_at: 'asc' } });
  }

  @Post('bookings/:bookingId')
  send(@Param('bookingId') bookingId: string, @Body() body: { senderUserId: string; body: string }) {
    return this.prisma.message.create({ data: { booking_id: bookingId, sender_user_id: body.senderUserId, body: body.body } });
  }
}
