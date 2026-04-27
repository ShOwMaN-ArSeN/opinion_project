import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  async sendMessage(chat_id: number, sender_id: number, message_text: string) {
    return this.prisma.$transaction(async (tx) => {
      const message = await tx.messages.create({
        data: {
          chat_id: chat_id,
          sender_id: sender_id,
          message_text: message_text
        },
      });
      await tx.chats.update({
        where: { chat_id: chat_id },
        data: { 
          updated_at: new Date()
        }
      });
      return message;
    });
  }

  async deleteMessage(message_id: number, sender_id: number) {
    const message = await this.prisma.messages.findFirst({
      where: {
        message_id: message_id,
        sender_id: sender_id,
      },
    });
    if (!message) return null;
    return await this.prisma.$transaction(async (tx) => {
      if (message.send_post_id) {
        await tx.posts.update({
          where: { post_id: message.send_post_id },
          data: {
            send_count: { decrement: 1 }
          }
        });
      }
      await tx.messages.delete({
        where: { message_id: message_id },
      });
      return message;
    });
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

  async sharePost(sender_id: number, recipient_ids: number[], post_id: number) {
    const results: any[] = [];
    await this.prisma.posts.update({
      where: { post_id: post_id },
      data: {
        send_count: {
          increment: recipient_ids.length
        }
      }
    }); 
    for (const recipient_id of recipient_ids) {
      const message = await this.prisma.$transaction(async (tx) => {
        let chat = await tx.chats.findFirst({
          where: {
            AND: [
              { chat_participants: { some: { user_id: sender_id } } },
              { chat_participants: { some: { user_id: recipient_id } } },
            ]
          }
        });
        if (!chat) {
          chat = await tx.chats.create({ data: {} });
          await tx.chat_participants.createMany({
            data: [
              { chat_id: chat.chat_id, user_id: sender_id },
              { chat_id: chat.chat_id, user_id: recipient_id },
            ],
          });
        } else {
          await tx.chats.update({
            where: { chat_id: chat.chat_id },
            data: { updated_at: new Date() }
          });
        }
        const post = await tx.posts.findUnique({
          where: { post_id: post_id },
          select: { author_id: true },
        });
        if (post && post.author_id !== BigInt(sender_id)) {
          const settings = await tx.notification_settings.findFirst({
            where: { notification_setting_user_id: post.author_id },
          });
          if (settings && settings.share) {
            await tx.notifications.create({
              data: {
                recipient_user_id: post.author_id,
                sender_user_id: sender_id,
                type: 'Shared',
                entity_id: post_id,
                is_read: false,
              },
            });
          }
        }
        return await tx.messages.create({
          data: {
            chat_id: chat.chat_id,
            sender_id: sender_id,
            send_post_id: post_id
          },
        });
      });
      results.push(message);
    }
    return results;
  }
}
