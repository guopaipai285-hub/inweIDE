import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CourseCompletionCalculator } from './calculators/course-completion.calculator';
import { AssignmentQualityCalculator } from './calculators/assignment-quality.calculator';
import { IdeInteractionCalculator } from './calculators/ide-interaction.calculator';
import { LearningActivityCalculator } from './calculators/learning-activity.calculator';
import { AbilityGrowthCalculator } from './calculators/ability-growth.calculator';

@Injectable()
export class AbilityScoresService {
  constructor(
    private prisma: PrismaService,
    private courseCompletionCalc: CourseCompletionCalculator,
    private assignmentQualityCalc: AssignmentQualityCalculator,
    private ideInteractionCalc: IdeInteractionCalculator,
    private learningActivityCalc: LearningActivityCalculator,
    private abilityGrowthCalc: AbilityGrowthCalculator,
  ) {}

  // 计算能力评分
  async calculateScore(userId: string, courseId: string) {
    // 1. 获取选课信息
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      include: {
        course: true,
      },
    });

    if (!enrollment) {
      throw new NotFoundException('未找到选课记录');
    }

    // 2. 获取学习进度
    const progress = await this.prisma.learningProgress.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    // 3. 获取作业提交
    const submissions = await this.prisma.submission.findMany({
      where: {
        userId,
        courseId,
      },
    });

    // 4. 获取 IDE 进度
    const ideProgress = await this.prisma.iDEProgress.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    // 5. 获取用户的所有完成课程（用于能力提升计算）
    const allEnrollments = await this.prisma.enrollment.findMany({
      where: {
        userId,
        status: 'COMPLETED',
      },
      include: {
        course: {
          include: {
            category: true,
          },
        },
      },
    });

    // 计算各维度评分
    const scores = await this.calculateDimensionScores(
      enrollment,
      progress,
      submissions,
      ideProgress,
      allEnrollments,
    );

    // 计算总分（加权）
    const totalScore =
      scores.courseCompletionScore * 0.25 +
      scores.assignmentQualityScore * 0.30 +
      scores.ideInteractionScore * 0.25 +
      scores.learningActivityScore * 0.15 +
      scores.abilityGrowthScore * 0.05;

    // 确定等级
    const grade = this.determineGrade(totalScore);

    // 保存或更新评分
    const abilityScore = await this.prisma.abilityScore.upsert({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      update: {
        ...scores,
        totalScore,
        grade,
        details: {
          weights: {
            courseCompletion: 0.25,
            assignmentQuality: 0.30,
            ideInteraction: 0.25,
            learningActivity: 0.15,
            abilityGrowth: 0.05,
          },
          calculatedAt: new Date().toISOString(),
        },
      },
      create: {
        userId,
        courseId,
        ...scores,
        totalScore,
        grade,
        details: {
          weights: {
            courseCompletion: 0.25,
            assignmentQuality: 0.30,
            ideInteraction: 0.25,
            learningActivity: 0.15,
            abilityGrowth: 0.05,
          },
          calculatedAt: new Date().toISOString(),
        },
      },
    });

    return abilityScore;
  }

  // 计算各维度评分
  private async calculateDimensionScores(
    enrollment: any,
    progress: any,
    submissions: any[],
    ideProgress: any,
    allEnrollments: any[],
  ) {
    // 1. 课程完成度（25%）
    const courseCompletionScore = this.courseCompletionCalc.calculate(
      enrollment.completedLessons,
      enrollment.totalLessons,
    );

    // 2. 作业质量（30%）
    let assignmentQualityScore = 0;
    if (submissions.length > 0) {
      const hasGrades = submissions.some(s => s.score !== null);
      if (hasGrades) {
        assignmentQualityScore = this.assignmentQualityCalc.calculateWithGrades(submissions);
      } else {
        const courseDuration = Math.floor(
          (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24),
        );
        assignmentQualityScore = this.assignmentQualityCalc.calculate(
          submissions,
          enrollment.course.totalLessons, // 假设每课时有 1 个作业
          courseDuration,
        );
      }
    }

    // 3. IDE 交互（25%）
    let ideInteractionScore = 0;
    if (ideProgress) {
      const data = ideProgress.data as any;
      const allChats = [
        ...(data.brainstormChats || []),
        ...(data.modelingMessages || []),
        ...(data.engineeringMessages || []),
      ];
      const userMessages = allChats.filter((m: any) => m.role === 'user');
      const avgMessageLength = userMessages.length > 0
        ? userMessages.reduce((sum: number, m: any) => sum + m.text.length, 0) / userMessages.length
        : 0;

      const stages = ['brainstorm', 'modeling', 'engineering', 'simulation'];
      const currentStageIndex = stages.indexOf(data.currentStage || 'brainstorm');

      ideInteractionScore = this.ideInteractionCalc.calculate({
        totalChats: allChats.length,
        avgMessageLength,
        currentStageIndex,
        designGenerated: data.designGenerated || false,
      });
    }

    // 4. 学习活跃度（15%）
    const courseDuration = Math.floor(
      (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24),
    );
    const totalDays = progress ? Math.floor(
      (progress.updatedAt.getTime() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24),
    ) : 1;
    const lastActiveDate = progress?.updatedAt || enrollment.enrolledAt;

    const learningActivityScore = this.learningActivityCalc.calculate(
      totalDays,
      Math.max(courseDuration, 1),
      lastActiveDate,
    );

    // 5. 能力提升（5%）
    const completedCourses = allEnrollments.length;
    const avgDifficulty = completedCourses > 0
      ? allEnrollments.reduce((sum, e) => {
          const difficultyMap: any = { beginner: 1, intermediate: 3, advanced: 5 };
          return sum + (difficultyMap[e.course.difficulty] || 3);
        }, 0) / completedCourses
      : 3;
    const categoryCount = new Set(allEnrollments.map(e => e.course.categoryId)).size;

    const abilityGrowthScore = this.abilityGrowthCalc.calculate(
      completedCourses,
      avgDifficulty,
      categoryCount,
    );

    return {
      courseCompletionScore,
      assignmentQualityScore,
      ideInteractionScore,
      learningActivityScore,
      abilityGrowthScore,
    };
  }

  // 确定等级
  private determineGrade(totalScore: number): string {
    if (totalScore >= 90) return 'S';
    if (totalScore >= 80) return 'A';
    if (totalScore >= 70) return 'B';
    if (totalScore >= 60) return 'C';
    return 'D';
  }

  // 获取能力评分
  async getScore(userId: string, courseId: string) {
    const score = await this.prisma.abilityScore.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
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
        course: {
          select: {
            id: true,
            title: true,
            image: true,
          },
        },
      },
    });

    if (!score) {
      throw new NotFoundException('未找到评分记录，请先计算评分');
    }

    return score;
  }

  // 获取用户的所有评分
  async getUserScores(userId: string) {
    return this.prisma.abilityScore.findMany({
      where: { userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            image: true,
            difficulty: true,
          },
        },
      },
      orderBy: {
        totalScore: 'desc',
      },
    });
  }

  // 获取课程排行榜
  async getCourseRanking(courseId: string, limit: number = 10) {
    return this.prisma.abilityScore.findMany({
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
        totalScore: 'desc',
      },
      take: limit,
    });
  }

  // 获取用户能力概览
  async getUserOverview(userId: string) {
    const scores = await this.prisma.abilityScore.findMany({
      where: { userId },
    });

    if (scores.length === 0) {
      return {
        totalCourses: 0,
        avgScore: 0,
        gradeDistribution: {},
        bestCourse: null,
      };
    }

    const avgScore = scores.reduce((sum, s) => sum + s.totalScore, 0) / scores.length;

    const gradeDistribution = scores.reduce((acc: any, s) => {
      acc[s.grade] = (acc[s.grade] || 0) + 1;
      return acc;
    }, {});

    const bestCourse = scores.reduce((best, current) =>
      current.totalScore > best.totalScore ? current : best
    );

    return {
      totalCourses: scores.length,
      avgScore,
      gradeDistribution,
      bestCourse: await this.getScore(userId, bestCourse.courseId),
    };
  }
}
