import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { LearningEventsService } from './learning-events.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LearningEventType } from '@prisma/client';

@Controller('learning-events')
@UseGuards(JwtAuthGuard)
export class LearningEventsController {
  constructor(private learningEventsService: LearningEventsService) {}

  // 批量记录事件
  @Post('batch')
  async batchCreate(
    @Request() req: any,
    @Body()
    body: {
      events: Array<{
        type: LearningEventType;
        courseId?: string;
        data?: any;
        occurredAt?: string;
      }>;
    },
  ) {
    return this.learningEventsService.batchCreate(req.user.id, body.events);
  }

  // 聚合统计
  @Get('summary')
  async getSummary(
    @Request() req: any,
    @Query('courseId') courseId?: string,
  ) {
    return this.learningEventsService.getSummary(req.user.id, courseId);
  }
}
