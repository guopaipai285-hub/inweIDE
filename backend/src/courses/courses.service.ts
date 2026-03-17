import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CourseStatus, CourseVisibility, UserRole } from '@prisma/client';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: {
    categoryId?: string;
    authorId?: string;
    status?: CourseStatus;
    visibility?: CourseVisibility;
    page?: number;
    pageSize?: number;
  }) {
    const { page = 1, pageSize = 20, ...where } = filters || {};
    const skip = (page - 1) * pageSize;

    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatar: true,
              role: true,
            },
          },
          category: true,
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.course.count({ where }),
    ]);

    return {
      courses,
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async findOne(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true,
          },
        },
        category: true,
      },
    });

    if (!course) {
      throw new NotFoundException('课程不存在');
    }

    return course;
  }

  async create(userId: string, data: {
    title: string;
    description?: string;
    image?: string;
    difficulty?: string;
    categoryId: string;
    weeks?: any;
  }) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || (user.role !== UserRole.TEACHER && user.role !== UserRole.ADMIN)) {
      throw new ForbiddenException('只有教师和管理员可以创建课程');
    }

    return this.prisma.course.create({
      data: {
        title: data.title,
        description: data.description || '',
        image: data.image || '',
        difficulty: data.difficulty || 'beginner',
        categoryId: data.categoryId,
        authorId: userId,
        authorName: user.name,
        weeks: data.weeks || [],
        status: CourseStatus.DRAFT,
        visibility: CourseVisibility.PRIVATE,
      },
      include: {
        author: true,
        category: true,
      },
    });
  }

  async update(id: string, userId: string, userRole: UserRole, data: any) {
    const course = await this.findOne(id);

    // 权限检查：只有作者或管理员可以编辑
    if (course.authorId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('无权编辑此课程');
    }

    return this.prisma.course.update({
      where: { id },
      data,
      include: {
        author: true,
        category: true,
      },
    });
  }

  async delete(id: string, userId: string, userRole: UserRole) {
    const course = await this.findOne(id);

    // 权限检查：只有作者或管理员可以删除
    if (course.authorId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('无权删除此课程');
    }

    return this.prisma.course.delete({
      where: { id },
    });
  }

  async publish(id: string, userId: string, userRole: UserRole) {
    const course = await this.findOne(id);

    // 权限检查
    if (course.authorId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('无权发布此课程');
    }

    return this.prisma.course.update({
      where: { id },
      data: {
        status: CourseStatus.PUBLISHED,
        visibility: CourseVisibility.PUBLIC,
        publishedAt: new Date(),
      },
    });
  }

  async getStudents(courseId: string) {
    const enrollments = await this.prisma.enrollment.findMany({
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
      orderBy: { enrolledAt: 'desc' },
    });

    return enrollments;
  }
}
