import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('calendar')
export class CalendarController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('listings/:id')
  get(@Param('id') id: string, @Query('from') from: string, @Query('to') to: string) {
    return this.prisma.listingCalendarBlock.findMany({ where: { listing_id: id, date: { gte: new Date(from), lt: new Date(to) } } });
  }

  @Post('listings/:id/block')
  block(@Param('id') id: string, @Body() body: { date: string; isBlocked: boolean }) {
    return this.prisma.listingCalendarBlock.upsert({
      where: { listing_id_date: { listing_id: id, date: new Date(body.date) } },
      update: { is_blocked: body.isBlocked },
      create: { listing_id: id, date: new Date(body.date), is_blocked: body.isBlocked },
    });
  }

  @Post('listings/:id/price-override')
  override(@Param('id') id: string, @Body() body: { date: string; priceOverrideCents: number }) {
    return this.prisma.listingCalendarBlock.upsert({
      where: { listing_id_date: { listing_id: id, date: new Date(body.date) } },
      update: { price_override_cents: body.priceOverrideCents },
      create: { listing_id: id, date: new Date(body.date), price_override_cents: body.priceOverrideCents },
    });
  }
}
