import { Controller, Get, Post, Delete, Param, Query, UseGuards, Request } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EnrollmentStatus } from '@prisma/client';

@Controller('enrollments')
@UseGuards(JwtAuthGuard)
export class EnrollmentsController {
  constructor(private enrollmentsService: EnrollmentsService) {}

  // 学生选课
  @Post()
  async enroll(@Request() req: any, @Query('courseId') courseId: string) {
    return this.enrollmentsService.enroll(req.user.id, courseId);
  }

  // 退课
  @Delete(':courseId')
  async unenroll(@Request() req: any, @Param('courseId') courseId: string) {
    return this.enrollmentsService.unenroll(req.user.id, courseId);
  }

  // 获取我的选课列表
  @Get('my-courses')
  async getMyCourses(@Request() req: any, @Query('status') status?: EnrollmentStatus) {
    return this.enrollmentsService.getUserEnrollments(req.user.id, status);
  }

  // 获取单个选课记录
  @Get(':courseId')
  async getEnrollment(@Request() req: any, @Param('courseId') courseId: string) {
    return this.enrollmentsService.getEnrollment(req.user.id, courseId);
  }

  // 获取课程的所有选课学生（教师/管理员）
  @Get('course/:courseId/students')
  async getCourseStudents(
    @Param('courseId') courseId: string,
    @Query('status') status?: EnrollmentStatus,
  ) {
    return this.enrollmentsService.getCourseEnrollments(courseId, status);
  }
}
