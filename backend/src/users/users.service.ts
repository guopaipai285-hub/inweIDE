import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  private asObject(value: unknown): Record<string, any> {
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, any>) : {};
  }

  private asArray<T = any>(value: unknown): T[] {
    return Array.isArray(value) ? (value as T[]) : [];
  }

  private clampPercent(value: number) {
    return Math.max(0, Math.min(100, Math.round(value)));
  }

  private clampSoloLevel(value: number) {
    return Math.max(0, Math.min(4, Math.round(value)));
  }

  private stageLabel(stage?: string) {
    if (stage === 'brainstorm') return '头脑风暴';
    if (stage === 'modeling') return '外观造型';
    if (stage === 'engineering') return '工程核心';
    if (stage === 'simulation') return '模拟运行';
    return '未开始';
  }

  private computeIdePercent(value: unknown) {
    const data = this.asObject(value);
    const currentStage = data.currentStage;
    const stageIndex: Record<string, number> = {
      brainstorm: 0,
      modeling: 1,
      engineering: 2,
      simulation: 3,
    };
    const base = (stageIndex[currentStage] ?? 0) * 25;
    const brainstormUser = this.asArray(data.brainstormChats).filter((item) => this.asObject(item).role === 'user').length;
    const modelingUser = this.asArray(data.modelingMessages).filter((item) => this.asObject(item).role === 'user').length;
    const engineeringUser = this.asArray(data.engineeringMessages).filter((item) => this.asObject(item).role === 'user').length;
    const within =
      currentStage === 'brainstorm'
        ? Math.min(25, brainstormUser * 6)
        : currentStage === 'modeling'
          ? Math.min(25, (data.designGenerated ? 14 : 0) + modelingUser * 4)
          : currentStage === 'engineering'
            ? Math.min(25, engineeringUser * 6)
            : Math.min(25, (data.isRunning ? 18 : 0) + engineeringUser * 2);

    return this.clampPercent(base + within);
  }

  private formatLastActive(dateValue?: Date | null) {
    if (!dateValue) return '暂无记录';
    const diffMinutes = Math.max(0, Math.round((Date.now() - dateValue.getTime()) / 60000));
    if (diffMinutes < 60) return `${diffMinutes} 分钟前`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} 小时前`;
    return `${Math.floor(diffMinutes / 1440)} 天前`;
  }

  private normalizeManagedClass(raw: any, index: number) {
    const accountPrefix = String(raw?.accountPrefix || `AIKE${index + 1}`).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    const gradeDigits = String(raw?.grade || '').match(/\d+/g)?.join('') || '';
    return {
      id: String(raw?.id || `class-${index + 1}`),
      name: String(raw?.name || '').trim(),
      grade: gradeDigits ? String(Number(gradeDigits)).padStart(2, '0') : '00',
      focus: String(raw?.focus || '未设置课程'),
      capacity: Math.max(0, Number(raw?.capacity || 0)),
      accountPrefix,
      schedule: String(raw?.schedule || '待安排'),
      createdAt: Number(raw?.createdAt || Date.now()),
      schoolName: String(raw?.schoolName || '').trim(),
      studentAccounts: this.asArray(raw?.studentAccounts).map((student: any, studentIndex: number) => ({
        id: String(student?.id || `student-account-${index + 1}-${studentIndex + 1}`),
        name: String(student?.name || '').trim(),
        studentId: String(student?.studentId || '').trim(),
        serialNumber: Math.max(1, Number(student?.serialNumber || studentIndex + 1)),
        status: student?.status === 'activated' ? 'activated' : 'pending',
        createdAt: Number(student?.createdAt || Date.now()),
        activatedAt: student?.activatedAt ? Number(student.activatedAt) : undefined,
      })).filter((student: any) => student.name && student.studentId),
    };
  }

  private normalizeAccountRequest(raw: any, index: number) {
    return {
      id: String(raw?.id || `request-${index + 1}`),
      classId: String(raw?.classId || ''),
      className: String(raw?.className || '未命名班级'),
      quantity: Math.max(0, Number(raw?.quantity || 0)),
      accountPrefix: String(raw?.accountPrefix || ''),
      defaultPassword: String(raw?.defaultPassword || 'Aike@2026'),
      status: raw?.status === '已开通' ? '已开通' : raw?.status === '草稿' ? '草稿' : '已提交',
      requestedAt: Number(raw?.requestedAt || Date.now()),
    };
  }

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

  async getTeacherDashboard(teacherId: string) {
    const teacher = await this.prisma.user.findUnique({
      where: { id: teacherId },
      include: {
        authoredCourses: {
          select: {
            id: true,
            title: true,
            totalLessons: true,
          },
        },
      },
    });

    if (!teacher) {
      throw new NotFoundException('教师账号不存在');
    }

    if (teacher.role !== UserRole.TEACHER && teacher.role !== UserRole.ADMIN) {
      throw new ForbiddenException('当前账号无权查看教师仪表盘');
    }

    const teacherProfile = this.asObject(teacher.teacherProfile);
    const management = this.asObject(teacherProfile.management);
    const storedClasses = this.asArray(management.classes)
      .map((item, index) => this.normalizeManagedClass(item, index))
      .filter((item) => item.name);
    const accountRequests = this.asArray(management.accountRequests)
      .map((item, index) => this.normalizeAccountRequest(item, index));
    const authoredCourseIds = new Set(teacher.authoredCourses.map((course) => course.id));
    const managedClassNames = new Set(storedClasses.map((item) => item.name));

    const studentUsers = await this.prisma.user.findMany({
      where: { role: UserRole.STUDENT },
      include: {
        enrollments: {
          where: {
            course: {
              authorId: teacherId,
            },
          },
          orderBy: {
            updatedAt: 'desc',
          },
          include: {
            course: {
              select: {
                id: true,
                title: true,
                totalLessons: true,
              },
            },
          },
        },
        learningProgress: true,
        ideProgress: true,
        abilityScores: {
          where: {
            course: {
              authorId: teacherId,
            },
          },
          select: {
            totalScore: true,
          },
        },
        learningEvents: {
          orderBy: {
            occurredAt: 'desc',
          },
          take: 1,
          select: {
            occurredAt: true,
          },
        },
      },
    });

    const students = studentUsers
      .map((student) => {
        const profile = this.asObject(student.studentProfile);
        const className = String(profile.class || '').trim() || '未分班';
        const grade = String(profile.grade || '').trim() || '未设置';
        const relevantEnrollment = student.enrollments.find((item) => authoredCourseIds.has(item.courseId));
        const relevantCourse = relevantEnrollment?.course;

        if (!relevantEnrollment && managedClassNames.size > 0 && !managedClassNames.has(className)) {
          return null;
        }

        if (!relevantEnrollment && managedClassNames.size === 0) {
          return null;
        }

        const learningProgress = relevantEnrollment
          ? student.learningProgress.find((item) => item.courseId === relevantEnrollment.courseId)
          : null;
        const progressData = this.asObject(learningProgress?.data);
        const weeks = this.asObject(progressData.weeks);
        const lessonCompleted = Object.values(weeks).reduce((sum, week) => {
          const weekData = this.asObject(week);
          return sum + this.asArray(weekData.lessonsCompleted).length;
        }, 0);
        const totalLessons = Math.max(1, Number(relevantCourse?.totalLessons || relevantEnrollment?.totalLessons || 20));
        const lessonProgress = relevantEnrollment?.progressPercentage
          ? this.clampPercent(relevantEnrollment.progressPercentage)
          : this.clampPercent((lessonCompleted / totalLessons) * 100);
        const ideRecord = relevantEnrollment
          ? student.ideProgress.find((item) => item.courseId === relevantEnrollment.courseId)
          : null;
        const ideProgress = this.computeIdePercent(ideRecord?.data);
        const overallProgress = this.clampPercent(lessonProgress * 0.65 + ideProgress * 0.35);
        const avgScore = student.abilityScores.length
          ? student.abilityScores.reduce((sum, item) => sum + Number(item.totalScore || 0), 0) / student.abilityScores.length
          : overallProgress;
        const soloLevel = this.clampSoloLevel(avgScore / 20);
        const lastActiveAt = student.learningEvents[0]?.occurredAt || student.lastLoginAt;
        const status =
          overallProgress >= 76 ? '稳定推进' :
          overallProgress >= 45 ? '需关注' :
          '重点跟进';

        return {
          id: student.id,
          name: student.name,
          studentId: student.studentId,
          className,
          grade,
          projectTitle: relevantCourse?.title || '未绑定课程',
          lessonProgress,
          ideProgress,
          overallProgress,
          ideStageLabel: this.stageLabel(this.asObject(ideRecord?.data).currentStage),
          soloLevel,
          lastActiveLabel: this.formatLastActive(lastActiveAt),
          isActiveToday: !!lastActiveAt && Date.now() - lastActiveAt.getTime() < 12 * 60 * 60 * 1000,
          status,
        };
      })
      .filter(Boolean);

    const classMap = new Map<string, any>();
    storedClasses.forEach((item) => classMap.set(item.name, item));
    students.forEach((student: any, index: number) => {
      if (!classMap.has(student.className) && student.className !== '未分班') {
        classMap.set(student.className, this.normalizeManagedClass({
          id: `derived-${index + 1}`,
          name: student.className,
          grade: student.grade,
          focus: student.projectTitle,
          capacity: 0,
          accountPrefix: `AIKE-${student.className.slice(0, 3).toUpperCase()}`,
          schedule: '待安排',
        }, index));
      }
    });

    const classes = Array.from(classMap.values()).map((classItem) => {
      const classStudents = students.filter((student: any) => student.className === classItem.name);
      const roster = this.asArray(classItem.studentAccounts);
      const activatedCount = roster.filter((student: any) => student.status === 'activated').length;
      const studentCount = Math.max(classStudents.length, roster.length);
      const activeCount = Math.max(1, classStudents.length);
      const avgLessonProgress = this.clampPercent(classStudents.reduce((sum: number, student: any) => sum + student.lessonProgress, 0) / activeCount);
      const avgIdeProgress = this.clampPercent(classStudents.reduce((sum: number, student: any) => sum + student.ideProgress, 0) / activeCount);
      const avgOverallProgress = this.clampPercent(classStudents.reduce((sum: number, student: any) => sum + student.overallProgress, 0) / activeCount);
      const activeStudents = classStudents.filter((student: any) => student.isActiveToday).length;
      const alerts = classStudents.filter((student: any) => student.status !== '稳定推进').length;

      return {
        ...classItem,
        studentCount,
        avgLessonProgress,
        avgIdeProgress,
        avgOverallProgress,
        activeStudents,
        alerts,
        pendingAccounts: Math.max(0, Number(classItem.capacity || 0) - roster.length),
        activatedCount,
      };
    });

    const summary = {
      classCount: classes.length,
      studentCount: students.length,
      activeToday: students.filter((student: any) => student.isActiveToday).length,
      avgProgress: this.clampPercent(classes.reduce((sum: number, classItem: any) => sum + classItem.avgOverallProgress, 0) / Math.max(1, classes.length)),
      pendingAccounts: classes.reduce((sum: number, classItem: any) => sum + classItem.pendingAccounts, 0),
      focusStudents: students.filter((student: any) => student.status !== '稳定推进').length,
    };

    return {
      classes,
      students,
      accountRequests,
      summary,
      generatedAt: new Date().toISOString(),
    };
  }

  async updateTeacherDashboard(teacherId: string, data: any) {
    const teacher = await this.prisma.user.findUnique({
      where: { id: teacherId },
    });

    if (!teacher) {
      throw new NotFoundException('教师账号不存在');
    }

    if (teacher.role !== UserRole.TEACHER && teacher.role !== UserRole.ADMIN) {
      throw new ForbiddenException('当前账号无权更新教师仪表盘');
    }

    const teacherProfile = this.asObject(teacher.teacherProfile);
    const nextManagement = {
      classes: this.asArray(data?.classes).map((item, index) => this.normalizeManagedClass(item, index)).filter((item) => item.name),
      accountRequests: this.asArray(data?.accountRequests).map((item, index) => this.normalizeAccountRequest(item, index)),
      updatedAt: Date.now(),
    };

    await this.prisma.user.update({
      where: { id: teacherId },
      data: {
        teacherProfile: {
          ...teacherProfile,
          management: nextManagement,
        } as any,
      },
    });

    return this.getTeacherDashboard(teacherId);
  }
}
