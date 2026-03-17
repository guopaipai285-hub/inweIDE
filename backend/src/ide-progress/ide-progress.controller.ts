import { Controller, Get, Put, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { IdeProgressService } from './ide-progress.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('ide-progress')
@UseGuards(JwtAuthGuard)
export class IdeProgressController {
  constructor(private ideProgressService: IdeProgressService) {}

  // 获取 IDE 进度
  @Get(':courseId')
  async getProgress(@Request() req: any, @Param('courseId') courseId: string) {
    return this.ideProgressService.getProgress(req.user.id, courseId);
  }

  // 保存 IDE 进度
  @Put(':courseId')
  async saveProgress(
    @Request() req: any,
    @Param('courseId') courseId: string,
    @Body() body: { data: any },
  ) {
    return this.ideProgressService.saveProgress(req.user.id, courseId, body.data);
  }

  // 添加聊天消息
  @Post(':courseId/chat')
  async addChatMessage(
    @Request() req: any,
    @Param('courseId') courseId: string,
    @Body() body: {
      stage: 'brainstorm' | 'modeling' | 'engineering';
      message: {
        role: 'user' | 'ai';
        text: string;
        timestamp: number;
      };
    },
  ) {
    return this.ideProgressService.addChatMessage(
      req.user.id,
      courseId,
      body.stage,
      body.message,
    );
  }

  // 更新当前阶段
  @Put(':courseId/stage')
  async updateStage(
    @Request() req: any,
    @Param('courseId') courseId: string,
    @Body() body: { stage: 'brainstorm' | 'modeling' | 'engineering' | 'simulation' },
  ) {
    return this.ideProgressService.updateStage(req.user.id, courseId, body.stage);
  }

  // 标记设计已生成
  @Post(':courseId/design-generated')
  async markDesignGenerated(@Request() req: any, @Param('courseId') courseId: string) {
    return this.ideProgressService.markDesignGenerated(req.user.id, courseId);
  }

  // 更新运行状态
  @Put(':courseId/running')
  async updateRunningStatus(
    @Request() req: any,
    @Param('courseId') courseId: string,
    @Body() body: { isRunning: boolean },
  ) {
    return this.ideProgressService.updateRunningStatus(req.user.id, courseId, body.isRunning);
  }

  // 获取交互统计
  @Get(':courseId/stats')
  async getStats(@Request() req: any, @Param('courseId') courseId: string) {
    return this.ideProgressService.getInteractionStats(req.user.id, courseId);
  }

  // 获取我的所有 IDE 进度
  @Get()
  async getMyProgress(@Request() req: any) {
    return this.ideProgressService.getUserProgress(req.user.id);
  }

  // 获取课程的所有 IDE 进度（教师/管理员）
  @Get('course/:courseId/students')
  async getCourseProgress(@Param('courseId') courseId: string) {
    return this.ideProgressService.getCourseProgress(courseId);
  }
}
