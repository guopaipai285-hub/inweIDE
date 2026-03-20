import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { AiConversationsService } from './ai-conversations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiConversationSource } from '@prisma/client';

@Controller('ai-conversations')
@UseGuards(JwtAuthGuard)
export class AiConversationsController {
  constructor(private aiConversationsService: AiConversationsService) {}

  // 同步对话（upsert by sessionId）
  @Post('sync')
  async syncConversation(
    @Request() req: any,
    @Body()
    body: {
      sessionId: string;
      source: AiConversationSource;
      courseId?: string;
      messages: any[];
      context?: any;
    },
  ) {
    return this.aiConversationsService.syncConversation(req.user.id, body);
  }

  // 获取对话列表
  @Get()
  async findAll(
    @Request() req: any,
    @Query('source') source?: AiConversationSource,
    @Query('courseId') courseId?: string,
  ) {
    return this.aiConversationsService.findByUser(req.user.id, {
      source,
      courseId,
    });
  }

  // 获取对话统计（评分用）
  @Get('stats')
  async getStats(
    @Request() req: any,
    @Query('courseId') courseId?: string,
  ) {
    return this.aiConversationsService.getUserConversationStats(
      req.user.id,
      courseId,
    );
  }
}
