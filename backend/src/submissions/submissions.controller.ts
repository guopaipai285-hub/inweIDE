import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { SubmissionsService } from './submissions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('submissions')
@UseGuards(JwtAuthGuard)
export class SubmissionsController {
  constructor(private submissionsService: SubmissionsService) {}

  // 提交作业
  @Post()
  async submit(
    @Request() req: any,
    @Body() body: {
      courseId: string;
      week: number;
      lesson: number;
      fieldId: string;
      value: string;
    },
  ) {
    return this.submissionsService.submit(
      req.user.id,
      body.courseId,
      body.week,
      body.lesson,
      body.fieldId,
      body.value,
    );
  }

  // 获取我的提交（某个课程）
  @Get('course/:courseId')
  async getMySubmissions(@Request() req: any, @Param('courseId') courseId: string) {
    return this.submissionsService.getUserSubmissions(req.user.id, courseId);
  }

  // 获取单个提交
  @Get(':courseId/:week/:lesson/:fieldId')
  async getSubmission(
    @Request() req: any,
    @Param('courseId') courseId: string,
    @Param('week') week: string,
    @Param('lesson') lesson: string,
    @Param('fieldId') fieldId: string,
  ) {
    return this.submissionsService.getSubmission(
      req.user.id,
      courseId,
      parseInt(week),
      parseInt(lesson),
      fieldId,
    );
  }

  // 获取我的提交统计
  @Get('stats/:courseId')
  async getMyStats(@Request() req: any, @Param('courseId') courseId: string) {
    return this.submissionsService.getUserSubmissionStats(req.user.id, courseId);
  }

  // 获取课程的所有提交（教师/管理员）
  @Get('course/:courseId/all')
  async getCourseSubmissions(
    @Param('courseId') courseId: string,
    @Query('week') week?: string,
    @Query('lesson') lesson?: string,
  ) {
    return this.submissionsService.getCourseSubmissions(
      courseId,
      week ? parseInt(week) : undefined,
      lesson ? parseInt(lesson) : undefined,
    );
  }

  // 批改作业（教师/管理员）
  @Put(':id/grade')
  async gradeSubmission(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: { score: number; feedback?: string },
  ) {
    return this.submissionsService.gradeSubmission(
      id,
      req.user.id,
      req.user.role,
      body.score,
      body.feedback,
    );
  }
}
