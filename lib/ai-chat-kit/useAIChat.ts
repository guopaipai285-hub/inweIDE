/**
 * ============================================================
 *  FutureIDE — AI 对话 Hook（一键接入）
 * ============================================================
 *
 *  用法：
 *    const { messages, send, isLoading } = useAIChat({
 *      systemPrompt: '你是一个友好的编程助手',
 *    });
 *
 *  参数说明见下方 UseAIChatOptions 注释。
 * ============================================================
 */

import { useState, useCallback, useRef } from 'react';

// ==================== 类型 ====================

/** 单条消息 */
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** Hook 配置项 */
export interface UseAIChatOptions {
  /** AI 的系统提示词（人设 / 场景描述），决定 AI 如何回答 */
  systemPrompt?: string;
  /** 使用的模型，默认读后端配置（一般是 qwen-plus） */
  model?: string;
  /** 温度参数 0-1，越高越随机，默认 0.7 */
  temperature?: number;
  /** 初始消息列表（比如一条欢迎语） */
  initialMessages?: ChatMessage[];
  /** 每次 AI 回复后的回调 */
  onResponse?: (message: ChatMessage) => void;
  /** 出错时的回调 */
  onError?: (error: Error) => void;
}

/** Hook 返回值 */
export interface UseAIChatReturn {
  /** 消息列表 */
  messages: ChatMessage[];
  /** 发送一条用户消息 */
  send: (text: string) => Promise<void>;
  /** AI 是否正在思考 */
  isLoading: boolean;
  /** 最近一次错误（无错误时为 null） */
  error: string | null;
  /** 清空对话历史 */
  clear: () => void;
  /** 直接替换消息列表（高级用法） */
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

// ==================== 内部工具 ====================

const DEFAULT_BACKEND = 'http://localhost:8000';

function getBackendUrl(): string {
  try {
    if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL as string;
    if (typeof window !== 'undefined' && !window.location.hostname.includes('localhost')) return '';
    return DEFAULT_BACKEND;
  } catch {
    return DEFAULT_BACKEND;
  }
}

// ==================== 底层 API 调用（给已有状态管理的组件用） ====================

/** sendToAI 的参数 */
export interface SendToAIOptions {
  /** 完整的消息历史（含本次用户消息） */
  messages: Array<{ role: string; content: string }>;
  /** 系统提示词 */
  systemPrompt?: string;
  /** 模型名称 */
  model?: string;
  /** 温度参数，默认 0.7 */
  temperature?: number;
}

/**
 * 底层 AI 调用函数 —— 发消息给千问，返回 AI 的回复文本。
 *
 * 适用于：组件自己管理消息状态，只需要"把一段对话发给 AI、拿回回复"的场景。
 *
 * 用法：
 *   const reply = await sendToAI({
 *     systemPrompt: '你是创意助手',
 *     messages: [{ role: 'user', content: '你好' }],
 *   });
 *   console.log(reply); // "你好！有什么创意想法？"
 */
export async function sendToAI(options: SendToAIOptions): Promise<string> {
  const { messages, systemPrompt, model, temperature = 0.7 } = options;

  const apiMessages: Array<{ role: string; content: string }> = [];
  if (systemPrompt) {
    apiMessages.push({ role: 'system', content: systemPrompt });
  }
  apiMessages.push(...messages);

  const response = await fetch(`${getBackendUrl()}/api/qwen-chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: apiMessages,
      ...(model ? { model } : {}),
      temperature,
      stream: false,
    }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `请求失败 (HTTP ${response.status})`);
  }

  const data = await response.json();
  const aiContent = data?.choices?.[0]?.message?.content;

  if (!aiContent || typeof aiContent !== 'string') {
    throw new Error('AI 返回了空内容');
  }

  return aiContent;
}

// ==================== Hook 本体 ====================

export function useAIChat(options: UseAIChatOptions = {}): UseAIChatReturn {
  const {
    systemPrompt,
    model,
    temperature = 0.7,
    initialMessages = [],
    onResponse,
    onError,
  } = options;

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 用 ref 保存最新的 messages，避免闭包陈旧问题
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: trimmed };

    // 立即追加用户消息到界面
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setError(null);

    try {
      // 构建发送给后端的完整消息列表
      const apiMessages: Array<{ role: string; content: string }> = [];

      if (systemPrompt) {
        apiMessages.push({ role: 'system', content: systemPrompt });
      }

      // 历史消息 + 本次用户消息
      for (const msg of messagesRef.current) {
        apiMessages.push({ role: msg.role, content: msg.content });
      }
      apiMessages.push({ role: 'user', content: trimmed });

      // 调用 NestJS 后端
      const response = await fetch(`${getBackendUrl()}/api/qwen-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          ...(model ? { model } : {}),
          temperature,
          stream: false,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `请求失败 (HTTP ${response.status})`);
      }

      const data = await response.json();
      const aiContent = data?.choices?.[0]?.message?.content;

      if (!aiContent || typeof aiContent !== 'string') {
        throw new Error('AI 返回了空内容');
      }

      const aiMsg: ChatMessage = { role: 'assistant', content: aiContent };
      setMessages(prev => [...prev, aiMsg]);
      onResponse?.(aiMsg);
    } catch (err: any) {
      const errMsg = err?.message || '网络错误，请稍后重试';
      setError(errMsg);
      // 追加一条错误提示到对话中，让用户看得见
      const errorReply: ChatMessage = {
        role: 'assistant',
        content: `抱歉，AI 暂时无法回复：${errMsg}`,
      };
      setMessages(prev => [...prev, errorReply]);
      onError?.(err instanceof Error ? err : new Error(errMsg));
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, systemPrompt, model, temperature, onResponse, onError]);

  const clear = useCallback(() => {
    setMessages(initialMessages);
    setError(null);
  }, [initialMessages]);

  return { messages, send, isLoading, error, clear, setMessages };
}
