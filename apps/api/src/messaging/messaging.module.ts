import { Module } from '@nestjs/common';
import { MessagingController } from './messaging.controller';
import { MessagingGateway } from './messaging.gateway';
import { PrismaService } from '../prisma/prisma.service';

@Module({ controllers: [MessagingController], providers: [MessagingGateway, PrismaService] })
export class MessagingModule {}
