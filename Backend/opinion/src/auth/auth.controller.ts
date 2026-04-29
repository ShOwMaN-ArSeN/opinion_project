import { Body, Controller, Post, Get, Request, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('sign_in')
  signIn(@Body('email') email: string, @Body('pass') pass: string, @Body('push_token') push_token: string) {
    return this.authService.signIn(email, pass, push_token);
  }

  @Post('sign_up')
  signUp(@Body('name') name: string, @Body('email') email: string, @Body('pass') pass: string) {
    return this.authService.signUp(name, email, pass);
  }

  @Post('log_out')
  logOut(@Body('refresh_token') refresh_token: string, @Body('push_token') push_token: string) {
    return this.authService.logOut(refresh_token, push_token);
  }

  @Post('refresh')
  refreshTokens(@Body('refresh_token') refresh_token: string) {
    return this.authService.refreshTokens(refresh_token);
  }

  @Post('reset_code')
  resetCode(@Body('email') email: string) {
    return this.authService.resetCode(email);
  }

  @Post('check_code')
  checkCode(@Body('code') code: string) {
    return this.authService.checkCode(code);
  }

  @Post('reset_password')
  resetPassword(@Body('email') email: string, @Body('pass') pass: string, @Body('code') code: string) {
    return this.authService.resetPassword(email, pass, code);
  }
}
