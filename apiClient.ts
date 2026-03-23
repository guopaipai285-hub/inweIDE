// FutureIDE V1.7 - 前端 API 调用
// 连接到 NestJS 后端

import { IDEChatMessage, IDEStage, TeacherDashboardData, TeacherManagedClass, TeacherAccountRequest, User, UserRole } from './types';
import { getSystemConfig } from './services/configService';

// ============================================
// 配置
// ============================================

const DEFAULT_API_BASE_URL = 'http://localhost:8000';

function getApiBaseUrl() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL as string;
  if (typeof window !== 'undefined' && !window.location.hostname.includes('localhost')) return '';
  return DEFAULT_API_BASE_URL;
}

// JWT Token 管理
let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('futureide_auth_token', token);
  } else {
    localStorage.removeItem('futureide_auth_token');
  }
}

export function getAuthToken(): string | null {
  if (!authToken) {
    authToken = localStorage.getItem('futureide_auth_token');
  }
  return authToken;
}

export function getAuthHeaders(): HeadersInit {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: '请求失败' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }
  return response.json();
}

// ============================================
// 认证 API
// ============================================

export async function registerUser(data: {
  name: string;
  studentId: string;
  email?: string;
  gender?: string;
  age?: number;
  avatar?: string;
  role: UserRole;
}) {
  const response = await fetch(`${getApiBaseUrl()}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = await handleResponse<{ user: User; token: string }>(response);
  setAuthToken(result.token);
  return result;
}

export async function loginUser(studentId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentId }),
  });
  const result = await handleResponse<{ user: User; token: string }>(response);
  setAuthToken(result.token);
  return result;
}

export async function adminLogin(username: string, password: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const result = await handleResponse<{ user: User; token: string }>(response);
  setAuthToken(result.token);
  return result;
}

export async function getCurrentUser() {
  const response = await fetch(`${getApiBaseUrl()}/api/auth/me`, {
    headers: getAuthHeaders(),
  });
  return handleResponse<User>(response);
}

export function logout() {
  setAuthToken(null);
}

export async function fetchTeacherDashboard() {
  const response = await fetch(`${getApiBaseUrl()}/api/users/teacher-dashboard`, {
    headers: getAuthHeaders(),
  });
  return handleResponse<TeacherDashboardData>(response);
}

export async function updateTeacherDashboard(data: {
  classes: TeacherManagedClass[];
  accountRequests: TeacherAccountRequest[];
}) {
  const response = await fetch(`${getApiBaseUrl()}/api/users/teacher-dashboard`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse<TeacherDashboardData>(response);
}

// ============================================
// 课程 API
// ============================================

export async function fetchCourses(filters?: {
  categoryId?: string;
  authorId?: string;
  status?: string;
  visibility?: string;
}) {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
  }

  const response = await fetch(
    `${getApiBaseUrl()}/api/courses?${params}`,
    { headers: getAuthHeaders() }
  );
  return handleResponse<{ courses: any[]; meta: any }>(response);
}

export async function fetchCourse(courseId: string) {
  const response = await fetch(
    `${getApiBaseUrl()}/api/courses/${courseId}`,
    { headers: getAuthHeaders() }
  );
  return handleResponse<any>(response);
}

export async function createCourse(data: any) {
  const response = await fetch(`${getApiBaseUrl()}/api/courses`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse<any>(response);
}

export async function updateCourse(courseId: string, data: any) {
  const response = await fetch(`${getApiBaseUrl()}/api/courses/${courseId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse<any>(response);
}

export async function publishCourse(courseId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/courses/${courseId}/publish`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return handleResponse<any>(response);
}

// ============================================
// 选课 API
// ============================================

export async function enrollCourse(courseId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/enrollments?courseId=${courseId}`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return handleResponse<any>(response);
}

export async function unenrollCourse(courseId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/enrollments/${courseId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return handleResponse<any>(response);
}

export async function fetchMyCourses(status?: string) {
  const params = status ? `?status=${status}` : '';
  const response = await fetch(
    `${getApiBaseUrl()}/api/enrollments/my-courses${params}`,
    { headers: getAuthHeaders() }
  );
  return handleResponse<any[]>(response);
}

// ============================================
// 学习进度 API
// ============================================

export async function fetchProjectProgress(userId: string, courseId: string) {
  const response = await fetch(
    `${getApiBaseUrl()}/api/progress/${courseId}`,
    { headers: getAuthHeaders() }
  );
  const result = await handleResponse<{ data: any }>(response);
  return result.data || { weeks: {} };
}

export async function saveProjectProgress(userId: string, courseId: string, data: any) {
  const response = await fetch(`${getApiBaseUrl()}/api/progress/${courseId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ data }),
  });
  return handleResponse<any>(response);
}

export async function markLessonComplete(courseId: string, week: number, lesson: number) {
  const response = await fetch(`${getApiBaseUrl()}/api/progress/${courseId}/lesson`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ week, lesson }),
  });
  return handleResponse<any>(response);
}

// ============================================
// 作业提交 API
// ============================================

export async function fetchProjectSubmissions(userId: string, courseId: string) {
  const response = await fetch(
    `${getApiBaseUrl()}/api/submissions/course/${courseId}`,
    { headers: getAuthHeaders() }
  );
  const submissions = await handleResponse<any[]>(response);

  // 转换为 key-value 格式
  const map: Record<string, string> = {};
  submissions.forEach(item => {
    const key = `${item.week}.${item.lesson}.${item.fieldId}`;
    map[key] = item.value;
  });

  return map;
}

export async function saveProjectSubmissions(
  userId: string,
  courseId: string,
  submissionsByKey: Record<string, string>
) {
  // 转换为数组格式并逐个提交
  const promises = Object.entries(submissionsByKey).map(([key, value]) => {
    const match = key.match(/^(\d+)\.(\d+)\.(.+)$/);
    if (!match) return Promise.resolve();

    return fetch(`${getApiBaseUrl()}/api/submissions`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        courseId,
        week: Number(match[1]),
        lesson: Number(match[2]),
        fieldId: match[3],
        value,
      }),
    });
  });

  await Promise.all(promises);
}

// ============================================
// IDE 进度 API
// ============================================

export type IDETelemetryPayload = {
  currentStage: IDEStage;
  designGenerated: boolean;
  isRunning: boolean;
  brainstormChats: IDEChatMessage[];
  modelingMessages: IDEChatMessage[];
  engineeringMessages: IDEChatMessage[];
  updatedAt: number;
};

export async function fetchIdeProgress(userId: string, courseId: string) {
  const response = await fetch(
    `${getApiBaseUrl()}/api/ide-progress/${courseId}`,
    { headers: getAuthHeaders() }
  );
  const result = await handleResponse<{ data: any }>(response);
  return result.data as IDETelemetryPayload | null;
}

export async function saveIdeProgress(userId: string, courseId: string, data: IDETelemetryPayload) {
  const response = await fetch(`${getApiBaseUrl()}/api/ide-progress/${courseId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ data }),
  });
  return handleResponse<any>(response);
}

// ============================================
// 能力评分 API
// ============================================

export async function calculateAbilityScore(courseId: string) {
  const response = await fetch(`${getApiBaseUrl()}/api/ability-scores/${courseId}/calculate`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return handleResponse<any>(response);
}

export async function fetchAbilityScore(courseId: string) {
  const response = await fetch(
    `${getApiBaseUrl()}/api/ability-scores/${courseId}`,
    { headers: getAuthHeaders() }
  );
  return handleResponse<any>(response);
}

export async function fetchMyAbilityScores() {
  const response = await fetch(
    `${getApiBaseUrl()}/api/ability-scores`,
    { headers: getAuthHeaders() }
  );
  return handleResponse<any[]>(response);
}

export async function fetchCourseRanking(courseId: string, limit: number = 10) {
  const response = await fetch(
    `${getApiBaseUrl()}/api/ability-scores/course/${courseId}/ranking?limit=${limit}`,
    { headers: getAuthHeaders() }
  );
  return handleResponse<any[]>(response);
}

export async function fetchUserAbilityOverview(userId: string) {
  const response = await fetch(
    `${getApiBaseUrl()}/api/ability-scores/user/${userId}/overview`,
    { headers: getAuthHeaders() }
  );
  return handleResponse<any>(response);
}

// ============================================
// AI 对话同步 API
// ============================================

export async function syncAiConversation(dto: {
  sessionId: string;
  source: string;
  courseId?: string;
  messages: any[];
  context?: any;
}) {
  const response = await fetch(`${getApiBaseUrl()}/api/ai-conversations/sync`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(dto),
  });
  return handleResponse<any>(response);
}

export async function fetchAiConversations(filters?: {
  source?: string;
  courseId?: string;
}) {
  const params = new URLSearchParams();
  if (filters?.source) params.append('source', filters.source);
  if (filters?.courseId) params.append('courseId', filters.courseId);

  const response = await fetch(
    `${getApiBaseUrl()}/api/ai-conversations?${params}`,
    { headers: getAuthHeaders() },
  );
  return handleResponse<any[]>(response);
}

// ============================================
// 学习事件 API
// ============================================

export async function batchCreateLearningEvents(
  events: Array<{
    type: string;
    courseId?: string;
    data?: any;
    occurredAt?: string;
  }>,
) {
  const response = await fetch(
    `${getApiBaseUrl()}/api/learning-events/batch`,
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ events }),
    },
  );
  return handleResponse<any>(response);
}

// ============================================
// 用户记忆 API
// ============================================

export async function fetchUserMemory() {
  const response = await fetch(`${getApiBaseUrl()}/api/user-memory`, {
    headers: getAuthHeaders(),
  });
  return handleResponse<any>(response);
}

export async function updateUserMemory(data: {
  preferences?: any;
  aiSummary?: any;
  learningProfile?: any;
  teachingProfile?: any;
}) {
  const response = await fetch(`${getApiBaseUrl()}/api/user-memory`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse<any>(response);
}

// ============================================
// AI 聊天 API（保持原有实现）
// ============================================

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
  const text = data?.output?.choices?.[0]?.message?.content;

  if (!text || typeof text !== 'string') {
    throw new Error('AI 响应格式异常');
  }

  return {
    text,
    model: data?.model || options.model || getSystemConfig().qwen.model,
  };
}
