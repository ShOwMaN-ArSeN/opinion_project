import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OpinionModule } from './opinion/opinion.module';
import { ServeStaticModule } from '@nestjs/serve-static'
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ChatModule } from './chat/chat.module';
import { NotificationModule } from './notification/notification.module';

@Module({
  imports: [OpinionModule, ServeStaticModule.forRoot({rootPath: 'A:/Opinion/Backend/photo', serveRoot: '/photo'}), AuthModule, UsersModule, ChatModule, NotificationModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
