import { Module } from '@nestjs/common';
import { CalendarController } from './calendar.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({ controllers: [CalendarController], providers: [PrismaService] })
export class CalendarModule {}
