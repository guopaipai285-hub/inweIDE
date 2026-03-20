import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserMemoryService {
  constructor(private prisma: PrismaService) {}

  // 获取用户记忆
  async getMemory(userId: string) {
    let memory = await this.prisma.userMemory.findUnique({
      where: { userId },
    });

    if (!memory) {
      memory = await this.prisma.userMemory.create({
        data: {
          userId,
          preferences: {},
          aiSummary: {},
          learningProfile: {},
          teachingProfile: {},
        },
      });
    }

    return memory;
  }

  // 更新用户记忆（深合并）
  async updateMemory(
    userId: string,
    data: {
      preferences?: any;
      aiSummary?: any;
      learningProfile?: any;
      teachingProfile?: any;
    },
  ) {
    const existing = await this.getMemory(userId);

    const mergeJson = (existing: any, incoming: any) => {
      if (!incoming) return existing;
      return { ...(existing as object), ...incoming };
    };

    return this.prisma.userMemory.update({
      where: { userId },
      data: {
        preferences: mergeJson(existing.preferences, data.preferences),
        aiSummary: mergeJson(existing.aiSummary, data.aiSummary),
        learningProfile: mergeJson(
          existing.learningProfile,
          data.learningProfile,
        ),
        teachingProfile: mergeJson(
          existing.teachingProfile,
          data.teachingProfile,
        ),
      },
    });
  }
}
