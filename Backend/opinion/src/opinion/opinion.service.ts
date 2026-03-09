import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { NullTypes } from '@prisma/client/runtime/index-browser';

@Injectable()
export class OpinionService {
  constructor(private readonly prisma:PrismaService){}

  async getAllUsers() {
    const users = await this.prisma.users.findMany();
    return users;
  }

  async Feeds() {
    return await this.prisma.posts.findMany({
      where: {
        AND: [
          {parent_id: null},
          {root_id: null}
      ]},
      include: {
        media: true,
        users: {
          select: {
            user_name: true,
            avatar_url: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });
  }

}
