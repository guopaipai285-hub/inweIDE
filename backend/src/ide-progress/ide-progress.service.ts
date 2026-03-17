import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class IdeProgressService {
  constructor(private prisma: PrismaService) {}

  // 获取 IDE 进度
  async getProgress(userId: string, courseId: string) {
    let progress = await this.prisma.iDEProgress.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    // 如果不存在，创建默认进度
    if (!progress) {
      progress = await this.prisma.iDEProgress.create({
        data: {
          userId,
          courseId,
          data: {
            currentStage: 'brainstorm',
            designGenerated: false,
            isRunning: false,
            brainstormChats: [],
            modelingMessages: [],
            engineeringMessages: [],
          },
        },
      });
    }

    return progress;
  }

  // 保存 IDE 进度
  async saveProgress(userId: string, courseId: string, data: any) {
    const existing = await this.prisma.iDEProgress.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (existing) {
      // 更新
      return this.prisma.iDEProgress.update({
        where: {
          userId_courseId: {
            userId,
            courseId,
          },
        },
        data: {
          data,
        },
      });
    } else {
      // 创建
      return this.prisma.iDEProgress.create({
        data: {
          userId,
          courseId,
          data,
        },
      });
    }
  }

  // 添加聊天消息
  async addChatMessage(
    userId: string,
    courseId: string,
    stage: 'brainstorm' | 'modeling' | 'engineering',
    message: {
      role: 'user' | 'ai';
      text: string;
      timestamp: number;
    },
  ) {
    const progress = await this.getProgress(userId, courseId);
    const data = progress.data as any;

    // 根据阶段添加消息
    const chatKey = stage === 'brainstorm' ? 'brainstormChats'
      : stage === 'modeling' ? 'modelingMessages'
      : 'engineeringMessages';

    if (!data[chatKey]) {
      data[chatKey] = [];
    }

    data[chatKey].push(message);

    return this.saveProgress(userId, courseId, data);
  }

  // 更新当前阶段
  async updateStage(
    userId: string,
    courseId: string,
    stage: 'brainstorm' | 'modeling' | 'engineering' | 'simulation',
  ) {
    const progress = await this.getProgress(userId, courseId);
    const data = progress.data as any;

    data.currentStage = stage;

    return this.saveProgress(userId, courseId, data);
  }

  // 标记设计已生成
  async markDesignGenerated(userId: string, courseId: string) {
    const progress = await this.getProgress(userId, courseId);
    const data = progress.data as any;

    data.designGenerated = true;

    return this.saveProgress(userId, courseId, data);
  }

  // 更新运行状态
  async updateRunningStatus(userId: string, courseId: string, isRunning: boolean) {
    const progress = await this.getProgress(userId, courseId);
    const data = progress.data as any;

    data.isRunning = isRunning;

    return this.saveProgress(userId, courseId, data);
  }

  // 获取课程的所有 IDE 进度（教师/管理员）
  async getCourseProgress(courseId: string) {
    return this.prisma.iDEProgress.findMany({
      where: { courseId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            studentId: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  // 获取用户的所有 IDE 进度
  async getUserProgress(userId: string) {
    return this.prisma.iDEProgress.findMany({
      where: { userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            image: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  // 获取 IDE 交互统计（用于能力评分）
  async getInteractionStats(userId: string, courseId: string) {
    const progress = await this.getProgress(userId, courseId);
    const data = progress.data as any;

    const brainstormCount = data.brainstormChats?.length || 0;
    const modelingCount = data.modelingMessages?.length || 0;
    const engineeringCount = data.engineeringMessages?.length || 0;
    const totalChats = brainstormCount + modelingCount + engineeringCount;

    // 计算用户消息平均长度
    const allChats = [
      ...(data.brainstormChats || []),
      ...(data.modelingMessages || []),
      ...(data.engineeringMessages || []),
    ];
    const userMessages = allChats.filter((m: any) => m.role === 'user');
    const avgMessageLength = userMessages.length > 0
      ? userMessages.reduce((sum: number, m: any) => sum + m.text.length, 0) / userMessages.length
      : 0;

    // 阶段进度
    const stages = ['brainstorm', 'modeling', 'engineering', 'simulation'];
    const currentStageIndex = stages.indexOf(data.currentStage || 'brainstorm');

    return {
      totalChats,
      brainstormCount,
      modelingCount,
      engineeringCount,
      avgMessageLength,
      currentStage: data.currentStage,
      currentStageIndex,
      designGenerated: data.designGenerated || false,
      isRunning: data.isRunning || false,
    };
  }
}
