import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';
import { AbilityScoresService } from '../ability-scores/ability-scores.service';

@Injectable()
export class SubmissionsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => AbilityScoresService))
    private abilityScoresService: AbilityScoresService,
  ) {}

  // 提交作业
  async submit(
    userId: string,
    courseId: string,
    week: number,
    lesson: number,
    fieldId: string,
    value: string,
  ) {
    // 检查是否已提交
    const existing = await this.prisma.submission.findUnique({
      where: {
        userId_courseId_week_lesson_fieldId: {
          userId,
          courseId,
          week,
          lesson,
          fieldId,
        },
      },
    });

    if (existing) {
      // 更新提交
      const updated = await this.prisma.submission.update({
        where: {
          userId_courseId_week_lesson_fieldId: {
            userId,
            courseId,
            week,
            lesson,
            fieldId,
          },
        },
        data: {
          value,
          submittedAt: new Date(),
        },
      });

      // 触发评分计算
      this.abilityScoresService.calculateScore(userId, courseId).catch(err => {
        console.error('评分计算失败:', err);
      });

      return updated;
    } else {
      // 创建新提交
      const created = await this.prisma.submission.create({
        data: {
          userId,
          courseId,
          week,
          lesson,
          fieldId,
          value,
        },
      });

      // 触发评分计算
      this.abilityScoresService.calculateScore(userId, courseId).catch(err => {
        console.error('评分计算失败:', err);
      });

      return created;
    }
  }

  // 获取用户的所有提交（某个课程）
  async getUserSubmissions(userId: string, courseId: string) {
    return this.prisma.submission.findMany({
      where: {
        userId,
        courseId,
      },
      orderBy: [
        { week: 'asc' },
        { lesson: 'asc' },
        { submittedAt: 'desc' },
      ],
    });
  }

  // 获取单个提交
  async getSubmission(
    userId: string,
    courseId: string,
    week: number,
    lesson: number,
    fieldId: string,
  ) {
    const submission = await this.prisma.submission.findUnique({
      where: {
        userId_courseId_week_lesson_fieldId: {
          userId,
          courseId,
          week,
          lesson,
          fieldId,
        },
      },
    });

    if (!submission) {
      throw new NotFoundException('未找到提交记录');
    }

    return submission;
  }

  // 获取课程的所有提交（教师/管理员）
  async getCourseSubmissions(courseId: string, week?: number, lesson?: number) {
    const where: any = { courseId };
    if (week !== undefined) {
      where.week = week;
    }
    if (lesson !== undefined) {
      where.lesson = lesson;
    }

    return this.prisma.submission.findMany({
      where,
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
      orderBy: [
        { week: 'asc' },
        { lesson: 'asc' },
        { submittedAt: 'desc' },
      ],
    });
  }

  // 教师批改作业
  async gradeSubmission(
    submissionId: string,
    teacherId: string,
    teacherRole: UserRole,
    score: number,
    feedback?: string,
  ) {
    const submission = await this.prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        course: true,
      },
    });

    if (!submission) {
      throw new NotFoundException('未找到提交记录');
    }

    // 权限检查：只有课程作者或管理员可以批改
    if (submission.course.authorId !== teacherId && teacherRole !== UserRole.ADMIN) {
      throw new ForbiddenException('无权批改此作业');
    }

    const updated = await this.prisma.submission.update({
      where: { id: submissionId },
      data: {
        score,
        feedback,
      },
    });

    // 触发评分计算
    this.abilityScoresService.calculateScore(submission.userId, submission.courseId).catch(err => {
      console.error('评分计算失败:', err);
    });

    return updated;
  }

  // 获取学生的提交统计
  async getUserSubmissionStats(userId: string, courseId: string) {
    const submissions = await this.prisma.submission.findMany({
      where: {
        userId,
        courseId,
      },
    });

    const total = submissions.length;
    const graded = submissions.filter(s => s.score !== null).length;
    const avgScore = graded > 0
      ? submissions.reduce((sum, s) => sum + (s.score || 0), 0) / graded
      : 0;

    return {
      total,
      graded,
      ungraded: total - graded,
      avgScore,
    };
  }

  // 批量获取多个学生的提交
  async getStudentsSubmissions(courseId: string, userIds: string[]) {
    return this.prisma.submission.findMany({
      where: {
        courseId,
        userId: {
          in: userIds,
        },
      },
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
      orderBy: [
        { userId: 'asc' },
        { week: 'asc' },
        { lesson: 'asc' },
      ],
    });
  }
}
