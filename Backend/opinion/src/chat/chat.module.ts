import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { PrismaService } from 'src/prisma.service';
import { ChatGateway } from './chat.gateway';

@Module({
  providers: [ChatGateway, ChatService, PrismaService],
})
export class ChatModule {}
