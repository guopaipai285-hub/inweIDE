const DEFAULT_API_BASE_URL = 'http://localhost:8000';

function getApiBaseUrl() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL as string;
  if (typeof window !== 'undefined' && !window.location.hostname.includes('localhost')) return '';
  return DEFAULT_API_BASE_URL;
}

interface QwenMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface QwenChatOptions {
  messages: QwenMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * 调用通义千问对话 API（通过 NestJS 后端，OpenAI 兼容格式）
 */
export const qwenChat = async (options: QwenChatOptions): Promise<string> => {
  const {
    messages,
    model = 'qwen-max',
    temperature = 0.7,
    maxTokens = 2000
  } = options;

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/qwen-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages,
        model,
        temperature,
        maxTokens,
        stream: false
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'API 调用失败');
    }

    const data = await response.json();

    // OpenAI 兼容格式
    if (data.choices?.[0]?.message?.content) {
      return data.choices[0].message.content;
    }

    throw new Error('API 返回格式异常');
  } catch (error: any) {
    console.error('通义千问 API 错误:', error);
    throw new Error(error.message || '调用失败');
  }
};

/**
 * 流式对话（支持打字机效果，通过后端代理）
 */
export const qwenChatStream = async (
  options: QwenChatOptions,
  onChunk: (text: string) => void
): Promise<void> => {
  const {
    messages,
    model = 'qwen-max',
    temperature = 0.7
  } = options;

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/qwen-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages,
        model,
        temperature,
        stream: true
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error('无法读取响应流');
    }

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data:')) {
          const payload = line.slice(5).trim();
          if (payload === '[DONE]') break;
          try {
            const data = JSON.parse(payload);
            // OpenAI 兼容格式
            const content = data.choices?.[0]?.delta?.content;
            if (content) {
              onChunk(content);
            }
          } catch (e) {
            // 忽略解析错误
          }
        }
      }
    }
  } catch (error: any) {
    console.error('通义千问流式 API 错误:', error);
    throw error;
  }
};
