import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOne(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        enrollments: {
          include: {
            course: true,
          },
        },
      },
    });
  }

  async findByStudentId(studentId: string) {
    return this.prisma.user.findUnique({
      where: { studentId },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async getUserStats(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        enrollments: true,
        abilityScores: true,
      },
    });

    if (!user) {
      return null;
    }

    const completedCourses = user.enrollments.filter(e => e.status === 'COMPLETED').length;
    const activeCourses = user.enrollments.filter(e => e.status === 'ACTIVE').length;
    const averageScore = user.abilityScores.length > 0
      ? user.abilityScores.reduce((sum, s) => sum + s.totalScore, 0) / user.abilityScores.length
      : 0;

    return {
      ...user,
      stats: {
        completedCourses,
        activeCourses,
        averageScore,
      },
    };
  }
}
