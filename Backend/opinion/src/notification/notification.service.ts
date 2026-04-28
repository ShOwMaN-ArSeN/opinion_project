import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Expo } from 'expo-server-sdk';
const expo = new Expo();

@Injectable()
export class NotificationService {
  constructor(private readonly prisma:PrismaService){}

  async pushNotification(user_id: number, push_enabled: boolean, push_token: string | null) {
    console.log('Received:', { user_id, push_enabled, push_token });
    return this.prisma.$transaction(async (tx) => {
      await tx.notification_settings.updateMany({
        where: { notification_setting_user_id: user_id },
        data: { push_enabled: push_enabled },
      });
      if (push_token) {
      await tx.user_push_tokens.upsert({
        where: { push_token: push_token },
        update: { push_token_user_id: user_id },
        create: {
          push_token: push_token,
          push_token_user_id: user_id,
        },
      });
    }
    return { success: true };
    });
  }

  async notificationSettings(user_id: number) {
    const notificationSettings = await this.prisma.notification_settings.findMany({
      where: { notification_setting_user_id: user_id },
      select: {
        push_enabled: true,
        likes: true,
        repost: true,
        share: true,
        replies: true,
        message: true,
        new_follower: true,
        new_follow_request: true
      }
    });
    if (!notificationSettings) {
      throw new NotFoundException('Notification settings not found');
    }
    return notificationSettings;
  }

  async updateNotificationOptions(user_id: number, data: any) {
    return this.prisma.notification_settings.updateMany({
      where: { notification_setting_user_id: user_id },
      data: {
        likes: data.like === 'On',
        repost: data.repost === 'On',
        share: data.share === 'On',
        replies: data.replies === 'On',
        message: data.message === 'On',
        new_follower: data.newFollower === 'On',
        new_follow_request: data.newFollowRequest === 'On',
      },
    });
  }

  async userNotifications(user_id: number) {
    const user_notifications = await this.prisma.notifications.findMany({
      where: { 
        recipient_user_id: user_id,
        type: { not: 'Message' },
      },
      orderBy: { created_at: 'desc' },
      take: 100,
      include: {
        users_notifications_sender_user_idTousers: {
          select: {
            user_id: true,
            user_name: true,
            avatar_url: true,
          },
        },
      },
    });
    return user_notifications.map((item) => ({
      ...item,
      notification_id: item.notification_id.toString(),
      recipient_user_id: item.recipient_user_id.toString(),
      sender_user_id: item.sender_user_id.toString(),
      entity_id: item.entity_id ? item.entity_id.toString() : null,
    }));
  }

  async readMessageNotifications(user_id: number, sender_id: number) {
    await this.prisma.notifications.updateMany({
      where: {
        recipient_user_id: user_id,
        sender_user_id: sender_id,
        type: 'Message',
        is_read: false,
      },
      data: { is_read: true },
    });
    const hasOther = await this.prisma.notifications.findFirst({
      where: {
        recipient_user_id: user_id,
        type: 'Message',
        is_read: false,
      },
    });
    return { allRead: !hasOther };
  }

  async readGeneralNotifications(user_id: number) {
    return this.prisma.notifications.updateMany({
      where: {
        recipient_user_id: user_id,
        type: { not: 'Message' },
        is_read: false,
      },
      data: { is_read: true },
    });
  }

  async unread(user_id: number) {
    const messagesUnread = await this.prisma.notifications.findFirst({
      where: {
        recipient_user_id: user_id,
        type: 'Message',
        is_read: false,
      },
      select: { notification_id: true }
    });
    return {
      messages: messagesUnread ? 1 : 0,
    };
  }

  async sendPush(recipient_id: number, title: string, body: string) {
    const settings = await this.prisma.notification_settings.findFirst({
      where: { notification_setting_user_id: recipient_id },
    });
    if (!settings || !settings.push_enabled) return;
    const tokens = await this.prisma.user_push_tokens.findMany({
      where: { push_token_user_id: recipient_id },
    });
    if (tokens.length === 0) return;
    const messages = tokens
      .filter(t => Expo.isExpoPushToken(t.push_token))
      .map(t => ({
        to: t.push_token,
        sound: 'default',
        title,
        body
      }));
    const chunks = expo.chunkPushNotifications(messages);
    for (const chunk of chunks) {
      try {
        await expo.sendPushNotificationsAsync(chunk);
      } catch (error) {
        console.error(error);
      }
    }
  }
}