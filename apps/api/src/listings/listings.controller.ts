import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ListingsService } from './listings.service';

@Controller('listings')
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  @Post()
  create(@Body() body: any) {
    return this.listingsService.create(body.hostUserId, body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.listingsService.update(id, body);
  }

  @Post(':id/photos/sign')
  sign(@Param('id') id: string, @Body() body: { contentType: string; size: number }) {
    return this.listingsService.signPhotoUpload(id, body.contentType, body.size);
  }

  @Post(':id/photos/confirm')
  confirm(@Param('id') id: string, @Body() body: { url: string; sortOrder: number }) {
    return this.listingsService.confirmPhoto(id, body.url, body.sortOrder);
  }

  @Post(':id/publish')
  publish(@Param('id') id: string) {
    return this.listingsService.update(id, { status: 'published' });
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.listingsService.findOne(id);
  }

  @Get('/host/list/all')
  getHostListings(@Query('hostUserId') hostUserId: string) {
    return { hostUserId, items: [] };
  }
}
