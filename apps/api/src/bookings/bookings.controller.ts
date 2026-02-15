import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { BookingsService } from './bookings.service';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('quote')
  quote(@Body() body: unknown) {
    return this.bookingsService.quote(body);
  }

  @Post()
  create(@Body() body: any) {
    return this.bookingsService.createBooking(body);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.bookingsService.getBooking(id);
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string) {
    return this.bookingsService.cancel(id);
  }
}
