import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  async sendMessage(chat_id: number, sender_id: number, message_text: string) {
    const message = this.prisma.messages.create({
      data: {
        chat_id: chat_id,
        sender_id: sender_id,
        message_text: message_text,
      },
    });
    return message;
  }

  async deleteMessage(message_id: number, sender_id: number) {
    const message = await this.prisma.messages.findFirst({
      where: {
        message_id: message_id,
        sender_id: sender_id,
      },
    });
    if (!message) return null;
    await this.prisma.messages.delete({
      where: { message_id: message_id },
    });
    return message;
  }

  async createChatAndMessage(sender_id: number, recipient_id: number, message_text: string) {
    return this.prisma.$transaction(async (tx) => {
      const chat = await tx.chats.create({ data: {} });
      await tx.chat_participants.createMany({
        data: [
          { chat_id: chat.chat_id, user_id: sender_id },
          { chat_id: chat.chat_id, user_id: recipient_id },
        ],
      });
      const message = await tx.messages.create({
        data: {
          chat_id: chat.chat_id,
          sender_id: sender_id,
          message_text: message_text,
        },
      });
      return message;
    });
  }
}
