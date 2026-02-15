import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly prisma: PrismaService) {}

  @Post()
  create(@Body() body: { bookingId: string; reviewerUserId: string; revieweeUserId: string; rating: number; body: string }) {
    return this.prisma.review.create({
      data: {
        booking_id: body.bookingId,
        reviewer_user_id: body.reviewerUserId,
        reviewee_user_id: body.revieweeUserId,
        rating: body.rating,
        body: body.body,
      },
    });
  }

  @Get('listings/:listingId')
  list(@Param('listingId') listingId: string) {
    return this.prisma.review.findMany({ where: { booking: { listing_id: listingId } } });
  }
}
