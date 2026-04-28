import { Controller, Get, Post, Body, Param, Request, UseGuards } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @UseGuards(AuthGuard)
  @Post('push_notification')
  async pushNotification(@Request() req, @Body('push_enabled') push_enabled: boolean, @Body('push_token') push_token: string) {
    return this.notificationService.pushNotification(req.user.sub, push_enabled, push_token);
  }

  @UseGuards(AuthGuard)
  @Get('notification_settings')
  async notificationSettings(@Request() req) {
    return this.notificationService.notificationSettings(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Post('update_notification_options')
  async updateNotificationOptions(@Request() req, @Body() data: any) {
    return this.notificationService.updateNotificationOptions(req.user.sub, data);
  }

  @UseGuards(AuthGuard)
  @Get('user_notifications')
  async userNotifications(@Request() req) {
    return this.notificationService.userNotifications(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Post('read_general_notifications')
  async readGeneralNotifications(@Request() req) {
    return this.notificationService.readGeneralNotifications(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Post('read_message_notifications/:sender_id')
  async readMessageNotifications(@Request() req, @Param('sender_id') sender_id: number) {
    return this.notificationService.readMessageNotifications(req.user.sub, sender_id);
  }

  @UseGuards(AuthGuard)
  @Get('unread')
  async unread(@Request() req) {
    return this.notificationService.unread(req.user.sub);
  }
}
