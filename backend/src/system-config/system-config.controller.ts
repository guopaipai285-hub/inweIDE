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

  // ─── 豆包图片生成配置 ────────────────────────────────────

  @Get('doubao')
  @UseGuards(JwtAuthGuard)
  async getDoubaoConfig() {
    const config = await this.systemConfigService.getConfig('doubao') as any;
    if (!config) return { configured: false };
    return {
      configured: !!config.apiKey,
      model: config.model || 'doubao-seedream-5-0-260128',
      size: config.size || '1920x1920',
    };
  }

  @Get('doubao/full')
  @UseGuards(JwtAuthGuard)
  async getDoubaoConfigFull(@Request() req: any) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('仅管理员可查看完整配置');
    }
    const config = await this.systemConfigService.getConfig('doubao') as any;
    if (!config) {
      return { apiKey: '', model: 'doubao-seedream-5-0-260128', size: '1920x1920' };
    }
    return config;
  }

  @Put('doubao')
  @UseGuards(JwtAuthGuard)
  async setDoubaoConfig(
    @Request() req: any,
    @Body() body: { apiKey: string; model: string; size: string },
  ) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('仅管理员可修改配置');
    }
    await this.systemConfigService.setConfig('doubao', body, req.user.id);
    return { success: true, message: '豆包配置已保存' };
  }

  // ─── 生图额度配置 ────────────────────────────────────────

  @Get('image-quota')
  @UseGuards(JwtAuthGuard)
  async getImageQuota() {
    const config = await this.systemConfigService.getConfig('image_quota') as any;
    return config || { student: 3, teacher: 10, admin: -1 };
  }

  @Put('image-quota')
  @UseGuards(JwtAuthGuard)
  async setImageQuota(
    @Request() req: any,
    @Body() body: { student: number; teacher: number; admin: number },
  ) {
    if (req.user.role !== 'ADMIN') {
      throw new ForbiddenException('仅管理员可修改额度配置');
    }
    await this.systemConfigService.setConfig('image_quota', body, req.user.id);
    return { success: true, message: '生图额度已更新' };
  }
}
