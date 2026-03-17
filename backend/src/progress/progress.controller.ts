import { Controller, Get, Put, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('progress')
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(private progressService: ProgressService) {}

  // 获取学习进度
  @Get(':courseId')
  async getProgress(@Request() req: any, @Param('courseId') courseId: string) {
    return this.progressService.getProgress(req.user.id, courseId);
  }

  // 保存学习进度
  @Put(':courseId')
  async saveProgress(
    @Request() req: any,
    @Param('courseId') courseId: string,
    @Body() body: { data: any },
  ) {
    return this.progressService.saveProgress(req.user.id, courseId, body.data);
  }

  // 标记课时完成
  @Post(':courseId/lesson')
  async markLessonComplete(
    @Request() req: any,
    @Param('courseId') courseId: string,
    @Body() body: { week: number; lesson: number },
  ) {
    return this.progressService.markLessonComplete(
      req.user.id,
      courseId,
      body.week,
      body.lesson,
    );
  }

  // 获取我的所有进度
  @Get()
  async getMyProgress(@Request() req: any) {
    return this.progressService.getUserProgress(req.user.id);
  }

  // 获取课程的所有学生进度（教师/管理员）
  @Get('course/:courseId/students')
  async getCourseProgress(@Param('courseId') courseId: string) {
    return this.progressService.getCourseProgress(courseId);
  }
}
