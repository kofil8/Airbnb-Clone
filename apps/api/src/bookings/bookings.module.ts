import { Module } from '@nestjs/common';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { PrismaService } from '../prisma/prisma.service';
import { QuoteService } from '../common/quote.service';

@Module({ controllers: [BookingsController], providers: [BookingsService, PrismaService, QuoteService], exports: [BookingsService] })
export class BookingsModule {}
