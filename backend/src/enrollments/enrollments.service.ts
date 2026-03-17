import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EnrollmentStatus } from '@prisma/client';

@Injectable()
export class EnrollmentsService {
  constructor(private prisma: PrismaService) {}

  // 学生选课
  async enroll(userId: string, courseId: string) {
    // 检查课程是否存在
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('课程不存在');
    }

    // 检查是否已选课
    const existing = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('已经选过此课程');
    }

    // 创建选课记录
    const enrollment = await this.prisma.enrollment.create({
      data: {
        userId,
        courseId,
        status: EnrollmentStatus.ACTIVE,
        totalLessons: course.totalLessons,
        progressPercentage: 0,
        completedLessons: 0,
      },
      include: {
        course: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
            category: true,
          },
        },
      },
    });

    // 更新课程选课人数
    await this.prisma.course.update({
      where: { id: courseId },
      data: {
        enrolledCount: {
          increment: 1,
        },
      },
    });

    return enrollment;
  }

  // 退课
  async unenroll(userId: string, courseId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundException('未找到选课记录');
    }

    // 更新状态为 DROPPED
    const updated = await this.prisma.enrollment.update({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      data: {
        status: EnrollmentStatus.DROPPED,
      },
    });

    // 更新课程选课人数
    await this.prisma.course.update({
      where: { id: courseId },
      data: {
        enrolledCount: {
          decrement: 1,
        },
      },
    });

    return updated;
  }

  // 获取用户的所有选课
  async getUserEnrollments(userId: string, status?: EnrollmentStatus) {
    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    return this.prisma.enrollment.findMany({
      where,
      include: {
        course: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
            category: true,
          },
        },
      },
      orderBy: {
        enrolledAt: 'desc',
      },
    });
  }

  // 获取课程的所有选课学生
  async getCourseEnrollments(courseId: string, status?: EnrollmentStatus) {
    const where: any = { courseId };
    if (status) {
      where.status = status;
    }

    return this.prisma.enrollment.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            studentId: true,
            avatar: true,
            email: true,
          },
        },
      },
      orderBy: {
        enrolledAt: 'desc',
      },
    });
  }

  // 更新选课进度
  async updateProgress(userId: string, courseId: string, completedLessons: number) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundException('未找到选课记录');
    }

    // 计算进度百分比
    const progressPercentage = enrollment.totalLessons > 0
      ? (completedLessons / enrollment.totalLessons) * 100
      : 0;

    // 判断是否完成
    const isCompleted = completedLessons >= enrollment.totalLessons;
    const status = isCompleted ? EnrollmentStatus.COMPLETED : EnrollmentStatus.ACTIVE;

    return this.prisma.enrollment.update({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      data: {
        completedLessons,
        progressPercentage,
        status,
        completedAt: isCompleted ? new Date() : null,
      },
    });
  }

  // 获取单个选课记录
  async getEnrollment(userId: string, courseId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      include: {
        course: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
            category: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            studentId: true,
            avatar: true,
          },
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundException('未找到选课记录');
    }

    return enrollment;
  }
}
