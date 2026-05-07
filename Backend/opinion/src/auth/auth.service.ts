import { Injectable, UnauthorizedException, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma.service';
import { jwtConstants } from './constants';
import * as nodemailer from 'nodemailer';

@Injectable()
export class AuthService {
  private transporter: nodemailer.Transporter;
  constructor(private usersService: UsersService, private jwtService: JwtService, private readonly prisma:PrismaService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'kpetrusov62@gmail.com',
        pass: 'lnpvbkxzycqltjcp',
      },
    });
  }

  private async sendResetCode(email: string, code: string) {
    try {
      await this.transporter.sendMail({
        from: 'Opinion',
        to: email,
        subject: 'Code to reset password',
        html: `<p>Your code: ${code}. Code valid 10 min.</p>`,
      });
    } catch (error) {
      console.error(error);
    }
  }

  async signIn(email: string, pass: string, push_token: string): Promise<{ access_token: string, refresh_token: string, user_id: number }> {
    const user = await this.prisma.users.findUnique({
      where: { email },
      select: { user_id: true, email: true, password_hash: true } 
    });
    if (!user || !(await bcrypt.compare(pass, user.password_hash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const payload = { sub: user.user_id, email: user.email };
    const access_token = await this.jwtService.signAsync(payload);
    const refresh_token = await this.jwtService.signAsync(payload, {
      secret: jwtConstants.refresh_secret,
      expiresIn: '7d',
    });
    const refresh_token_hash = await bcrypt.hash(refresh_token, 10);
    await this.prisma.$transaction(async (tx) => {
      await tx.refresh_tokens.create({
        data: {
          token_hash: refresh_token_hash,
          expire: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          user_id: user.user_id,
        },
      });
      if (push_token) {
        await tx.user_push_tokens.upsert({
          where: { push_token: push_token },
          update: { push_token_user_id: user.user_id },
          create: {
            push_token: push_token,
            push_token_user_id: user.user_id,
          },
        });
      }
    });
    return{
      access_token, refresh_token, user_id: Number(user.user_id)
    } 
  }

  async signUp(name: string, email: string, pass: string){
    const isEmailValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!isEmailValid.test(email)) {
      throw new BadRequestException('Invalid email');
    }
    const existingUser = await this.prisma.users.findUnique({
      where: { email },
      select: { user_id: true } 
    });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const randomUsername = email.split('@')[0] + Math.floor(Math.random() * 10000);
    const passwordHash = await bcrypt.hash(pass, 10);
    return this.prisma.$transaction(async (tx) => {
      const newUser = await tx.users.create({
        data: {
          name,
          user_name: randomUsername,
          email,
          password_hash: passwordHash,
        },
      });
      await tx.notification_settings.create({
        data: {
          notification_setting_user_id: newUser.user_id,
        },
      });
      return newUser;
    });
  }

  async logOut(refresh_token: string, push_token: string){
    if (push_token) {
      await this.prisma.user_push_tokens.deleteMany({
        where: { push_token: push_token },
      });
    }
    const tokens = await this.prisma.refresh_tokens.findMany();
    for (const token of tokens) {
      if (await bcrypt.compare(refresh_token, token.token_hash)) {
        await this.prisma.refresh_tokens.deleteMany({
          where: { refresh_token_id: token.refresh_token_id }
        });
        return { message: 'Log out' };
      }
    }
    throw new NotFoundException('Token not found');
  }

  async refreshTokens(refresh_token: string): Promise<{ access_token: string, refresh_token: string, user_id: number }> {
    const tokens = await this.prisma.refresh_tokens.findMany({
      include: {
        users: true
      }
    });
    let validToken: any = null;
    for (const token of tokens) {
      if (await bcrypt.compare(refresh_token, token.token_hash)) {
        validToken = token;
        break;
      }
    }
    if (!validToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    if (validToken.expire < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }
    await this.prisma.refresh_tokens.delete({
      where: { refresh_token_id: validToken.refresh_token_id }
    });
    const payload = { sub: validToken.user_id, email: validToken.users.email };
    const new_access_token = await this.jwtService.signAsync(payload);
    const new_refresh_token = await this.jwtService.signAsync(payload, {
      secret: jwtConstants.refresh_secret,
      expiresIn: '7d',
    });
    const new_refresh_token_hash = await bcrypt.hash(new_refresh_token, 10);
    await this.prisma.refresh_tokens.create({
      data: {
        token_hash: new_refresh_token_hash,
        expire: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        user_id: validToken.user_id,
      },
    });
    return {
      access_token: new_access_token, refresh_token: new_refresh_token, user_id: validToken.user_id
    };
  }

  async resetCode(email: string) {
    const user = await this.prisma.users.findUnique({ 
      where: { email } 
    });
    if (!user) throw new NotFoundException('User with this email not found');
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await this.prisma.password_resets.create({
      data: { 
        email, 
        code, 
        expires_at: expiresAt
      }
    });
    await this.sendResetCode(email, code);
    return { success: true };
  }

  async checkCode(code: string) {
    const resetCode = await this.prisma.password_resets.findFirst({
      where: { code },
    });
    if (!resetCode) {
      throw new BadRequestException('Invalid code');
    }
    const isExpired = new Date() > resetCode.expires_at;
    if (isExpired) {
      throw new BadRequestException('Code has expired');
    }
    return { success: true, email: resetCode.email };
  }

  async resetPassword(email: string, pass: string, code: string){
    const user = await this.usersService.getUserByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid email');
    }
    const resetCode = await this.prisma.password_resets.findFirst({
      where: { code },
    });
    if (!resetCode) {
      throw new BadRequestException('Invalid code');
    }
    const isExpired = new Date() > resetCode.expires_at;
    if (isExpired) {
      throw new BadRequestException('Code has expired');
    }
    const newpasswordHash = await bcrypt.hash(pass, 10);
    return this.prisma.$transaction(async (tx) => {
      const updatedUser = await tx.users.update({
        where: { email: email },
        data: {
          password_hash: newpasswordHash,
        },
      });
      await tx.password_resets.deleteMany({
        where: { email: email },
      });
      return { success: true };
    });
  }
}
