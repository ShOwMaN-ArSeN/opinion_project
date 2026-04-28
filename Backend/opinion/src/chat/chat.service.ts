import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService, private readonly notification: NotificationService) {}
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
      const recipient = await tx.chat_participants.findFirst({
        where: {
          chat_id: chat_id,
          user_id: { not: sender_id }
        }
      });
      if (recipient) {
        const settings = await tx.notification_settings.findFirst({
          where: { notification_setting_user_id: recipient.user_id },
        });
        if (settings && settings.message) {
          await tx.notifications.create({
            data: {
              recipient_user_id: recipient.user_id,
              sender_user_id: sender_id,
              type: 'Message',
              entity_id: null,
              is_read: false,
            },
          });
          const sender = await tx.users.findUnique({
            where: { user_id: sender_id },
            select: { user_name: true, avatar_url: true }
          });
          if (sender) {
            await this.notification.sendPush(
              Number(recipient.user_id), 
              `New message from ${sender.user_name}`, 
              message_text,
            );
          }
        }
      }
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
      const settings = await tx.notification_settings.findFirst({
        where: { notification_setting_user_id: recipient_id },
      });
      if (settings && settings.message) { 
        await tx.notifications.create({
          data: {
            recipient_user_id: recipient_id,
            sender_user_id: sender_id,
            type: 'Message',
            entity_id: null,
            is_read: false,
          },
        });
        const sender = await tx.users.findUnique({
          where: { user_id: sender_id },
          select: { user_name: true, avatar_url: true }
        });
        if (sender) {
          await this.notification.sendPush(
            recipient_id, 
            `New message from ${sender.user_name}`, 
            message_text,
          );
        }
      }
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
    const post = await this.prisma.posts.findUnique({
      where: { post_id },
      select: { author_id: true }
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
        if (post && post.author_id !== BigInt(sender_id) && recipient_id === recipient_ids[0]) {
          const settings_share = await tx.notification_settings.findFirst({
            where: { notification_setting_user_id: post.author_id },
          });
          if (settings_share && settings_share.share) {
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
        if (sender_id !== recipient_id) {
          const settings_message = await tx.notification_settings.findFirst({
            where: { notification_setting_user_id: recipient_id },
          });
          if (settings_message && settings_message.message) {
            await tx.notifications.create({
              data: {
                recipient_user_id: recipient_id,
                sender_user_id: sender_id,
                type: 'Message',
                entity_id: post_id,
                is_read: false,
              },
            });
          }
        }
        const newMessage = await tx.messages.create({
          data: {
            chat_id: chat.chat_id,
            sender_id: sender_id,
            send_post_id: post_id
          },
          include: {
            posts: {
              include: {
                media: true,
                users: {
                  select: {
                    user_name: true,
                    avatar_url: true,
                  }
                },
                likes: { where: { like_user_id: sender_id } },
                reposts: { where: { repost_user_id: sender_id } },
              }
            }
          }
        });
        if (newMessage.posts) {
          const formattedPost = {
            ...newMessage.posts,
            is_like: newMessage.posts.likes.length > 0,
            is_repost: newMessage.posts.reposts.length > 0,
            likes: undefined,
            reposts: undefined,
          };
        return {
          ...newMessage,
          post: formattedPost, 
          posts: undefined
        };
      }
      return newMessage;
    });
      results.push(message);
    }
    return results;
  }
}
