import { IDEChatMessage, IDEStage } from './types';
import { getSystemConfig } from './services/configService';
import { getAuthHeaders } from './utils/authToken';

type BackendChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

export type IDETelemetryPayload = {
  currentStage: IDEStage;
  designGenerated: boolean;
  isRunning: boolean;
  brainstormChats: IDEChatMessage[];
  modelingMessages: IDEChatMessage[];
  engineeringMessages: IDEChatMessage[];
  updatedAt: number;
};

const DEFAULT_API_BASE_URL = 'http://localhost:8000';

function getApiBaseUrl() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL as string;
  if (typeof window !== 'undefined' && !window.location.hostname.includes('localhost')) return '';
  return DEFAULT_API_BASE_URL;
}

async function parseApiPayload(response: Response) {
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    throw new Error(`请求失败（HTTP ${response.status}）`);
  }
  return payload;
}

export async function requestIDETextChat(options: {
  projectId: string;
  stage: IDEStage;
  messages: IDEChatMessage[];
  model?: string;
  systemPrompt?: string;
}) {
  // 构建通义千问消息格式
  const qwenMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];

  // 添加系统提示
  if (options.systemPrompt) {
    qwenMessages.push({
      role: 'system',
      content: options.systemPrompt
    });
  }

  // 转换消息格式
  options.messages.forEach(msg => {
    qwenMessages.push({
      role: msg.role === 'ai' ? 'assistant' : 'user',
      content: msg.text
    });
  });

  // 调用通义千问 API（通过 NestJS 后端）
  const response = await fetch(`${getApiBaseUrl()}/api/qwen-chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: qwenMessages,
      model: options.model || getSystemConfig().qwen.model,
      temperature: 0.7,
      stream: false
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: '未知错误' }));
    throw new Error(`请求失败：${error.error || `HTTP ${response.status}`}`);
  }

  const data = await response.json();
  // OpenAI 兼容格式
  const text = data?.choices?.[0]?.message?.content;

  if (!text || typeof text !== 'string') {
    throw new Error('AI 响应格式异常');
  }

  return {
    text,
    model: data?.model || options.model || getSystemConfig().qwen.model,
  };
}

export async function fetchProjectProgress(_userId: string, courseId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/progress/${encodeURIComponent(courseId)}`, {
    headers: getAuthHeaders(),
  });
  const payload = await parseApiPayload(response);

  const data = payload?.data?.data ?? payload?.data;
  if (!data || typeof data !== 'object') {
    return { weeks: {} } as Record<string, unknown>;
  }

  return data as Record<string, unknown>;
}

export async function saveProjectProgress(_userId: string, courseId: string, data: Record<string, unknown>) {
  const response = await fetch(`${getApiBaseUrl()}/api/progress/${encodeURIComponent(courseId)}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ data }),
  });

  await parseApiPayload(response);
}

export async function fetchProjectSubmissions(_userId: string, courseId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/submissions/course/${encodeURIComponent(courseId)}`, {
    headers: getAuthHeaders(),
  });
  const payload = await parseApiPayload(response);

  const items = Array.isArray(payload?.data?.items) ? payload.data.items : (Array.isArray(payload) ? payload : []);
  const map: Record<string, string> = {};

  for (const item of items) {
    const week = Number(item?.week);
    const lesson = Number(item?.lesson);
    const fieldId = typeof item?.fieldId === 'string' ? item.fieldId : '';
    if (!week || !lesson || !fieldId) continue;
    const key = `${week}.${lesson}.${fieldId}`;
    map[key] = String(item?.value ?? '');
  }

  return map;
}

export async function saveProjectSubmissions(
  _userId: string,
  courseId: string,
  submissionsByKey: Record<string, string>,
) {
  const items = Object.entries(submissionsByKey)
    .map(([key, value]) => {
      const match = key.match(/^(\d+)\.(\d+)\.(.+)$/);
      if (!match) return null;
      return {
        courseId,
        week: Number(match[1]),
        lesson: Number(match[2]),
        fieldId: match[3],
        value,
      };
    })
    .filter((item): item is { courseId: string; week: number; lesson: number; fieldId: string; value: string } => Boolean(item));

  // 后端是逐条 POST，批量提交
  for (const item of items) {
    const response = await fetch(`${getApiBaseUrl()}/api/submissions`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(item),
    });
    await parseApiPayload(response);
  }
}

export async function fetchIdeProgress(_userId: string, courseId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/ide-progress/${encodeURIComponent(courseId)}`, {
    headers: getAuthHeaders(),
  });
  const payload = await parseApiPayload(response);
  return (payload?.data?.data ?? payload?.data ?? null) as IDETelemetryPayload | null;
}

export async function saveIdeProgress(_userId: string, courseId: string, data: IDETelemetryPayload) {
  const response = await fetch(`${getApiBaseUrl()}/api/ide-progress/${encodeURIComponent(courseId)}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ data }),
  });

  await parseApiPayload(response);
}
