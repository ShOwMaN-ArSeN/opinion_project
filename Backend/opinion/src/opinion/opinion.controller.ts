import { Controller, Get, Post, Query } from '@nestjs/common';
import { OpinionService } from './opinion.service';

@Controller('opinion')
export class OpinionController {
  constructor(private readonly opinionService: OpinionService) {}

  @Get('users')
  getAllUsers(){
    return this.opinionService.getAllUsers();
  }

  @Get('feeds')
  getFeeds(@Query('userId') userId: string, @Query('cursor') cursor?: string) {
    return this.opinionService.Feeds(Number(userId), cursor ? Number(cursor) : undefined);
  }

}
