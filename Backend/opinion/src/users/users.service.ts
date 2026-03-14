import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma:PrismaService){}
  
  async getProfile(user_id: number) {
    const user = await this.prisma.users.findUnique({
      where: { user_id },
      select: {
        user_id: true,
        name: true,
        user_name: true,
        biography: true,
        avatar_url: true,
        based_in: true,
        followers_count: true,
        following_count: true,
        created_at: true
      }
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async getUserByEmail(email: string) {
    const user = await this.prisma.users.findUnique({
      where: { email }
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async createUser(name: string, user_name: string, email: string, password_hash: string) {
    const user = await this.prisma.users.create({
      data: {
        name,
        user_name,
        email: email.trim(),
        password_hash,
      }
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const { password_hash: _, ...result } = user;
    return result;
  }

}
