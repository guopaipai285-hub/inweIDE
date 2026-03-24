import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CourseStatus, CourseVisibility, UserRole } from '@prisma/client';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  private async resolveCategoryId(categoryId?: string, categoryName?: string) {
    if (categoryId) {
      const category = await this.prisma.category.findUnique({ where: { id: categoryId } });
      if (category) return category.id;
    }

    if (categoryName?.trim()) {
      const category = await this.prisma.category.findFirst({
        where: { name: categoryName.trim() },
      });
      if (category) return category.id;
    }

    const fallback = await this.prisma.category.findFirst({
      orderBy: { order: 'asc' },
    });
    if (!fallback) {
      throw new NotFoundException('课程分类不存在');
    }
    return fallback.id;
  }

  private async sanitizeCourseInput(data: any, options?: { requireCategory?: boolean }) {
    const nextData: Record<string, unknown> = {};
    const requireCategory = options?.requireCategory ?? false;

    if (typeof data?.title === 'string') nextData.title = data.title;
    if (typeof data?.description === 'string') nextData.description = data.description;
    if (typeof data?.image === 'string') nextData.image = data.image;
    if (typeof data?.difficulty === 'string') nextData.difficulty = data.difficulty;
    if (typeof data?.totalWeeks === 'number') nextData.totalWeeks = data.totalWeeks;
    if (typeof data?.totalLessons === 'number') nextData.totalLessons = data.totalLessons;
    if (typeof data?.estimatedHours === 'number') nextData.estimatedHours = data.estimatedHours;
    if (Array.isArray(data?.weeks)) nextData.weeks = data.weeks;
    if (typeof data?.authorName === 'string') nextData.authorName = data.authorName;
    if (typeof data?.schoolScope === 'string' || data?.schoolScope === null) nextData.schoolScope = data.schoolScope;

    if (typeof data?.visibility === 'string') {
      const visibility = String(data.visibility).toUpperCase();
      if (Object.values(CourseVisibility).includes(visibility as CourseVisibility)) {
        nextData.visibility = visibility;
      }
    }

    if (typeof data?.status === 'string') {
      const status = String(data.status).toUpperCase();
      if (Object.values(CourseStatus).includes(status as CourseStatus)) {
        nextData.status = status;
      }
    }

    if (data?.publishedAt) {
      const publishedAt = new Date(data.publishedAt);
      if (!Number.isNaN(publishedAt.getTime())) {
        nextData.publishedAt = publishedAt;
      }
    }

    if (requireCategory || data?.categoryId || data?.category) {
      nextData.categoryId = await this.resolveCategoryId(data?.categoryId, data?.category);
    }

    return nextData;
  }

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

    const courseData = await this.sanitizeCourseInput(data, { requireCategory: true });

    return this.prisma.course.create({
      data: {
        title: String(courseData.title ?? data.title ?? '未命名课程'),
        description: String(courseData.description ?? data.description ?? ''),
        image: String(courseData.image ?? data.image ?? ''),
        difficulty: String(courseData.difficulty ?? data.difficulty ?? 'beginner'),
        categoryId: String(courseData.categoryId),
        authorId: userId,
        authorName: user.name,
        schoolScope: typeof courseData.schoolScope === 'string' ? courseData.schoolScope : null,
        totalWeeks: Number(courseData.totalWeeks ?? 0),
        totalLessons: Number(courseData.totalLessons ?? 0),
        estimatedHours: Number(courseData.estimatedHours ?? 0),
        weeks: Array.isArray(courseData.weeks) ? courseData.weeks : (data.weeks || []),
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

    if (course.status === CourseStatus.PUBLISHED && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('该课程已发布，不能直接覆盖修改；如需调整请先删除后重新发布');
    }

    const updateData = await this.sanitizeCourseInput(data);

    return this.prisma.course.update({
      where: { id },
      data: updateData,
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

    if (course.status === CourseStatus.PUBLISHED && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('该课程已发布，不能直接覆盖修改；如需调整请先删除后重新发布');
    }

    return this.prisma.course.update({
      where: { id },
      data: {
        status: CourseStatus.PUBLISHED,
        visibility:
          course.visibility === CourseVisibility.DRAFT
            ? CourseVisibility.PRIVATE
            : course.visibility,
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
