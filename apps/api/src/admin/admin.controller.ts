import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('users')
  users() {
    return this.prisma.user.findMany({ take: 100 });
  }

  @Get('bookings')
  bookings() {
    return this.prisma.booking.findMany({ take: 100, orderBy: { created_at: 'desc' } });
  }

  @Patch('listings/:id/moderate')
  moderate(@Param('id') id: string, @Body() body: { status: 'draft' | 'published' | 'paused'; adminUserId: string }) {
    return this.prisma.$transaction([
      this.prisma.listing.update({ where: { id }, data: { status: body.status } }),
      this.prisma.adminAudit.create({
        data: {
          admin_user_id: body.adminUserId,
          action: 'moderate_listing',
          entity_type: 'listing',
          entity_id: id,
          meta: { status: body.status },
        },
      }),
    ]);
  }
}
