import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OpinionModule } from './opinion/opinion.module';
import { ServeStaticModule } from '@nestjs/serve-static'

@Module({
  imports: [OpinionModule, ServeStaticModule.forRoot({rootPath: 'A:/Opinion/Backend/photo', serveRoot: '/photo'})],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
