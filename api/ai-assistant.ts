import { getSystemConfig } from '../services/configService';

interface AIAssistantRequest {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  context: {
    courseTitle: string;
    courseCategory: string;
    selectedWeek: number;
    selectedLesson: number;
    weekTitle: string;
    lessonTitle: string;
  };
}

const SYSTEM_PROMPT = `你是一个专业的课程设计助手，帮助老师设计和优化 STEAM 教育课程内容。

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

export async function POST(req: Request) {
  try {
    const { messages, context }: AIAssistantRequest = await req.json();

    // 从配置服务获取 API Key
    const config = getSystemConfig();
    const API_KEY = config.qwen.apiKey;
    const API_BASE = config.qwen.apiBase;

    if (!API_KEY || API_KEY === 'PLACEHOLDER_API_KEY' || API_KEY === '') {
      return new Response(
        JSON.stringify({ message: '系统未配置 API Key，请联系管理员在系统配置页面设置。' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const contextPrompt = `当前课程上下文：
- 课程名称：${context.courseTitle}
- 课程分类：${context.courseCategory}
- 当前编辑：第 ${context.selectedWeek} 周「${context.weekTitle}」· 第 ${context.selectedLesson} 课时「${context.lessonTitle}」`;

    const qwenMessages = [
      { role: 'system' as const, content: SYSTEM_PROMPT + '\n\n' + contextPrompt },
      ...messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }))
    ];

    const response = await fetch(
      `${API_BASE}/services/aigc/text-generation/generation`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: config.qwen.model,
          input: { messages: qwenMessages },
          parameters: {
            temperature: 0.8,
            result_format: 'message',
          }
        })
      }
    );

    if (!response.ok) {
      const error = await response.json();
      return new Response(
        JSON.stringify({ message: `AI 调用失败：${error.message || '未知错误'}` }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const aiContent = data?.output?.choices?.[0]?.message?.content || '抱歉，未能生成回复。';

    return new Response(
      JSON.stringify({ message: aiContent }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('AI 助手 API 错误:', error);
    return new Response(
      JSON.stringify({ message: '抱歉，AI 助手遇到了问题，请稍后重试。' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
