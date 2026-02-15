import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ListingsModule } from './listings/listings.module';
import { SearchModule } from './search/search.module';
import { CalendarModule } from './calendar/calendar.module';
import { BookingsModule } from './bookings/bookings.module';
import { PaymentsModule } from './payments/payments.module';
import { MessagingModule } from './messaging/messaging.module';
import { ReviewsModule } from './reviews/reviews.module';
import { AdminModule } from './admin/admin.module';
import { PrismaService } from './prisma/prisma.service';
import { QuoteService } from './common/quote.service';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [{ limit: 20, ttl: 60000 }],
    }),
    AuthModule,
    UsersModule,
    ListingsModule,
    SearchModule,
    CalendarModule,
    BookingsModule,
    PaymentsModule,
    MessagingModule,
    ReviewsModule,
    AdminModule,
  ],
  providers: [PrismaService, QuoteService],
})
export class AppModule {}
