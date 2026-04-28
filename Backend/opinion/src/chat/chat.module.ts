import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { PrismaService } from 'src/prisma.service';
import { ChatGateway } from './chat.gateway';
import { NotificationService } from '../notification/notification.service';

@Module({
  providers: [ChatGateway, ChatService, PrismaService, NotificationService],
})
export class ChatModule {}
