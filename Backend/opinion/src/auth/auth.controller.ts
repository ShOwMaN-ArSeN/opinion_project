import { Body, Controller, Post, Get, Request, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('sign_in')
  signIn(@Body('email') email: string, @Body('pass') pass: string) {
    return this.authService.signIn(email, pass);
  }

  @Post('sign_up')
  signUp(@Body('name') name: string, @Body('email') email: string, @Body('pass') pass: string) {
    return this.authService.signUp(name, email, pass);
  }
  
}
