import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('sign_in')
  async signIn(@Body('email') email: string, @Body('pass') pass: string, @Body('push_token') push_token: string) {
    return await this.authService.signIn(email, pass, push_token);
  }

  @Post('sign_up')
  async signUp(@Body('name') name: string, @Body('email') email: string, @Body('pass') pass: string) {
    return await this.authService.signUp(name, email, pass);
  }

  @Post('log_out')
  async logOut(@Body('refresh_token') refresh_token: string, @Body('push_token') push_token: string) {
    return await this.authService.logOut(refresh_token, push_token);
  }

  @Post('refresh')
  async refreshTokens(@Body('refresh_token') refresh_token: string) {
    return await this.authService.refreshTokens(refresh_token);
  }

  @Post('reset_code')
  async resetCode(@Body('email') email: string) {
    return await this.authService.resetCode(email);
  }

  @Post('check_code')
  async checkCode(@Body('code') code: string) {
    return await this.authService.checkCode(code);
  }

  @Post('reset_password')
  async resetPassword(@Body('email') email: string, @Body('pass') pass: string, @Body('code') code: string) {
    return await this.authService.resetPassword(email, pass, code);
  }
}
