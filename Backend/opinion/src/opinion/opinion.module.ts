import { Module } from '@nestjs/common';
import { OpinionService } from './opinion.service';
import { OpinionController } from './opinion.controller';
import { PrismaService } from 'src/prisma.service';

@Module({
  controllers: [OpinionController],
  providers: [OpinionService, PrismaService],
})
export class OpinionModule {}
