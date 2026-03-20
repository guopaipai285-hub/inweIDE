import { Controller, Get, Put, Body, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { SystemConfigService } from './system-config.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('system-config')
export class SystemConfigController {
  constructor(private systemConfigService: SystemConfigService) {}

  // 获取通义千问配置（公开 - 所有登录用户可读，但隐藏 API Key）
  @Get('qwen')
  @UseGuards(JwtAuthGuard)
  async getQwenConfig() {
    const config = await this.systemConfigService.getConfig('qwen') as any;
    if (!config) {
      return { configured: false };
    }
    // 返回配置但隐藏完整 API Key
    return {
      configured: !!config.apiKey,
      apiBase: config.apiBase || 'https://dashscope.aliyuncs.com/api/v1',
      model: config.model || 'qwen-max',
    };
  }

  // 获取完整配置（管理员专用 - 包含 API Key）
  @Get('qwen/full')
  @UseGuards(JwtAuthGuard)
  async getQwenConfigFull(@Request() req: any) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('仅管理员可查看完整配置');
    }
    const config = await this.systemConfigService.getConfig('qwen') as any;
    if (!config) {
      return { apiKey: '', apiBase: 'https://dashscope.aliyuncs.com/api/v1', model: 'qwen-max' };
    }
    return config;
  }

  // 更新通义千问配置（管理员专用）
  @Put('qwen')
  @UseGuards(JwtAuthGuard)
  async setQwenConfig(
    @Request() req: any,
    @Body() body: { apiKey: string; apiBase: string; model: string },
  ) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('仅管理员可修改配置');
    }
    await this.systemConfigService.setConfig('qwen', body, req.user.id);
    return { success: true, message: '配置已保存' };
  }
}
