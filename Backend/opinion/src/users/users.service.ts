import { Injectable, NotFoundException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma:PrismaService){}

  private getMediaType(mimetype: string): string {
    if (mimetype.startsWith('image/')) return 'photo';
    if (mimetype.startsWith('video/')) return 'video';
    if (mimetype === 'image/gif') return 'gif';
    return 'photo';
  }
  
  async verifyUser(user_id: number) {
    const activeSession = await this.prisma.refresh_tokens.findFirst({
      where: {
        user_id: user_id,
        expire: { gt: new Date() }
      },
      select: { 
        refresh_token_id: true 
      }
    });
    if (!activeSession) {
      throw new UnauthorizedException('No active sessions found');
    }
    return { status: 'active', user_id: user_id };
  }

  async profile(user_id: number) {
    const user = await this.prisma.users.findUnique({
      where: { user_id },
      select: {
        user_id: true,
        name: true,
        user_name: true,
        biography: true,
        link: true,
        avatar_url: true,
        is_private: true,
        followers_count: true,
        based_in: true,
        created_at: true
      }
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async getInfoForAddPost(user_id: number) {
    const user = await this.prisma.users.findUnique({
      where: { user_id },
      select: {
        user_name: true,
        avatar_url: true,
      }
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateUserInfo(user_id: number, name: string, user_name: string, biography: string, link: string, based_in: string, is_private: boolean, avatar_url?: string) {
    const data: any = { name, user_name, biography, link, based_in, is_private, updated_at: new Date() };
    if (avatar_url) {
      data.avatar_url = avatar_url;
    }
    const user = await this.prisma.users.update({
      where: { user_id },
      data: data,
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async userPosts(user_id: number) {
    const posts = await this.prisma.posts.findMany({
      where: {
        AND: [
          { parent_id: null },
          // { root_id: null },
          { author_id: user_id } 
      ]},
      include: {
        media: true,
        saved: {
          where: { saved_user_id: user_id }
        },
        likes: {
          where: { like_user_id: user_id }
        },
        reposts: {
          where: { repost_user_id: user_id }
        },
        users: {
          select: {
            user_name: true,
            avatar_url: true
          }
        }
      },
      orderBy: [
        { created_at: 'desc' },
        { post_id: 'desc' }
      ]
    });

    return posts.map(post => {
      return {
        ...post,
        post_id: post.post_id,
        is_repost: post.reposts.length > 0,
        reposts: undefined,
        is_like: post.likes.length > 0,
        likes: undefined,
        is_saved: post.saved.length > 0,
        saved: undefined
      };
    });
  }

  async userFollowers(user_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      const followers = await tx.follows.findMany({
        where: { 
          following_id: user_id,
          status: 'accepted'
        },
        select: {
          follow_id: true, 
          users_follows_follower_idTousers: {
            select: {
              user_id: true,
              name: true,
              user_name: true,
              avatar_url: true,
              follows_follows_following_idTousers: {
                where: { follower_id: user_id },
                select: { follow_id: true }
              }
            }
          }
        },
        orderBy: { created_at: 'desc' }
      });
      const followers_count = await tx.users.findUnique({
        where: { user_id: user_id },
        select: { followers_count: true }
      });
      return {
        followers_count: followers_count?.followers_count,
        list: followers.map(item => ({
          ...item,
          users_follows_follower_idTousers: {
            ...item.users_follows_follower_idTousers,
            is_following: (item.users_follows_follower_idTousers.follows_follows_following_idTousers as any).length > 0
          }
        }))
      }
    });
  }

  async userFollowing(user_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      const followings = await tx.follows.findMany({
        where: { 
          follower_id: user_id,
          status: 'accepted'
        },
        select: {
          follow_id: true,
          users_follows_following_idTousers: {
            select: {
              user_id: true,
              name: true,
              user_name: true,
              avatar_url: true,
            }
          }
        },
        orderBy: { created_at: 'desc' }
      });
      const following_count = await tx.users.findUnique({
        where: { user_id: user_id },
        select: { following_count: true }
      });
      return {
        following_count: following_count?.following_count,
        list: followings.map(item => ({
          ...item,
          users_follows_following_idTousers: {
            ...item.users_follows_following_idTousers,
            is_following: true
          }
        }))
      }
    });
  }

  async userPending(user_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      const pendings = await tx.follows.findMany({
        where: { 
          following_id: user_id,
          status: 'pending'
        },
        select: {
          follow_id: true,
          users_follows_follower_idTousers: { 
            select: {
              user_id: true,
              name: true,
              user_name: true,
              avatar_url: true,
            }
          }
        },
        orderBy: { created_at: 'desc' }
      });
      const pending_count = await tx.users.findUnique({
        where: { user_id: user_id },
        select: { pending_count: true }
      });
      return {
        pending_count: pending_count?.pending_count,
        list: pendings.map(item => ({
          ...item
        }))
      }
    });
  }

  async accept(user_id: number, follower_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      await tx.follows.update({
        where: {
          follower_id_following_id: { 
            follower_id: follower_id, 
            following_id: user_id 
          }
        },
        data: { status: 'accepted' }
      });
      await tx.users.update({
        where: { user_id: user_id },
        data: {
          pending_count: { decrement: 1 },
          followers_count: { increment: 1 }
        }
      });
      await tx.users.update({
        where: { user_id: follower_id },
        data: {
          following_count: { increment: 1 }
        }
      });

      return { 'accept': true };
    });
  }

  async newPost(user_id: number, content: string, sizes: any[], files?: Express.Multer.File[]) {
    const post = await this.prisma.posts.create({
      data: {
        author_id: user_id,
        parent_id: null,
        // root_id: null,
        content: content,
      }
    });
    
    if (!post) {
      throw new NotFoundException('Post not created');
    }

    if (files) {
      const mediaData = files.map((file, index) => {
        const width = sizes[index]?.w;
        const height = sizes[index]?.h;
        return {
          media_post_id: post.post_id,
          media_url: `/photo/${file.filename}`,
          media_type: this.getMediaType(file.mimetype),
          width: width,
          height: height,
        };
      });

      await this.prisma.media.createMany({
        data: mediaData,
      });
    }
    return post;
  }

  async editPost(post_id: number, content: string, sizes: any[], files?: Express.Multer.File[]) {
    const post = await this.prisma.posts.update({
      where: { post_id },
      data: {
        content: content,
        updated_at: new Date()
      }
    });
    
    if (!post) {
      throw new NotFoundException('Post not created');
    }

    if (files) {
      await this.prisma.media.deleteMany({
        where: { media_post_id: post_id },
      });
      const mediaData = files.map((file, index) => {
        const width = sizes[index]?.w;
        const height = sizes[index]?.h;
        return {
          media_post_id: post.post_id,
          media_url: `/photo/${file.filename}`,
          media_type: this.getMediaType(file.mimetype),
          width: width,
          height: height,
        };
      });

      await this.prisma.media.createMany({
        data: mediaData,
      });
    }
    return post;
  }

  async deletePost(post_id: number) {
    const postToDelete = await this.prisma.posts.findUnique({
      where: { post_id },
      select: { parent_id: true }
    });
    if (!postToDelete) {
      throw new NotFoundException('Post not found');
    }
    await this.prisma.posts.delete({
      where: { post_id },
    });
    if (postToDelete.parent_id) {
      await this.prisma.posts.update({
        where: { post_id: postToDelete.parent_id },
        data: {
          replies_count: {
            decrement: 1
          }
        }
      });
    }
    return { 
      status: 'deleted', 
      parent_id: postToDelete.parent_id
    };
  }

  async feeds(user_id: number, cursor?: number) {
    const posts = await this.prisma.posts.findMany({
      where: {
        AND: [
          {parent_id: null},
          {NOT: { author_id: user_id } },
          {users: { is_private: false } },
          {
          users: {
            blocks_blocks_blocked_idTousers: {
              none: { blocker_id: user_id }
            },
            blocks_blocks_blocker_idTousers: {
              none: { blocked_id: user_id }
            }
          }
        }
      ]},
      take: 3,
      ...(cursor && {
        skip: 1,
        cursor: {
          post_id: cursor
        }
      }),
      include: {
        media: true,
        likes: {
          where: { like_user_id: user_id }
        },
        saved: {
          where: { saved_user_id: user_id }
        },
        reposts: {
          where: { repost_user_id: user_id }
        },
        users: {
          select: {
            user_name: true,
            avatar_url: true
          }
        }
      },
      orderBy: [
        { created_at: 'desc' },
        { post_id: 'desc' }
      ]
    });

    return posts.map(post => ({
      ...post,
      is_like: post.likes.length > 0,
      likes: undefined,
      is_repost: post.reposts.length > 0,
      reposts: undefined,
      is_saved: post.saved.length > 0,
      saved: undefined
    }));
  }

  async like(user_id: number, post_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      const existingLike = await tx.likes.findFirst({
        where: { like_user_id: user_id, like_post_id: post_id },
      });

      if (existingLike) {
        await tx.likes.delete({
          where: { like_id: existingLike.like_id },
        });
        await tx.posts.update({
          where: { post_id: post_id },
          data: { likes_count: { decrement: 1 } },
        });
        return { liked: false };
      } else {
        await tx.likes.create({
          data: { like_user_id: user_id, like_post_id: post_id},
        });
        await tx.posts.update({
          where: { post_id: post_id },
          data: { likes_count: { increment: 1 } },
        });
        
        const post = await tx.posts.findUnique({
          where: { post_id: post_id },
          select: { author_id: true },
        });
        if (post && post.author_id !== BigInt(user_id)) {
          const settings = await tx.notification_settings.findFirst({
            where: { notification_setting_user_id: post.author_id },
          });
          if (settings && settings.likes) {
            await tx.notifications.create({
              data: {
                recipient_user_id: post.author_id,
                sender_user_id: user_id,
                type: 'Like',
                entity_id: post_id,
                is_read: false,
              },
            });
          }
        }
        return { liked: true };
      } 
    });
  }

  async liked(user_id: number) {
    const posts = await this.prisma.likes.findMany({
      where: { like_user_id: user_id },
      include: {
        posts: {
          include: {
            media: true,
            saved: {
              where: { saved_user_id: user_id }
            },
            reposts: {
              where: { repost_user_id: user_id }
            },
            users: {
              select: {
                user_name: true,
                avatar_url: true
              }
            }
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    return posts.map(post => {
      return {
        ...post.posts,
        like_id: post.like_id,
        is_like: true,
        is_repost: post.posts.reposts.length > 0,
        reposts: undefined,
        is_saved: post.posts.saved.length > 0,
        saved: undefined
      };
    });
  }

  async repost(user_id: number, post_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      const existingRepost = await tx.reposts.findFirst({
        where: { repost_user_id: user_id, repost_post_id: post_id },
      });

      if (existingRepost) {
        await tx.reposts.delete({
          where: { repost_id: existingRepost.repost_id },
        });
        await tx.posts.update({
          where: { post_id: post_id },
          data: { reposts_count: { decrement: 1 } },
        });
        return { reposted: false };
      } else {
        await tx.reposts.create({
          data: { repost_user_id: user_id, repost_post_id: post_id},
        });
        await tx.posts.update({
          where: { post_id: post_id },
          data: { reposts_count: { increment: 1 } },
        });

        const post = await tx.posts.findUnique({
          where: { post_id: post_id },
          select: { author_id: true },
        });
        if (post && post.author_id !== BigInt(user_id)) {
          const settings = await tx.notification_settings.findFirst({
            where: { notification_setting_user_id: post.author_id },
          });
          if (settings && settings.repost) {
            await tx.notifications.create({
              data: {
                recipient_user_id: post.author_id,
                sender_user_id: user_id,
                type: 'Repost',
                entity_id: post_id,
                is_read: false,
              },
            });
          }
        }
        return { reposted: true };
      } 
    });
  }

  async userReposts(user_id: number) {
    const posts =  await this.prisma.reposts.findMany({
      where: { repost_user_id: user_id },
      include: {
        posts: {
          include: {
            media: true,
            saved: {
              where: { saved_user_id: user_id }
            },
            likes: {
              where: { like_user_id: user_id }
            },
            users: {
              select: {
                user_name: true,
                avatar_url: true
              }
            }
          }
        }
      },
      orderBy: [
        { created_at: 'desc' }
      ]
    });

    return posts.map(post => {
      return {
        ...post.posts,
        repost_id: post.repost_id,
        author_id: post.posts.author_id,
        is_repost: true,
        is_like: post.posts.likes.length > 0,
        likes: undefined,
        is_saved: post.posts.saved.length > 0,
        saved: undefined
      };
    });
  }

  async save(user_id: number, post_id: number) {
    const existingSave = await this.prisma.saved.findFirst({
      where: { saved_user_id: user_id, saved_post_id: post_id },
    });

    if (existingSave) {
      await this.prisma.saved.delete({
        where: { saved_id: existingSave.saved_id },
      });
      return { saved: false };
    } else {
      await this.prisma.saved.create({
        data: { saved_user_id: user_id, saved_post_id: post_id},
      });
      return { saved: true };
    } 
  }

  async saved(user_id: number) {
    const posts = await this.prisma.saved.findMany({
      where: { saved_user_id: user_id },
      include: {
        posts: {
          include: {
            media: true,
            likes: {
              where: { like_user_id: user_id }
            },
            reposts: {
              where: { repost_user_id: user_id }
            },
            users: {
              select: {
                user_name: true,
                avatar_url: true
              }
            }
          }
        }
      },
      orderBy: { created_at: 'desc' },
    });

    return posts.map(post => {
      return {
        ...post.posts,
        saved_id: post.saved_id,
        is_saved: true,
        is_like: post.posts.likes.length > 0,
        likes: undefined,
        is_repost: post.posts.reposts.length > 0,
        reposts: undefined
      };
    });
  }

  async following(user_id: number) {
    const posts = await this.prisma.posts.findMany({
      where: {
        users: {
          follows_follows_following_idTousers: {
            some: {
              follower_id: user_id
            }
          }
        },
        parent_id: null
      },
      include: {
        media: true,
        users: {
          select: {
            user_name: true,
            avatar_url: true
          }
        },
        likes: {
          where: { like_user_id: user_id }
        },
        reposts: {
          where: { repost_user_id: user_id }
        },
        saved: {
          where: { saved_user_id: user_id }
        }
      },
      orderBy: { created_at: 'desc' },
    });

    return posts.map(post => {
      return {
        ...post,
        post_id: post.post_id,
        author_id: post.author_id,
        is_like: post.likes.length > 0,
        is_repost: post.reposts.length > 0,
        is_saved: post.saved.length > 0,
        likes: undefined,
        reposts: undefined,
        saved: undefined
      };
    });
  }

  async follow(follower_id: number, following_id: number) {
    if (Number(follower_id) === Number(following_id)) {
      throw new BadRequestException('You cannot follow yourself');
    }
    return await this.prisma.$transaction(async (tx) => {
      const existing = await tx.follows.findUnique({
        where: {
          follower_id_following_id: { follower_id, following_id }
        }
      });
      if (existing) {
        await tx.follows.delete({
          where: { follower_id_following_id: { follower_id, following_id } }
        });
        if (existing.status === 'accepted') {
          await tx.users.update({
            where: { user_id: follower_id },
            data: { following_count: { decrement: 1 } },
          });
          await tx.users.update({
            where: { user_id: following_id },
            data: { followers_count: { decrement: 1 } },
          });
        } else {
          await tx.users.update({
            where: { user_id: following_id },
            data: { pending_count: { decrement: 1 } },
          });
        }
        return { status: 'unfollowed' };
      }
      else {
        const chek_private = await tx.users.findUnique({
          where: { user_id: following_id },
          select: { is_private: true }
        });
        if (!chek_private) {
          throw new NotFoundException('User not found');
        }
        const status = chek_private.is_private ? 'pending' : 'accepted';
        await tx.follows.create({
          data: { follower_id, following_id, status: status },
        });
        if (chek_private.is_private) {
          await tx.users.update({
            where: { user_id: following_id },
            data: { pending_count: { increment: 1 } },
          });
          const settings = await tx.notification_settings.findFirst({
            where: { notification_setting_user_id: following_id },
          });
          if (settings && settings.new_follow_request) {
            await tx.notifications.create({
              data: {
                recipient_user_id: following_id,
                sender_user_id: follower_id,
                type: 'FollowRequest',
                entity_id: null,
                is_read: false,
              },
            });
          }
          return { status: 'pending' };
        } else {
          await tx.users.update({
            where: { user_id: follower_id },
            data: { following_count: { increment: 1 } },
          });
          await tx.users.update({
            where: { user_id: following_id },
            data: { followers_count: { increment: 1 } },
          });
          const settings = await tx.notification_settings.findFirst({
            where: { notification_setting_user_id: following_id },
          });
          if (settings && settings.new_follower) {
            await tx.notifications.create({
              data: {
                recipient_user_id: following_id,
                sender_user_id: follower_id,
                type: 'Follow',
                entity_id: null,
                is_read: false,
              },
            });
          }
        }
        return { status: 'accepted' };
      }
    });
  }

  async suggestions(user_id: number) {
    const suggestions = await this.prisma.users.findMany({
      where: {
        AND: [
          { user_id: { not: user_id } },
          { is_private: false },
          {
            follows_follows_following_idTousers: {
              none: {
                follower_id: user_id
              }
            }
          }
        ]
      },
      select: {
        user_id: true,
        name: true,
        user_name: true,
        avatar_url: true,
      },
      take: 10, 
    });

    if (!suggestions || suggestions.length === 0) {
      throw new NotFoundException('Suggestions not found');
    }

    return suggestions
      .sort(() => Math.random() - 0.5)
      .slice(0, 5)
      .map(user => ({
        user_id: user.user_id,
        name: user.name,
        user_name: user.user_name,
        avatar_url: user.avatar_url,
        is_following: false
      }));;
  }

  async usersSearch(user_id: number, query: string) {
    const users_search = await this.prisma.users.findMany({
      where: {
        user_id: { not: user_id },
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { user_name: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 10,
      select: {
        user_id: true,
        name: true,
        user_name: true,
        avatar_url: true,
      },
    });
    
    if (!users_search) {
      throw new NotFoundException('Users not found');
    }
    return users_search
  }

  async usersSearchNewMessage(user_id: number, query: string) {
    const users_search = await this.prisma.users.findMany({
      where: {
        user_id: { not: user_id },
        is_private: false,
        chat_participants: {
          none: {
            chats: {
              chat_participants: {
                some: {
                  user_id: user_id
                }
              }
            }
          }
        },
        blocks_blocks_blocked_idTousers: {
          none: { blocker_id: user_id }
        },
        blocks_blocks_blocker_idTousers: {
          none: { blocked_id: user_id }
        },
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { user_name: { contains: query, mode: 'insensitive' } },
        ],
      },
      select: {
        user_id: true,
        name: true,
        user_name: true,
        avatar_url: true,
      },
    });
    return users_search;
  }

  async postsSearch(user_id: number, query: string) {
    const posts_search = await this.prisma.posts.findMany({
      where: {
        author_id: { not: user_id },
        parent_id: null, 
        content: { contains: query, mode: 'insensitive' },
        users: { is_private: false }
      },
      take: 10, 
      include: {
        media: true,
        saved: {
          where: { saved_user_id: user_id }
        },
        likes: {
          where: { like_user_id: user_id }
        },
        reposts: {
          where: { repost_user_id: user_id }
        },
        users: {
          select: {
            user_name: true,
            avatar_url: true
          }
        }
      },
      orderBy: { created_at: 'desc' },
    });
    
    if (!posts_search) {
      throw new NotFoundException('Posts not found');
    }
    
    return posts_search.map(post => {
      return {
        ...post,
        post_id: post.post_id,
        is_repost: post.reposts.length > 0,
        reposts: undefined,
        is_like: post.likes.length > 0,
        likes: undefined,
        is_saved: post.saved.length > 0,
        saved: undefined
      };
    });
  }

  async visitedProfile(user_id: number, visited_user_id: number) {
    const visited_user = await this.prisma.users.findUnique({
      where: { user_id: visited_user_id },
      select: {
        user_id: true,
        name: true,
        user_name: true,
        biography: true,
        link: true,
        avatar_url: true,
        is_private: true,
        followers_count: true,
        based_in: true,
        created_at: true,
        follows_follows_following_idTousers: {
          where: { follower_id: user_id },
          select: { 
            follow_id: true,
            status: true,
          },
        },
        blocks_blocks_blocked_idTousers: {
          where: { blocker_id: user_id },
          select: { block_id: true }
        },
        blocks_blocks_blocker_idTousers: {
          where: { blocked_id: user_id },
          select: { block_id: true }
        }
      }
    });
    if (!visited_user) {
      throw new NotFoundException('User not found');
    }
    const follows = visited_user.follows_follows_following_idTousers;
    const { follows_follows_following_idTousers, blocks_blocks_blocked_idTousers, blocks_blocks_blocker_idTousers, ...userData } = visited_user;
    return {
      ...userData,
      follow_status: follows.length > 0 && follows[0].status,
      is_following: (follows_follows_following_idTousers as any[]).length > 0,
      is_blocked: (blocks_blocks_blocked_idTousers as any[]).length > 0,
      is_blocked_me: (blocks_blocks_blocker_idTousers as any[]).length > 0,
    };
  }

  async visitedUserFollowers(visited_user_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      const followers = await tx.follows.findMany({
        where: { 
          following_id: visited_user_id,
          status: 'accepted'
        },
        select: {
          follow_id: true, 
          users_follows_follower_idTousers: {
            select: {
              user_id: true,
              name: true,
              user_name: true,
              avatar_url: true
            }
          }
        },
        orderBy: { created_at: 'desc' }
      });
      const followers_count = await tx.users.findUnique({
        where: { user_id: visited_user_id },
        select: { followers_count: true }
      });
      return {
        followers_count: followers_count?.followers_count,
        list: followers.map(item => ({
          ...item
        }))
      }
    });
  }

  async visitedUserFollowing(visited_user_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      const followings = await tx.follows.findMany({
        where: { 
          follower_id: visited_user_id,
          status: 'accepted'
        },
        select: {
          follow_id: true,
          users_follows_following_idTousers: {
            select: {
              user_id: true,
              name: true,
              user_name: true,
              avatar_url: true,
            }
          }
        },
        orderBy: { created_at: 'desc' }
      });
      const following_count = await tx.users.findUnique({
        where: { user_id: visited_user_id },
        select: { following_count: true }
      });
      return {
        following_count: following_count?.following_count,
        list: followings.map(item => ({
          ...item
        }))
      }
    });
  }

  async visitedUserPosts(user_id: number, visited_user_id: number) {
    const posts = await this.prisma.posts.findMany({
      where: {
        AND: [
          { parent_id: null },
          { author_id: visited_user_id } 
      ]},
      include: {
        media: true,
        saved: {
          where: { saved_user_id: user_id }
        },
        likes: {
          where: { like_user_id: user_id }
        },
        reposts: {
          where: { repost_user_id: user_id }
        },
        users: {
          select: {
            user_name: true,
            avatar_url: true
          }
        }
      },
      orderBy: [
        { created_at: 'desc' },
        { post_id: 'desc' }
      ]
    });

    return posts.map(post => {
      return {
        ...post,
        post_id: post.post_id,
        is_repost: post.reposts.length > 0,
        reposts: undefined,
        is_like: post.likes.length > 0,
        likes: undefined,
        is_saved: post.saved.length > 0,
        saved: undefined
      };
    });
  }

  async visitedUserReplies(user_id: number, visited_user_id: number) {
    const posts = await this.prisma.posts.findMany({
      where: {
        AND: [
          { parent_id: { not: null } },
          // { root_id: null },
          { author_id: visited_user_id } 
      ]},
      include: {
        posts_posts_parent_idToposts: {
          include: {
            media: true,
            users: {
              select: {
                user_name: true,
                avatar_url: true
              }
            },
            likes: {
              where: { like_user_id: user_id }
            },
            reposts: {
              where: { repost_user_id: user_id }
            },
            saved: {
              where: { saved_user_id: user_id }
            },
          }
        },
        media: true,
        saved: {
          where: { saved_user_id: user_id }
        },
        likes: {
          where: { like_user_id: user_id }
        },
        reposts: {
          where: { repost_user_id: user_id }
        },
        users: {
          select: {
            user_name: true,
            avatar_url: true
          }
        }
      },
      orderBy: [
        { created_at: 'desc' },
        { post_id: 'desc' }
      ]
    });

     return posts.map(post => {
      const rootPost = post.posts_posts_parent_idToposts;
      const mappedRoot = rootPost ? {
        ...rootPost,
        is_like: rootPost.likes.length > 0,
        is_repost: rootPost.reposts.length > 0,
        is_saved: rootPost.saved.length > 0,
        likes: undefined,
        reposts: undefined,
        saved: undefined
      } : null;
      return {
        ...post,
        is_like: post.likes.length > 0,
        is_repost: post.reposts.length > 0,
        is_saved: post.saved.length > 0,
        posts_posts_parent_idToposts: mappedRoot,
        likes: undefined,
        reposts: undefined,
        saved: undefined
      };
    });
  }

  async visitedUserReposts(user_id: number, visited_user_id: number) {
    const posts =  await this.prisma.reposts.findMany({
      where: { repost_user_id: visited_user_id },
      include: {
        posts: {
          include: {
            media: true,
            saved: {
              where: { saved_user_id: user_id }
            },
            likes: {
              where: { like_user_id: user_id }
            },
            reposts: { where: { repost_user_id: user_id } },
            users: {
              select: {
                user_name: true,
                avatar_url: true
              }
            }
          }
        }
      },
      orderBy: [
        { created_at: 'desc' }
      ]
    });

    return posts.map(post => {
      return {
        ...post.posts,
        repost_id: post.repost_id,
        author_id: post.posts.author_id,
        is_repost: post.posts.reposts.length > 0,
        reposts: undefined,
        is_like: post.posts.likes.length > 0,
        likes: undefined,
        is_saved: post.posts.saved.length > 0,
        saved: undefined
      };
    });
  }

  async repliesRecent(user_id: number, post_id: number) {
    const posts = await this.prisma.posts.findMany({
      where: { parent_id: post_id },
      include: {
        posts_posts_parent_idToposts: {
          include: {
            media: true,
            users: {
              select: {
                user_name: true,
                avatar_url: true
              }
            },
            likes: {
              where: { like_user_id: user_id }
            },
            reposts: {
              where: { repost_user_id: user_id }
            },
            saved: {
              where: { saved_user_id: user_id }
            },
          }
        },
        media: true,
        likes: {
          where: { like_user_id: user_id }
        },
        saved: {
          where: { saved_user_id: user_id }
        },
        reposts: {
          where: { repost_user_id: user_id }
        },
        users: {
          select: {
            user_name: true,
            avatar_url: true,
          }
        }
      },
      orderBy: [
        { created_at: 'desc' }
      ]
    });
    return posts.map(post => {
      const rootPost = post.posts_posts_parent_idToposts;
      const mappedRoot = rootPost ? {
        ...rootPost,
        is_like: rootPost.likes.length > 0,
        is_repost: rootPost.reposts.length > 0,
        is_saved: rootPost.saved.length > 0,
        likes: undefined,
        reposts: undefined,
        saved: undefined
      } : null;
      return {
        ...post,
        is_like: post.likes.length > 0,
        is_repost: post.reposts.length > 0,
        is_saved: post.saved.length > 0,
        posts_posts_parent_idToposts: mappedRoot,
        likes: undefined,
        reposts: undefined,
        saved: undefined
      };
    });
  }

  async repliesTop(user_id: number, post_id: number) {
    const posts = await this.prisma.posts.findMany({
      where: { parent_id: post_id },
      include: {
        media: true,
        likes: {
          where: { like_user_id: user_id }
        },
        saved: {
          where: { saved_user_id: user_id }
        },
        reposts: {
          where: { repost_user_id: user_id }
        },
        users: {
          select: {
            user_name: true,
            avatar_url: true,
          }
        },
        _count: {
          select: { likes: true }
        }
      },
      orderBy: [
        { likes: { _count: 'desc' } }
      ]
    });

    return posts.map(post => ({
      ...post,
      is_like: post.likes.length > 0,
      likes: undefined,
      is_repost: post.reposts.length > 0,
      reposts: undefined,
      is_saved: post.saved.length > 0,
      saved: undefined
    }));
  }

  async newReply(user_id: number, post_id: number, content: string, sizes: any[], files?: Express.Multer.File[]) {
    return await this.prisma.$transaction(async (tx) => {
      const post = await tx.posts.create({
        data: {
          author_id: user_id,
          parent_id: post_id,
          content: content,
        }
      });
      if (!post) {
        throw new NotFoundException('Post not created');
      }
      await tx.posts.update({
        where: { post_id: post_id },
        data: { replies_count: { increment: 1 } },
      });
      const postRoot = await tx.posts.findUnique({
        where: { post_id: post_id },
        select: { author_id: true },
      });
      if (postRoot && postRoot.author_id !== BigInt(user_id)) {
        const settings = await tx.notification_settings.findFirst({
          where: { notification_setting_user_id: postRoot.author_id },
        });
        if (settings && settings.replies) {
          await tx.notifications.create({
            data: {
              recipient_user_id: postRoot.author_id,
              sender_user_id: user_id,
              type: 'Reply',
              entity_id: post_id,
              is_read: false,
            },
          });
        }
      }
      if (files) {
        const mediaData = files.map((file, index) => {
          const width = sizes[index]?.w;
          const height = sizes[index]?.h;
          return {
            media_post_id: post.post_id,
            media_url: `/photo/${file.filename}`,
            media_type: this.getMediaType(file.mimetype),
            width: width,
            height: height,
          };
        });
        await tx.media.createMany({
          data: mediaData,
        });
      }
      return post;
    });
  }

  async userReplies(user_id: number) {
    const userReplies = await this.prisma.posts.findMany({
      where: {
        author_id: user_id,
        parent_id: { not: null },
      },
      include: {
        posts_posts_parent_idToposts: {
          include: {
            media: true,
            users: {
              select: {
                user_name: true,
                avatar_url: true
              }
            },
            likes: {
              where: { like_user_id: user_id }
            },
            reposts: {
              where: { repost_user_id: user_id }
            },
            saved: {
              where: { saved_user_id: user_id }
            },
          }
        },
        media: true,
        users: {
          select: {
            user_name: true,
            avatar_url: true
          }
        }, 
        likes: {
          where: { like_user_id: user_id }
        },
        reposts: {
          where: { repost_user_id: user_id }
        },
        saved: {
          where: { saved_user_id: user_id }
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });
    return userReplies.map(post => {
      const rootPost = post.posts_posts_parent_idToposts;
      const mappedRoot = rootPost ? {
        ...rootPost,
        is_like: rootPost.likes.length > 0,
        is_repost: rootPost.reposts.length > 0,
        is_saved: rootPost.saved.length > 0,
        likes: undefined,
        reposts: undefined,
        saved: undefined
      } : null;
      return {
        ...post,
        is_like: post.likes.length > 0,
        is_repost: post.reposts.length > 0,
        is_saved: post.saved.length > 0,
        posts_posts_parent_idToposts: mappedRoot,
        likes: undefined,
        reposts: undefined,
        saved: undefined
      };
    });
  }

  async userChats(user_id: number) {
    const unreadMessages = await this.prisma.notifications.findMany({
      where: {
        recipient_user_id: user_id,
        type: 'Message',
        is_read: false,
      },
      select: { sender_user_id: true }
    });
    const unreadSenderIds = unreadMessages.map(n => Number(n.sender_user_id));
    const chats = await this.prisma.chats.findMany({
      where: {
        chat_participants: {
          some: { user_id: user_id }
        }
      },
      include: {
        chat_participants: {
          include: {
            users: {
              select: {
                user_id: true,
                name: true,
                user_name: true,
                avatar_url: true,
                blocks_blocks_blocked_idTousers: {
                  where: { blocker_id: user_id },
                  select: { block_id: true }
                },
                blocks_blocks_blocker_idTousers: {
                  where: { blocked_id: user_id },
                  select: { block_id: true }
                }
              }
            },
          }
        },
        messages: {
          orderBy: { created_at: 'desc' },
          take: 1,
        }
      },
      orderBy: {
        updated_at: 'desc'
      }
    });
    return chats.map(chat => {
      const interlocutor = chat.chat_participants.find(p => p.user_id !== BigInt(user_id))?.users;
      const lastMessage = chat.messages[0];
      const isUnread = unreadSenderIds.includes(Number(interlocutor?.user_id));
      let lastMessageText = lastMessage?.message_text;
      if (!lastMessageText && lastMessage?.send_post_id) {lastMessageText = "Post"}
      return {
        chat_id: chat.chat_id,
        user: {
          user_id: interlocutor?.user_id,
          name: interlocutor?.name,
          user_name: interlocutor?.user_name,
          avatar_url: interlocutor?.avatar_url,
        },
        lastMessageTime: chat.messages[0].created_at,
        lastMessage: lastMessageText,
        is_unread: isUnread,
        is_blocked: (interlocutor?.blocks_blocks_blocked_idTousers?.length || 0) > 0,
        is_blocked_me: (interlocutor?.blocks_blocks_blocker_idTousers?.length || 0) > 0,
      };
    });
  }

  async deleteChat(chat_id: number) {
    return await this.prisma.$transaction(async (tx) => {
      await tx.chat_participants.deleteMany({
        where: { chat_id: chat_id }
      });
      await tx.messages.deleteMany({
        where: { chat_id: chat_id }
      });
      const deletedChat = await tx.chats.delete({
        where: { chat_id: chat_id }
      });
      return deletedChat
    });
  }

  async chatMessages(user_id: number, chat_id: number) {
    const messages = await this.prisma.messages.findMany({
      where: { chat_id: chat_id },
      include: {
        posts: {
          include: {
            media: true,
            likes: {
              where: { like_user_id: user_id }
            },
            saved: {
              where: { saved_user_id: user_id }
            },
            reposts: {
              where: { repost_user_id: user_id }
            },
            users: {
              select: {
                user_name: true,
                avatar_url: true
              }
            }
          }
        }
      },
      orderBy: { created_at: 'desc' },
    });
    return messages.map((message) => {
      const result: any = {
        message_id: message.message_id,
        chat_id: message.chat_id,
        sender_id: message.sender_id,
        send_post_id: message.send_post_id,
        message_text: message.message_text,
        created_at: message.created_at,
        post: null
      };
      if (message.posts) {
        result.post = {
          ...message.posts,
          is_like: message.posts.likes.length > 0,
          is_repost: message.posts.reposts.length > 0,
          is_saved: message.posts.saved.length > 0,
          likes: undefined,
          reposts: undefined,
          saved: undefined,
        };
      }
      return result;
    });
  }

  async getChatIdByParticipants(user_one: number, user_two: number) {
    const chat = await this.prisma.chats.findFirst({
      where: {
        AND: [
          { chat_participants: { some: { user_id: user_one } } },
          { chat_participants: { some: { user_id: user_two } } }
        ]
      },
      include: {
        chat_participants: {
          where: {
            user_id: user_two
          },
          include: {
            users: {
              select: {
                user_id: true,
                name: true,
                user_name: true,
                avatar_url: true
              }
            }
          }
        }
      }
    });
    if (!chat) return null;
    return {
      chat_id: chat.chat_id,
      user: chat.chat_participants[0]?.users
    };
  }

  async userChatsSend(user_id: number) {
    const userChats = await this.prisma.chat_participants.findMany({
      where: { user_id: user_id },
      select: { chat_id: true }
    });
    const chatIds = userChats.map(c => c.chat_id);
    if (chatIds.length === 0) return [];
    const participants = await this.prisma.chat_participants.findMany({
      where: {
        chat_id: { in: chatIds },
        user_id: { not: user_id }
      },
      select: {
        users: {
          select: {
            user_id: true,
            name: true,
            user_name: true,
            avatar_url: true,
          }
        }
      }
    });
    return participants.map(item => item.users);
  }

  async getPostById(user_id: number, post_id: number) {
    const post = await this.prisma.posts.findUnique({
      where: { post_id: post_id },
      include: {
        media: true,
        users: {
          select: {
            user_name: true,
            avatar_url: true,
          }
        },
        likes: {
          where: { like_user_id: user_id }
        },
        reposts: {
          where: { repost_user_id: user_id }
        },
        saved: {
          where: { saved_user_id: user_id }
        },
      }
    });
    if (!post) throw new NotFoundException('Post not found');
    return {
      ...post,
      is_like: post.likes.length > 0,
      is_repost: post.reposts.length > 0,
      is_saved: post.saved.length > 0,
      likes: undefined,
      reposts: undefined,
      saved: undefined
    };
  }

  async block(blocker_id: number, blocked_id: number) {
    if (Number(blocker_id) === Number(blocked_id)) {
      throw new BadRequestException('You cannot block yourself');
    }
    return await this.prisma.$transaction(async (tx) => {
      const existingBlock = await tx.blocks.findUnique({
        where: {
          blocker_id_blocked_id: { blocker_id, blocked_id }
        }
      });

      if (existingBlock) {
        await tx.blocks.delete({
          where: {
            blocker_id_blocked_id: { blocker_id, blocked_id }
          }
        });
        return { is_blocked: false };
      } else {
        await this.removeFollowIfExist(tx, blocker_id, blocked_id);
        await this.removeFollowIfExist(tx, blocked_id, blocker_id);
        await tx.blocks.create({
          data: { blocker_id, blocked_id }
        });
        return { is_blocked: true };
      }
    });
  }

  private async removeFollowIfExist(tx: any, follower_id: number, following_id: number) {
    const follow = await tx.follows.findUnique({
      where: { follower_id_following_id: { follower_id, following_id } }
    });

    if (follow) {
      await tx.follows.delete({
        where: { follower_id_following_id: { follower_id, following_id } }
      });

      if (follow.status === 'accepted') {
        await tx.users.update({
          where: { user_id: follower_id },
          data: { following_count: { decrement: 1 } }
        });
        await tx.users.update({
          where: { user_id: following_id },
          data: { followers_count: { decrement: 1 } }
        });
      } else {
        await tx.users.update({
          where: { user_id: following_id },
          data: { pending_count: { decrement: 1 } }
        });
      }
    }
  }

  async blocks(user_id: number) {
    const blockedUsers = await this.prisma.users.findMany({
      where: {
        blocks_blocks_blocked_idTousers: {
          some: {
            blocker_id: user_id
          }
        }
      },
      select: {
        user_id: true,
        name: true,
        user_name: true,
        avatar_url: true,
      },
    });
    return blockedUsers;
  }

  


  async getUserByEmail(email: string) {
    const user = await this.prisma.users.findUnique({
      where: { email }
    });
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
    const { password_hash: _, ...result } = user;
    return result;
  }

  async deleteAccount(user_id: number) {
    const user = await this.prisma.users.delete({
      where: { user_id },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return { status: 'deleted' };
  }
}
