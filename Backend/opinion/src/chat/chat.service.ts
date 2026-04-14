import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  async sendMessage(chat_id: number, sender_id: number, message_text: string) {
    return this.prisma.messages.create({
      data: {
        chat_id: chat_id,
        sender_id: sender_id,
        message_text: message_text,
      },
    });
  }
}
