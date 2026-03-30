import { Controller, Get, Post, Body, Request, UseGuards, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';
import { UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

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
  @Get('info_add_post')
  async getInfoForAddPost(@Request() req) {
    return this.usersService.getInfoForAddPost(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('about_profile')
  async aboutProfile(@Request() req) {
    return this.usersService.aboutProfile(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('user_info')
  async userInfo(@Request() req) {
    return this.usersService.userInfo(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Post('update_user_info')
  @UseInterceptors(FileInterceptor('avatar', {
    storage: diskStorage({
      destination: '../photo',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '_' + Math.round(Math.random() * 1e7);
        const ext = extname(file.originalname);
        callback(null, `photo_${uniqueSuffix}${ext}`);
      },
    }),
  }))
  async updateUserInfo(@Request() req, @Body() body: any, @UploadedFile() file: Express.Multer.File) {
    const avatar_url = file ? `/photo/${file.filename}` : undefined;
    const privacy = body.is_private === 'true'; 
    return this.usersService.updateUserInfo(req.user.sub, body.name, body.user_name, body.biography, body.link, body.based_in, privacy, avatar_url);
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

  @UseGuards(AuthGuard)
  @Post('new_post')
  @UseInterceptors(FileInterceptor('images', {
    storage: diskStorage({
      destination: '../photo',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '_' + Math.round(Math.random() * 1e7);
        const ext = extname(file.originalname);
        callback(null, `photo_${uniqueSuffix}${ext}`);
      },
    }),
  }))
  async newPost(@Request() req, @Body() body: any, @UploadedFile() file: Express.Multer.File) {
    return this.usersService.newPost();
  }




  

  @Post('user_by_email')
  async getUserByEmail(@Body('email') email: string) {
    return this.usersService.getUserByEmail(email);
  }

  @Post('create_user')
  async createUser(@Body('name') name: string, @Body('user_name') user_name: string, @Body('email') email: string, @Body('password_hash') password_hash: string) {
    return this.usersService.createUser(name, user_name, email, password_hash);
  }

  @UseGuards(AuthGuard)
  @Delete('delete_account')
  async deleteAccount(@Request() req) {
    return this.usersService.deleteAccount(req.user.sub);
  }
}

