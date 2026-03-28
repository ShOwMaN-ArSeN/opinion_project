import { Controller, Get, Post, Body, Request, UseGuards, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}
  
  @UseGuards(AuthGuard)
  @Get('verify_user')
  async verifyUser(@Request() req) {
    return this.usersService.verifyUser(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    return this.usersService.getProfile(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('about_profile')
  async aboutProfile(@Request() req) {
    return this.usersService.aboutProfile(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('user_posts')
  async userPosts(@Request() req) {
    return this.usersService.userPosts(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('user_reposts')
  async userReposts(@Request() req) {
    return this.usersService.userReposts(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('user_followers')
  async userFollowers(@Request() req) {
    return this.usersService.userFollowers(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('user_following')
  async userFollowing(@Request() req) {
    return this.usersService.userFollowing(req.user.sub);
  }





  @Post('user_by_email')
  getUserByEmail(@Body('email') email: string) {
    return this.usersService.getUserByEmail(email);
  }

  @Post('create_user')
  createUser(@Body('name') name: string, @Body('user_name') user_name: string, @Body('email') email: string, @Body('password_hash') password_hash: string) {
    return this.usersService.createUser(name, user_name, email, password_hash);
  }

  @UseGuards(AuthGuard)
  @Delete('delete_account')
  deleteAccount(@Request() req) {
    return this.usersService.deleteAccount(req.user.sub);
  }
}

