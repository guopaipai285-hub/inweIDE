import { Controller, Get, Put, Body, UseGuards, Request } from '@nestjs/common';
import { UserMemoryService } from './user-memory.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('user-memory')
@UseGuards(JwtAuthGuard)
export class UserMemoryController {
  constructor(private userMemoryService: UserMemoryService) {}

  // 获取当前用户记忆
  @Get()
  async getMemory(@Request() req: any) {
    return this.userMemoryService.getMemory(req.user.id);
  }

  // 更新记忆（合并）
  @Put()
  async updateMemory(
    @Request() req: any,
    @Body()
    body: {
      preferences?: any;
      aiSummary?: any;
      learningProfile?: any;
      teachingProfile?: any;
    },
  ) {
    return this.userMemoryService.updateMemory(req.user.id, body);
  }
}
