import { Controller, Get, Query } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('search')
export class SearchController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async search(@Query() q: Record<string, string>) {
    const lat = Number(q.lat);
    const lng = Number(q.lng);
    const radius = Number(q.radius || 10000);
    const guests = Number(q.guests || 1);

    const rows = await this.prisma.$queryRawUnsafe(
      `SELECT l.*
       FROM "Listing" l
       WHERE l.status = 'published'
         AND l.max_guests >= $1
         AND ST_DWithin(l.geo, ST_SetSRID(ST_MakePoint($2,$3),4326)::geography, $4)
       ORDER BY ST_Distance(l.geo, ST_SetSRID(ST_MakePoint($2,$3),4326)::geography)
       LIMIT 50`,
      guests,
      lng,
      lat,
      radius,
    );

    return { items: rows };
  }
}
