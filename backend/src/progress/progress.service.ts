import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AbilityScoresService } from '../ability-scores/ability-scores.service';

@Injectable()
export class ProgressService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => AbilityScoresService))
    private abilityScoresService: AbilityScoresService,
  ) {}

  // 获取学习进度
  async getProgress(userId: string, courseId: string) {
    let progress = await this.prisma.learningProgress.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    // 如果不存在，创建一个空的进度记录
    if (!progress) {
      progress = await this.prisma.learningProgress.create({
        data: {
          userId,
          courseId,
          data: { weeks: {} },
        },
      });
    }

    return progress;
  }

  // 保存学习进度
  async saveProgress(userId: string, courseId: string, data: any) {
    // 检查是否存在
    const existing = await this.prisma.learningProgress.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (existing) {
      // 更新
      return this.prisma.learningProgress.update({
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
      return this.prisma.learningProgress.create({
        data: {
          userId,
          courseId,
          data,
        },
      });
    }
  }

  // 标记课时完成
  async markLessonComplete(
    userId: string,
    courseId: string,
    week: number,
    lesson: number,
  ) {
    const progress = await this.getProgress(userId, courseId);
    const data = progress.data as any;

    // 初始化 weeks 对象
    if (!data.weeks) {
      data.weeks = {};
    }

    // 初始化当前周
    if (!data.weeks[week]) {
      data.weeks[week] = { lessonsCompleted: [] };
    }

    // 添加课时到已完成列表（避免重复）
    if (!data.weeks[week].lessonsCompleted.includes(lesson)) {
      data.weeks[week].lessonsCompleted.push(lesson);
      data.weeks[week].lessonsCompleted.sort((a: number, b: number) => a - b);
    }

    // 保存进度
    const updated = await this.saveProgress(userId, courseId, data);

    // 计算总完成课时数
    const totalCompleted = Object.values(data.weeks).reduce(
      (sum: number, weekData: any) => sum + (weekData.lessonsCompleted?.length || 0),
      0,
    ) as number;

    // 更新选课进度
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (enrollment) {
      const progressPercentage = enrollment.totalLessons > 0
        ? (totalCompleted / enrollment.totalLessons) * 100
        : 0;

      const isCompleted = totalCompleted >= enrollment.totalLessons;

      await this.prisma.enrollment.update({
        where: {
          userId_courseId: {
            userId,
            courseId,
          },
        },
        data: {
          completedLessons: totalCompleted,
          progressPercentage,
          status: isCompleted ? 'COMPLETED' : 'ACTIVE',
          completedAt: isCompleted ? new Date() : null,
        },
      });
    }

    // 触发能力评分计算（异步，不阻塞）
    this.abilityScoresService.calculateScore(userId, courseId).catch(err => {
      console.error('评分计算失败:', err);
    });

    return updated;
  }

  // 获取课程的所有学生进度（教师/管理员）
  async getCourseProgress(courseId: string) {
    return this.prisma.learningProgress.findMany({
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

  // 获取用户的所有进度
  async getUserProgress(userId: string) {
    return this.prisma.learningProgress.findMany({
      where: { userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            image: true,
            totalWeeks: true,
            totalLessons: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }
}
