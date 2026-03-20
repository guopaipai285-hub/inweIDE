import { Injectable, BadRequestException } from '@nestjs/common';
import { SystemConfigService } from '../system-config/system-config.service';
import OpenAI from 'openai';

@Injectable()
export class AiChatService {
  constructor(private systemConfigService: SystemConfigService) {}

  private async getClient(): Promise<{ client: OpenAI; model: string }> {
    const config = (await this.systemConfigService.getConfig('qwen')) as any;
    if (!config?.apiKey) {
      throw new BadRequestException('系统未配置 API Key，请联系管理员在系统配置页面设置');
    }

    // 从 apiBase 提取域名，拼接 OpenAI 兼容路径
    // 用户存的是 https://dashscope.aliyuncs.com/api/v1
    // SDK 需要的是 https://dashscope.aliyuncs.com/compatible-mode/v1
    const apiBase = config.apiBase || 'https://dashscope.aliyuncs.com/api/v1';
    const origin = new URL(apiBase).origin;

    const client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: `${origin}/compatible-mode/v1`,
    });

    return { client, model: config.model || 'qwen-max' };
  }

  // 普通对话（非流式）
  async chat(messages: any[], model?: string, temperature = 0.7) {
    const { client, model: defaultModel } = await this.getClient();

    const completion = await client.chat.completions.create({
      model: model || defaultModel,
      messages,
      temperature,
      stream: false,
    });

    return completion;
  }

  // 流式对话
  async chatStream(messages: any[], model?: string, temperature = 0.7) {
    const { client, model: defaultModel } = await this.getClient();

    const stream = await client.chat.completions.create({
      model: model || defaultModel,
      messages,
      temperature,
      stream: true,
    });

    return stream;
  }
}
