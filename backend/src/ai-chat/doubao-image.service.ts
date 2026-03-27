import { Injectable, BadRequestException } from '@nestjs/common';
import { SystemConfigService } from '../system-config/system-config.service';

interface DoubaoConfig {
  apiKey: string;
  model: string;
  size: string;
}

interface ImageQuotaConfig {
  student: number;  // 每天张数，-1 = 不限
  teacher: number;
  admin: number;
}

const DEFAULT_QUOTA: ImageQuotaConfig = {
  student: 3,
  teacher: 10,
  admin: -1,
};

const DOUBAO_API_URL = 'https://ark.cn-beijing.volces.com/api/v3/images/generations';

@Injectable()
export class DoubaoImageService {
  /** 内存中的每日计数器：{ "userId:2026-03-27": count } */
  private dailyUsage = new Map<string, number>();

  constructor(private systemConfigService: SystemConfigService) {}

  /** 获取豆包配置 */
  private async getConfig(): Promise<DoubaoConfig> {
    const config = (await this.systemConfigService.getConfig('doubao')) as any;
    if (!config?.apiKey) {
      throw new BadRequestException('豆包图片生成未配置，请管理员在系统配置页面设置 API Key');
    }
    return {
      apiKey: config.apiKey,
      model: config.model || 'doubao-seedream-5-0-260128',
      size: config.size || '1920x1920',
    };
  }

  /** 获取生图额度配置 */
  private async getQuotaConfig(): Promise<ImageQuotaConfig> {
    const config = (await this.systemConfigService.getConfig('image_quota')) as any;
    if (!config) return DEFAULT_QUOTA;
    return {
      student: config.student ?? DEFAULT_QUOTA.student,
      teacher: config.teacher ?? DEFAULT_QUOTA.teacher,
      admin: config.admin ?? DEFAULT_QUOTA.admin,
    };
  }

  /** 获取今日已用次数 */
  private getTodayKey(userId: string): string {
    const today = new Date().toISOString().slice(0, 10); // 2026-03-27
    return `${userId}:${today}`;
  }

  /** 检查用户是否还有额度 */
  async checkQuota(userId: string, role: string): Promise<{ allowed: boolean; used: number; limit: number }> {
    const quota = await this.getQuotaConfig();
    // 只允许已知角色，防止非法角色绕过限制
    const VALID_ROLES = ['student', 'teacher', 'admin'] as const;
    const safeRole = VALID_ROLES.includes(role as any) ? role : 'student';
    const limit = quota[safeRole as keyof ImageQuotaConfig] ?? DEFAULT_QUOTA.student;

    // -1 表示不限
    if (limit === -1) return { allowed: true, used: 0, limit: -1 };

    const key = this.getTodayKey(userId);
    const used = this.dailyUsage.get(key) || 0;

    return { allowed: used < limit, used, limit };
  }

  /** 消耗一次额度 */
  private consumeQuota(userId: string): void {
    const key = this.getTodayKey(userId);
    this.dailyUsage.set(key, (this.dailyUsage.get(key) || 0) + 1);

    // 清理昨天的记录（简单的内存管理）
    const today = new Date().toISOString().slice(0, 10);
    for (const k of this.dailyUsage.keys()) {
      if (!k.endsWith(today)) this.dailyUsage.delete(k);
    }
  }

  /** 文生图 */
  async textToImage(
    prompt: string,
    userId: string,
    role: string,
    options?: { size?: string },
  ): Promise<{ imageUrl: string; size: string }> {
    // 检查额度
    const quotaCheck = await this.checkQuota(userId, role);
    if (!quotaCheck.allowed) {
      throw new BadRequestException(
        `今日生图额度已用完（${quotaCheck.used}/${quotaCheck.limit} 张），明天再试吧`,
      );
    }

    const config = await this.getConfig();

    const response = await fetch(DOUBAO_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        prompt,
        response_format: 'url',
        size: options?.size || config.size,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new BadRequestException(
        `图片生成失败：${(error as any)?.error?.message || `HTTP ${response.status}`}`,
      );
    }

    const data = await response.json();
    const imageUrl = (data as any)?.data?.[0]?.url;
    const size = (data as any)?.data?.[0]?.size || config.size;

    if (!imageUrl) {
      throw new BadRequestException('图片生成失败：未返回图片地址');
    }

    // 成功后消耗额度
    this.consumeQuota(userId);

    return { imageUrl, size };
  }
}
