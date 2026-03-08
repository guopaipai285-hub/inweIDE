type IDEChatRole = 'ai' | 'user';

type IDEChatMessage = {
  role: IDEChatRole;
  text: string;
};

type BackendChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

type ChatStage = 'brainstorm' | 'modeling' | 'engineering' | 'simulation';

export type IDETelemetryPayload = {
  currentStage: ChatStage;
  designGenerated: boolean;
  isRunning: boolean;
  brainstormChats: Array<{ role: 'ai' | 'user'; text: string }>;
  modelingMessages: Array<{ role: 'ai' | 'user'; text: string }>;
  engineeringMessages: Array<{ role: 'ai' | 'user'; text: string }>;
  updatedAt: number;
};

const DEFAULT_API_BASE_URL = 'http://localhost:8000';

function getApiBaseUrl() {
  return (import.meta.env.VITE_API_URL as string | undefined) ?? DEFAULT_API_BASE_URL;
}

async function parseApiPayload(response: Response) {
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    throw new Error(`请求失败（HTTP ${response.status}）`);
  }
  return payload;
}

function toBackendMessages(messages: IDEChatMessage[]): BackendChatMessage[] {
  return messages.map((message) => ({
    role: message.role === 'ai' ? 'assistant' : 'user',
    content: message.text,
  }));
}

export async function requestIDETextChat(options: {
  projectId: string;
  stage: ChatStage;
  messages: IDEChatMessage[];
  model?: string;
  systemPrompt?: string;
}) {
  const response = await fetch(`${getApiBaseUrl()}/api/ai/text/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      projectId: options.projectId,
      stage: options.stage,
      model: options.model,
      systemPrompt: options.systemPrompt,
      messages: toBackendMessages(options.messages),
    }),
  });

  const payload = await parseApiPayload(response);

  const text = payload?.data?.text ?? payload?.text;
  if (!text || typeof text !== 'string') {
    throw new Error('AI 响应格式异常');
  }

  return {
    text,
    model: payload?.data?.model ?? payload?.model,
  };
}

export async function fetchProjectProgress(userId: string, projectId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/progress/${encodeURIComponent(userId)}/${encodeURIComponent(projectId)}`);
  const payload = await parseApiPayload(response);

  const data = payload?.data?.data;
  if (!data || typeof data !== 'object') {
    return { weeks: {} } as Record<string, unknown>;
  }

  return data as Record<string, unknown>;
}

export async function saveProjectProgress(userId: string, projectId: string, data: Record<string, unknown>) {
  const response = await fetch(`${getApiBaseUrl()}/api/progress/${encodeURIComponent(userId)}/${encodeURIComponent(projectId)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ data }),
  });

  await parseApiPayload(response);
}

export async function fetchProjectSubmissions(userId: string, projectId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/submissions/${encodeURIComponent(userId)}/${encodeURIComponent(projectId)}`);
  const payload = await parseApiPayload(response);

  const items = Array.isArray(payload?.data?.items) ? payload.data.items : [];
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
  userId: string,
  projectId: string,
  submissionsByKey: Record<string, string>,
) {
  const items = Object.entries(submissionsByKey)
    .map(([key, value]) => {
      const match = key.match(/^(\d+)\.(\d+)\.(.+)$/);
      if (!match) return null;
      return {
        week: Number(match[1]),
        lesson: Number(match[2]),
        fieldId: match[3],
        value,
      };
    })
    .filter((item): item is { week: number; lesson: number; fieldId: string; value: string } => Boolean(item));

  const response = await fetch(`${getApiBaseUrl()}/api/submissions/${encodeURIComponent(userId)}/${encodeURIComponent(projectId)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ items }),
  });

  await parseApiPayload(response);
}

export async function fetchIdeProgress(userId: string, projectId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/ide-progress/${encodeURIComponent(userId)}/${encodeURIComponent(projectId)}`);
  const payload = await parseApiPayload(response);
  return (payload?.data?.data ?? null) as IDETelemetryPayload | null;
}

export async function saveIdeProgress(userId: string, projectId: string, data: IDETelemetryPayload) {
  const response = await fetch(`${getApiBaseUrl()}/api/ide-progress/${encodeURIComponent(userId)}/${encodeURIComponent(projectId)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ data }),
  });

  await parseApiPayload(response);
}
