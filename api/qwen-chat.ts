import { getSystemConfig } from '../services/configService';

export async function POST(req: Request) {
  try {
    const { messages, model, temperature = 0.7, stream = false } = await req.json();

    // 从配置服务获取 API Key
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

    const response = await fetch(
      `${API_BASE}/services/aigc/text-generation/generation`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          ...(stream ? { 'X-DashScope-SSE': 'enable' } : {})
        },
        body: JSON.stringify({
          model: DEFAULT_MODEL,
          input: { messages },
          parameters: {
            temperature,
            result_format: 'message',
            ...(stream ? { incremental_output: true } : {})
          }
        })
      }
    );

    if (!response.ok) {
      const error = await response.json();
      return new Response(
        JSON.stringify({ error: error.message || 'API 调用失败' }),
        { status: response.status, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (stream) {
      // 流式响应
      return new Response(response.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive'
        }
      });
    } else {
      // 非流式响应
      const data = await response.json();
      return new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' }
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
