/**
 * ============================================================
 *  FutureIDE — AI 对话 Hook
 * ============================================================
 *
 *  用法（新）：
 *    const { messages, send, isLoading } = useAIChat({
 *      scene: 'STUDENT_ASSISTANT',
 *      context: { courseName: '六足机器人', subject: '机器人工程' },
 *    });
 *
 *  用法（旧，兼容）：
 *    const { messages, send, isLoading } = useAIChat({
 *      systemPrompt: '你是一个友好的编程助手',
 *    });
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
  /** 场景标识符（新方式，推荐） */
  scene?: string;
  /** 动态上下文，传给后端做提示词插值 */
  context?: Record<string, string>;
  /** @deprecated 使用 scene + context 代替。仅为向后兼容保留 */
  systemPrompt?: string;
  /** 使用的模型，默认读后端配置 */
  model?: string;
  /** 温度参数 0-1，默认 0.7 */
  temperature?: number;
  /** 是否启用工具（如 AI 生图），默认 false */
  enableTools?: boolean;
  /** 单次会话最多生图轮数，达到后自动关闭生图能力。0 或不传 = 不限 */
  maxImageRounds?: number;
  /** 用户 ID（用于生图额度控制） */
  userId?: string;
  /** 用户角色：student / teacher / admin */
  userRole?: string;
  /** 初始消息列表（比如一条欢迎语） */
  initialMessages?: ChatMessage[];
  /** 每次 AI 回复后的回调 */
  onResponse?: (message: ChatMessage) => void;
  /** 出错时的回调 */
  onError?: (error: Error) => void;
}

/** Hook 返回值 */
export interface UseAIChatReturn {
  messages: ChatMessage[];
  send: (text: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  clear: () => void;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  /** 本次会话已使用的生图轮数 */
  imageRoundsUsed: number;
  /** 生图能力是否仍然可用（未达上限） */
  canGenerateImage: boolean;
}

// ==================== 内部工具 ====================

function getApiBase(): string {
  try {
    if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL as string;
    // 生产环境使用相对路径，开发环境由 Vite proxy 转发
    return '';
  } catch {
    return '';
  }
}

// ==================== 底层 API 调用 ====================

/** sendToAI 的参数 */
export interface SendToAIOptions {
  /** 完整的消息历史（含本次用户消息） */
  messages: Array<{ role: string; content: string }>;
  /** 场景标识符（新方式，推荐） */
  scene?: string;
  /** 动态上下文 */
  context?: Record<string, string>;
  /** @deprecated 使用 scene + context 代替 */
  systemPrompt?: string;
  /** 模型名称 */
  model?: string;
  /** 温度参数，默认 0.7 */
  temperature?: number;
  /** 是否启用工具（如 AI 生图） */
  enableTools?: boolean;
  /** 用户 ID */
  userId?: string;
  /** 用户角色 */
  userRole?: string;
}

/**
 * 底层 AI 调用函数 —— 发消息给后端，返回 AI 的回复文本。
 *
 * 优先走新端点 /api/ai-chat（传 scene + context）；
 * 若仅传了 systemPrompt，回退到旧端点 /api/qwen-chat。
 */
export async function sendToAI(options: SendToAIOptions): Promise<string> {
  const {
    messages, scene, context, systemPrompt, model, temperature = 0.7,
    enableTools, userId, userRole,
  } = options;
  const base = getApiBase();

  // 新方式：使用 /api/ai-chat
  if (scene) {
    const response = await fetch(`${base}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scene,
        messages,
        context,
        ...(model ? { model } : {}),
        temperature,
        stream: false,
        ...(enableTools ? { enableTools: true, userId, userRole } : {}),
      }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `请求失败 (HTTP ${response.status})`);
    }

    const data = await response.json();
    const aiContent = data?.content;
    if (!aiContent || typeof aiContent !== 'string') {
      throw new Error('AI 返回了空内容');
    }
    return aiContent;
  }

  // 旧方式：回退到 /api/qwen-chat（兼容未迁移的组件）
  const apiMessages: Array<{ role: string; content: string }> = [];
  if (systemPrompt) {
    apiMessages.push({ role: 'system', content: systemPrompt });
  }
  apiMessages.push(...messages);

  const response = await fetch(`${base}/api/qwen-chat`, {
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
    scene,
    context,
    systemPrompt,
    model,
    temperature = 0.7,
    enableTools,
    maxImageRounds = 0,
    userId,
    userRole,
    initialMessages = [],
    onResponse,
    onError,
  } = options;

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageRoundsUsed, setImageRoundsUsed] = useState(0);

  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  // 判断生图能力是否可用：enableTools 开启 + 未达轮数上限
  const canGenerateImage = Boolean(enableTools) && (maxImageRounds <= 0 || imageRoundsUsed < maxImageRounds);

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: trimmed };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setError(null);

    try {
      const chatHistory = [
        ...messagesRef.current.map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: trimmed },
      ];

      const aiContent = await sendToAI({
        messages: chatHistory,
        scene,
        context,
        systemPrompt,
        model,
        temperature,
        // 只在未达轮数上限时启用工具
        enableTools: canGenerateImage,
        userId,
        userRole,
      });

      // 检测 AI 回复中是否包含生图结果
      // 豆包返回的图片 URL 固定包含 volcengine 域名的签名 URL
      if (canGenerateImage && (
        aiContent.includes('volces.com') ||
        aiContent.includes('volcengineapi.com') ||
        aiContent.includes('"success":true') ||
        aiContent.includes('"imageUrl"')
      )) {
        setImageRoundsUsed(prev => prev + 1);
      }

      const aiMsg: ChatMessage = { role: 'assistant', content: aiContent };
      setMessages(prev => [...prev, aiMsg]);
      onResponse?.(aiMsg);
    } catch (err: any) {
      const errMsg = err?.message || '网络错误，请稍后重试';
      setError(errMsg);
      const errorReply: ChatMessage = {
        role: 'assistant',
        content: `抱歉，AI 暂时无法回复：${errMsg}`,
      };
      setMessages(prev => [...prev, errorReply]);
      onError?.(err instanceof Error ? err : new Error(errMsg));
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, scene, context, systemPrompt, model, temperature, enableTools, canGenerateImage, onResponse, onError, userId, userRole]);

  const clear = useCallback(() => {
    setMessages(initialMessages);
    setError(null);
    setImageRoundsUsed(0);
  }, [initialMessages]);

  return { messages, send, isLoading, error, clear, setMessages, imageRoundsUsed, canGenerateImage };
}
