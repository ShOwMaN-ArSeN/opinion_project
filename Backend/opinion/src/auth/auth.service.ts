import { Injectable, UnauthorizedException, ConflictException, BadRequestException  } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService, private jwtService: JwtService) {}

  async signIn(email: string, pass: string): Promise<{ access_token: string }> {
    const user = await this.usersService.getUserByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid email');
    }
    const isPasswordValid = await bcrypt.compare(pass, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }
    const payload = { sub: user.user_id, email: user.email };
    return{
      access_token: await this.jwtService.signAsync(payload),
    } 
  }

  async signUp(name: string, email: string, pass: string){
    const isEmailValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!isEmailValid) {
      throw new BadRequestException('Invalid email');
    }
    const user = await this.usersService.getUserByEmail(email);
    if (user) {
      throw new ConflictException('User with this email already exists');
    }
    const randomUsername = email.split('@')[0] + Math.floor(Math.random() * 10000);
    const passwordHash = await bcrypt.hash(pass, 10);
    const newUser = await this.usersService.createUser(name, randomUsername, email, passwordHash);
    return newUser;
  }
}
