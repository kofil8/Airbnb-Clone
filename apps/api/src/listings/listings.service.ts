import { randomUUID } from 'crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  create(hostUserId: string, data: any) {
    return this.prisma.listing.create({ data: { ...data, host_user_id: hostUserId, geo: `POINT(${data.lng} ${data.lat})` } });
  }

  update(id: string, data: any) {
    return this.prisma.listing.update({ where: { id }, data });
  }

  async findOne(id: string) {
    const listing = await this.prisma.listing.findUnique({ where: { id }, include: { photos: true } });
    if (!listing) throw new NotFoundException('Listing not found');
    return listing;
  }

  signPhotoUpload(id: string, contentType: string, size: number) {
    if (!contentType.startsWith('image/') || size > 10 * 1024 * 1024) {
      throw new Error('Invalid file');
    }
    const key = `listings/${id}/${randomUUID()}.jpg`;
    return { uploadUrl: `http://localhost:9000/${process.env.S3_BUCKET}/${key}`, key };
  }

  confirmPhoto(listingId: string, url: string, sortOrder: number) {
    return this.prisma.listingPhoto.create({ data: { listing_id: listingId, url, sort_order: sortOrder } });
  }
}
