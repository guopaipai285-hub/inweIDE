import { Controller, Post, Body, Res } from '@nestjs/common';
import { AiChatService } from './ai-chat.service';
import { AiPromptsService } from '../ai-prompts/ai-prompts.service';
import { DoubaoImageService } from './doubao-image.service';
import { createImageTools } from './tools/image-generation.tool';
import { Response } from 'express';
import { type ModelMessage } from 'ai';

@Controller()
export class AiChatController {
  constructor(
    private aiChatService: AiChatService,
    private aiPromptsService: AiPromptsService,
    private doubaoImageService: DoubaoImageService,
  ) {}

  // ─── 新统一端点 ────────────────────────────────────────────

  @Post('ai-chat')
  async aiChat(
    @Body()
    body: {
      scene?: string;
      messages: Array<{ role: string; content: string }>;
      context?: Record<string, string>;
      model?: string;
      temperature?: number;
      stream?: boolean;
      /** 是否启用工具（如生图），默认 false */
      enableTools?: boolean;
      /** 用户 ID（用于生图额度控制） */
      userId?: string;
      /** 用户角色：student / teacher / admin */
      userRole?: string;
    },
    @Res() res: Response,
  ) {
    const {
      scene, messages, context, model, temperature,
      stream = true, enableTools = false,
      userId = 'anonymous', userRole = 'student',
    } = body;

    // 构建完整消息列表：系统提示词 + 用户消息
    const fullMessages: ModelMessage[] = [];

    if (scene) {
      const systemPrompt = this.aiPromptsService.getPrompt(scene, context);
      if (systemPrompt) {
        fullMessages.push({ role: 'system', content: systemPrompt });
      }
    }

    fullMessages.push(
      ...(messages.map((m) => ({
        role: m.role,
        content: m.content,
      })) as ModelMessage[]),
    );

    // 构建工具集（仅在 enableTools 时注入）
    const tools = enableTools
      ? createImageTools(this.doubaoImageService, userId, userRole)
      : undefined;

    if (stream) {
      try {
        const result = await this.aiChatService.chatStream(fullMessages, {
          model,
          temperature,
          tools,
        });

        // 使用 Vercel AI SDK 的流式传输
        result.pipeTextStreamToResponse(res);
      } catch (error: any) {
        console.error('AI Chat Stream Error:', error.message);
        if (!res.headersSent) {
          res.status(500).json({ error: '系统服务错误，请稍后重试' });
        } else {
          res.end();
        }
      }
    } else {
      try {
        const result = await this.aiChatService.chat(fullMessages, model, temperature);
        res.json({
          content: result.text,
          usage: result.usage,
        });
      } catch (error: any) {
        console.error('AI Chat Error:', error.message);
        res.status(500).json({ error: '系统服务错误，请稍后重试' });
      }
    }
  }

  // ─── 旧端点（兼容，待前端迁移后删除） ─────────────────────

  @Post('qwen-chat')
  async qwenChat(
    @Body() body: { messages: any[]; model?: string; temperature?: number; stream?: boolean },
    @Res() res: Response,
  ) {
    const { messages, model, temperature = 0.7, stream = false } = body;

    const fullMessages: ModelMessage[] = messages.map((m) => ({
      role: m.role as ModelMessage['role'],
      content: m.content,
    }));

    if (stream) {
      try {
        const result = await this.aiChatService.chatStream(fullMessages, {
          model,
          temperature,
        });

        // 旧格式 SSE：保持与前端 qwenChatStream 解析器兼容
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        for await (const chunk of result.textStream) {
          // 模拟 OpenAI 格式的 SSE chunk
          const data = {
            choices: [{ delta: { content: chunk } }],
          };
          res.write(`data: ${JSON.stringify(data)}\n\n`);
        }
        res.write('data: [DONE]\n\n');
        res.end();
      } catch (error: any) {
        console.error('AI Chat Stream Error:', error.message);
        res.write(`data: ${JSON.stringify({ error: '系统服务错误，请稍后重试' })}\n\n`);
        res.end();
      }
    } else {
      try {
        const result = await this.aiChatService.chat(fullMessages, model, temperature);
        // 模拟 OpenAI 格式响应
        res.json({
          choices: [{ message: { role: 'assistant', content: result.text } }],
        });
      } catch (error: any) {
        console.error('AI Chat Error:', error.message);
        res.status(500).json({ error: '系统服务错误，请稍后重试' });
      }
    }
  }

  @Post('ai-assistant')
  async aiAssistant(
    @Body()
    body: {
      messages: Array<{ role: 'user' | 'assistant'; content: string }>;
      context: {
        courseTitle: string;
        courseCategory: string;
        selectedWeek: number;
        selectedLesson: number;
        weekTitle: string;
        lessonTitle: string;
      };
    },
  ) {
    const { messages, context } = body;

    const systemPrompt = this.aiPromptsService.getPrompt('COURSE_EDITOR', {
      courseTitle: context.courseTitle,
      courseCategory: context.courseCategory,
      selectedWeek: String(context.selectedWeek),
      selectedLesson: String(context.selectedLesson),
      weekTitle: context.weekTitle,
      lessonTitle: context.lessonTitle,
    });

    const fullMessages = [
      { role: 'system' as const, content: systemPrompt || '' },
      ...messages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    ] satisfies ModelMessage[];

    try {
      const result = await this.aiChatService.chat(fullMessages, undefined, 0.8);
      return { message: result.text || '抱歉，未能生成回复。' };
    } catch (error: any) {
      return { message: '抱歉，AI 助手遇到了问题，请稍后重试。' };
    }
  }
}
