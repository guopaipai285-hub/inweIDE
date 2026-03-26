import { Controller, Post, Body, Res } from '@nestjs/common';
import { AiChatService } from './ai-chat.service';
import { Response } from 'express';

const COURSE_ASSISTANT_SYSTEM_PROMPT = `你是一个专业的课程设计助手，帮助老师设计和优化 STEAM 教育课程内容。

你的能力：
1. 理解老师的教学需求，提供专业的教学设计建议
2. 生成具体的课程内容（教学目标、引入活动、互动环节、作业等）
3. 优化课程描述和教学流程
4. 确保内容符合教学规律和学生认知水平
5. 建议适合的教学方法和评估方式

回复要求：
- 使用中文回复
- 内容具体、可操作
- 适合 K12 阶段的 STEAM 教育
- 每个建议都要考虑课堂时间限制（每课时 45 分钟）`;

@Controller()
export class AiChatController {
  constructor(private aiChatService: AiChatService) {}

  // 通用 AI 对话（IDE 和其他场景使用）
  @Post('qwen-chat')
  async qwenChat(
    @Body() body: { messages: any[]; model?: string; temperature?: number; stream?: boolean },
    @Res() res: Response,
  ) {
    const { messages, model, temperature = 0.7, stream = false } = body;

    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      try {
        const completion = await this.aiChatService.chatStream(messages, model, temperature);
        for await (const chunk of completion) {
          res.write(`data: ${JSON.stringify(chunk)}\n\n`);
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
        const result = await this.aiChatService.chat(messages, model, temperature);
        res.json(result);
      } catch (error: any) {
        console.error('AI Chat Error:', error.message);
        res.status(500).json({ error: '系统服务错误，请稍后重试' });
      }
    }
  }

  // 课程编辑器 AI 助手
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

    const contextPrompt = `当前课程上下文：
- 课程名称：${context.courseTitle}
- 课程分类：${context.courseCategory}
- 当前编辑：第 ${context.selectedWeek} 周「${context.weekTitle}」· 第 ${context.selectedLesson} 课时「${context.lessonTitle}」`;

    const fullMessages = [
      { role: 'system' as const, content: COURSE_ASSISTANT_SYSTEM_PROMPT + '\n\n' + contextPrompt },
      ...messages,
    ];

    try {
      const result = await this.aiChatService.chat(fullMessages, undefined, 0.8);
      const aiContent = result.choices[0]?.message?.content || '抱歉，未能生成回复。';
      return { message: aiContent };
    } catch (error: any) {
      return { message: '抱歉，AI 助手遇到了问题，请稍后重试。' };
    }
  }
}
