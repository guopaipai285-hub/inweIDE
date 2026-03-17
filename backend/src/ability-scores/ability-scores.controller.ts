import { Controller, Get, Post, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AbilityScoresService } from './ability-scores.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('ability-scores')
@UseGuards(JwtAuthGuard)
export class AbilityScoresController {
  constructor(private abilityScoresService: AbilityScoresService) {}

  // 计算能力评分
  @Post(':courseId/calculate')
  async calculateScore(@Request() req: any, @Param('courseId') courseId: string) {
    return this.abilityScoresService.calculateScore(req.user.id, courseId);
  }

  // 获取能力评分
  @Get(':courseId')
  async getScore(@Request() req: any, @Param('courseId') courseId: string) {
    return this.abilityScoresService.getScore(req.user.id, courseId);
  }

  // 获取我的所有评分
  @Get()
  async getMyScores(@Request() req: any) {
    return this.abilityScoresService.getUserScores(req.user.id);
  }

  // 获取课程排行榜
  @Get('course/:courseId/ranking')
  async getCourseRanking(
    @Param('courseId') courseId: string,
    @Query('limit') limit?: string,
  ) {
    return this.abilityScoresService.getCourseRanking(
      courseId,
      limit ? parseInt(limit) : 10,
    );
  }

  // 获取用户能力概览
  @Get('user/:userId/overview')
  async getUserOverview(@Param('userId') userId: string) {
    return this.abilityScoresService.getUserOverview(userId);
  }
}
