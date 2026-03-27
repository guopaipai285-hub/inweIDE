import { Injectable, BadRequestException } from '@nestjs/common';
import { SystemConfigService } from '../system-config/system-config.service';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText, streamText, type ModelMessage, type ToolSet } from 'ai';

@Injectable()
export class AiChatService {
  constructor(private systemConfigService: SystemConfigService) {}

  private async getProvider() {
    const config = (await this.systemConfigService.getConfig('qwen')) as any;
    if (!config?.apiKey) {
      throw new BadRequestException('系统未配置 API Key，请联系管理员在系统配置页面设置');
    }

    const apiBase = config.apiBase || 'https://dashscope.aliyuncs.com/api/v1';
    const origin = new URL(apiBase).origin;

    const provider = createOpenAI({
      apiKey: config.apiKey,
      baseURL: `${origin}/compatible-mode/v1`,
    });

    return { provider, defaultModel: config.model || 'qwen-max' };
  }

  /** 非流式对话，返回 { text, usage } */
  async chat(
    messages: ModelMessage[],
    model?: string,
    temperature = 0.7,
  ): Promise<{ text: string; usage: Record<string, unknown> }> {
    const { provider, defaultModel } = await this.getProvider();

    const result = await generateText({
      model: provider(model || defaultModel),
      messages,
      temperature,
    });

    return { text: result.text, usage: result.usage };
  }

  /** 流式对话（支持 tool calling），返回含 textStream 和 pipeTextStreamToResponse 的对象 */
  async chatStream(
    messages: ModelMessage[],
    options?: {
      model?: string;
      temperature?: number;
      tools?: ToolSet;
    },
  ): Promise<{ textStream: AsyncIterable<string>; pipeTextStreamToResponse: (res: any) => void }> {
    const { provider, defaultModel } = await this.getProvider();

    const result = streamText({
      model: provider(options?.model || defaultModel),
      messages,
      temperature: options?.temperature ?? 0.7,
      tools: options?.tools,
    });

    return result;
  }
}
