import { Controller, Get, Post, Body, Param, Request, UseGuards, Delete, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';
import { UseInterceptors, UploadedFile, UploadedFiles } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FilesInterceptor } from '@nestjs/platform-express';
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
  async profile(@Request() req) {
    return this.usersService.profile(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('info_post')
  async getInfoForAddPost(@Request() req) {
    return this.usersService.getInfoForAddPost(req.user.sub);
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
  @Get('user_pending')
  async userPending(@Request() req) {
    return this.usersService.userPending(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Post('accept/:follower_id')
  accept(@Request() req, @Param('follower_id') follower_id: number) {
    return this.usersService.accept(req.user.sub, follower_id);
  }

  @UseGuards(AuthGuard)
  @Post('new_post')
  @UseInterceptors(FilesInterceptor('media', 10, {
    storage: diskStorage({
      destination: '../photo',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '_' + Math.round(Math.random() * 1e7);
        const ext = extname(file.originalname);
        callback(null, `media_${uniqueSuffix}${ext}`);
      },
    }),
  }))
  async newPost(@Request() req, @Body('content') content: string, @Body('sizes') sizesStr: string, @UploadedFiles() files: Express.Multer.File[]) {
    const sizes = JSON.parse(sizesStr || '[]');
    return this.usersService.newPost(req.user.sub, content, sizes, files);
  }

  @UseGuards(AuthGuard)
  @Post('edit_post/:post_id')
  @UseInterceptors(FilesInterceptor('media', 10, {
    storage: diskStorage({
      destination: '../photo',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '_' + Math.round(Math.random() * 1e7);
        const ext = extname(file.originalname);
        callback(null, `media_${uniqueSuffix}${ext}`);
      },
    }),
  }))
  async editPost(@Param('post_id') post_id: number, @Body('content') content: string, @Body('sizes') sizesStr: string, @UploadedFiles() files: Express.Multer.File[]) {
    const sizes = JSON.parse(sizesStr || '[]');
    return this.usersService.editPost(post_id, content, sizes, files);
  }

  @UseGuards(AuthGuard)
  @Delete('delete_post/:post_id')
  async deletePost(@Param('post_id') post_id: number) {
    return this.usersService.deletePost(post_id);
  }

  @UseGuards(AuthGuard)
  @Get('feeds')
  feeds(@Request() req, @Query('cursor') cursor?: string) {
    return this.usersService.feeds(req.user.sub, cursor ? Number(cursor) : undefined);
  }

  @UseGuards(AuthGuard)
  @Post('like/:post_id')
  like(@Request() req, @Param('post_id') post_id: number) {
    return this.usersService.like(req.user.sub, post_id);
  }

  @UseGuards(AuthGuard)
  @Get('liked')
  liked(@Request() req) {
    return this.usersService.liked(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Post('repost/:post_id')
  repost(@Request() req, @Param('post_id') post_id: number) {
    return this.usersService.repost(req.user.sub, post_id);
  }

  @UseGuards(AuthGuard)
  @Get('user_reposts')
  async userReposts(@Request() req) {
    return this.usersService.userReposts(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Post('save/:post_id')
  save(@Request() req, @Param('post_id') post_id: number) {
    return this.usersService.save(req.user.sub, post_id);
  }

  @UseGuards(AuthGuard)
  @Get('saved')
  saved(@Request() req) {
    return this.usersService.saved(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('following')
  following(@Request() req) {
    return this.usersService.following(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Post('follow/:following_id')
  follow(@Request() req, @Param('following_id') following_id: number) {
    return this.usersService.follow(req.user.sub, following_id);
  }

  @UseGuards(AuthGuard)
  @Get('suggestions')
  suggestions(@Request() req) {
    return this.usersService.suggestions(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('users_search')
  usersSearch(@Request() req, @Query('search') search: string) {
    return this.usersService.usersSearch(req.user.sub, search);
  }

  @UseGuards(AuthGuard)
  @Get('users_search_new_message')
  usersSearchNewMessage(@Request() req, @Query('search') search: string) {
    return this.usersService.usersSearchNewMessage(req.user.sub, search);
  }

  @UseGuards(AuthGuard)
  @Get('posts_search')
  postsSearch(@Request() req, @Query('search') search: string) {
    return this.usersService.postsSearch(req.user.sub, search);
  }

  @UseGuards(AuthGuard)
  @Get('visited_profile/:visited_user_id')
  async visitedProfile(@Request() req, @Param('visited_user_id') visited_user_id: number) {
    return this.usersService.visitedProfile(req.user.sub, visited_user_id);
  }

  @UseGuards(AuthGuard)
  @Get('visited_user_followers/:visited_user_id')
  async visitedUserFollowers(@Param('visited_user_id') visited_user_id: number) {
    return this.usersService.visitedUserFollowers(visited_user_id);
  }

  @UseGuards(AuthGuard)
  @Get('visited_user_following/:visited_user_id')
  async visitedUserFollowing(@Param('visited_user_id') visited_user_id: number) {
    return this.usersService.visitedUserFollowing(visited_user_id);
  }

  @UseGuards(AuthGuard)
  @Get('visited_user_posts/:visited_user_id')
  async visitedUserPosts(@Request() req, @Param('visited_user_id') visited_user_id: number) {
    return this.usersService.visitedUserPosts(req.user.sub, visited_user_id);
  }

  @UseGuards(AuthGuard)
  @Get('visited_user_replies/:visited_user_id')
  async visitedUserReplies(@Request() req, @Param('visited_user_id') visited_user_id: number) {
    return this.usersService.visitedUserReplies(req.user.sub, visited_user_id);
  }

  @UseGuards(AuthGuard)
  @Get('visited_user_reposts/:visited_user_id')
  async visitedUserReposts(@Request() req, @Param('visited_user_id') visited_user_id: number) {
    return this.usersService.visitedUserReposts(req.user.sub, visited_user_id);
  }

  @UseGuards(AuthGuard)
  @Get('replys_recent/:post_id')
  async repliesRecent(@Request() req, @Param('post_id') post_id: number) {
    return this.usersService.repliesRecent(req.user.sub, post_id);
  }

  @UseGuards(AuthGuard)
  @Get('replys_top/:post_id')
  async repliesTop(@Request() req, @Param('post_id') post_id: number) {
    return this.usersService.repliesTop(req.user.sub, post_id);
  }

  @UseGuards(AuthGuard)
  @Post('new_reply/:post_id')
  @UseInterceptors(FilesInterceptor('media', 10, {
    storage: diskStorage({
      destination: '../photo',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '_' + Math.round(Math.random() * 1e7);
        const ext = extname(file.originalname);
        callback(null, `media_${uniqueSuffix}${ext}`);
      },
    }),
  }))
  async newReply(@Request() req, @Param('post_id') post_id: number, @Body('content') content: string, @Body('sizes') sizesStr: string, @UploadedFiles() files: Express.Multer.File[]) {
    const sizes = JSON.parse(sizesStr || '[]');
    return this.usersService.newReply(req.user.sub, post_id, content, sizes, files);
  }

  @UseGuards(AuthGuard)
  @Get('user_replies')
  userReplies(@Request() req) {
    return this.usersService.userReplies(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('user_chats')
  userChats(@Request() req) {
    return this.usersService.userChats(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('get_chat_id/:user_two')
  getChatIdByParticipants(@Request() req, @Param('user_two') user_two: number) {
    return this.usersService.getChatIdByParticipants(req.user.sub, user_two);
  }

  @UseGuards(AuthGuard)
  @Delete('delete_chat/:chat_id')
  async deleteChat(@Param('chat_id') chat_id: number) {
    return this.usersService.deleteChat(chat_id);
  }

  @UseGuards(AuthGuard)
  @Get('chat_messages/:chat_id')
  chatMessages(@Request() req, @Param('chat_id') chat_id: number) {
    return this.usersService.chatMessages(req.user.sub, chat_id);
  }

  @UseGuards(AuthGuard)
  @Get('user_following_send')
  async userFollowingSend(@Request() req) {
    return this.usersService.userFollowingSend(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('get_post/:post_id')
  async getPostById(@Request() req, @Param('post_id') post_id: number) {
    return this.usersService.getPostById(req.user.sub, post_id);
  }

  @UseGuards(AuthGuard)
  @Post('block/:user_id')
  async block(@Request() req, @Param('user_id') user_id: number) {
    return this.usersService.block(req.user.sub, user_id);
  }

  @UseGuards(AuthGuard)
  @Get('blocks')
  async blocks(@Request() req) {
    return this.usersService.blocks(req.user.sub);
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

