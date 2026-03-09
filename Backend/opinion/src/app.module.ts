import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OpinionModule } from './opinion/opinion.module';

@Module({
  imports: [OpinionModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
