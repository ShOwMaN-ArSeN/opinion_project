import { Controller, Get, Post } from '@nestjs/common';
import { OpinionService } from './opinion.service';

@Controller('opinion')
export class OpinionController {
  constructor(private readonly opinionService: OpinionService) {}

  @Get('users')
  getAllUsers(){
    return this.opinionService.getAllUsers();
  }

  @Get('feeds')
  getAllPosts(){
    return this.opinionService.Feeds();
  }


}
