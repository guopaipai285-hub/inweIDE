import OpenAI from 'openai';
import { getSystemConfig } from '../services/configService';

export async function POST(req: Request) {
  try {
    const { messages, model, temperature = 0.7, stream = false } = await req.json();

    const config = getSystemConfig();
    const API_KEY = config.qwen.apiKey;
    const API_BASE = config.qwen.apiBase;
    const DEFAULT_MODEL = model || config.qwen.model;

    if (!API_KEY || API_KEY === 'PLACEHOLDER_API_KEY' || API_KEY === '') {
      return new Response(
        JSON.stringify({ error: '系统未配置 API Key，请联系管理员在系统配置页面设置' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const origin = new URL(API_BASE).origin;
    const client = new OpenAI({
      apiKey: API_KEY,
      baseURL: `${origin}/compatible-mode/v1`,
    });

    if (stream) {
      const completion = await client.chat.completions.create({
        model: DEFAULT_MODEL,
        messages,
        temperature,
        stream: true,
      });

      // 将 SDK 的流转换为 SSE 格式
      const encoder = new TextEncoder();
      const readable = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of completion) {
              const content = chunk.choices[0]?.delta?.content || '';
              if (content) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
              }
            }
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          } catch (err) {
            controller.error(err);
          }
        },
      });

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    } else {
      const completion = await client.chat.completions.create({
        model: DEFAULT_MODEL,
        messages,
        temperature,
        stream: false,
      });

      return new Response(JSON.stringify(completion), {
        headers: { 'Content-Type': 'application/json' },
      });
    }
  } catch (error: any) {
    console.error('通义千问 API 错误:', error);
    return new Response(
      JSON.stringify({ error: error.message || '调用失败' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
