import axios from 'axios';

const API_KEY = import.meta.env.VITE_QWEN_API_KEY;
const API_BASE = import.meta.env.VITE_QWEN_API_BASE || 'https://dashscope.aliyuncs.com/api/v1';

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
 * 调用通义千问对话 API
 */
export const qwenChat = async (options: QwenChatOptions): Promise<string> => {
  if (!API_KEY || API_KEY === 'PLACEHOLDER_API_KEY') {
    throw new Error('请配置有效的通义千问 API Key');
  }

  const {
    messages,
    model = 'qwen-turbo',  // 可选: qwen-turbo, qwen-plus, qwen-max
    temperature = 0.7,
    maxTokens = 2000
  } = options;

  try {
    const response = await axios.post(
      `${API_BASE}/services/aigc/text-generation/generation`,
      {
        model: model,
        input: {
          messages: messages
        },
        parameters: {
          temperature: temperature,
          max_tokens: maxTokens,
          result_format: 'message'
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.output?.choices?.[0]?.message?.content) {
      return response.data.output.choices[0].message.content;
    }

    throw new Error('API 返回格式异常');
  } catch (error: any) {
    console.error('通义千问 API 错误:', error);
    throw new Error(error.response?.data?.message || '调用失败');
  }
};

/**
 * 流式对话（支持打字机效果）
 */
export const qwenChatStream = async (
  options: QwenChatOptions,
  onChunk: (text: string) => void
): Promise<void> => {
  if (!API_KEY || API_KEY === 'PLACEHOLDER_API_KEY') {
    throw new Error('请配置有效的通义千问 API Key');
  }

  const {
    messages,
    model = 'qwen-turbo',
    temperature = 0.7
  } = options;

  try {
    const response = await fetch(
      `${API_BASE}/services/aigc/text-generation/generation`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          'X-DashScope-SSE': 'enable'
        },
        body: JSON.stringify({
          model: model,
          input: { messages },
          parameters: {
            temperature,
            result_format: 'message',
            incremental_output: true
          }
        })
      }
    );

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
          try {
            const data = JSON.parse(line.slice(5));
            const content = data.output?.choices?.[0]?.message?.content;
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
