// FutureIDE - AI 对话管理服务
// 管理 AI 对话的 localStorage 缓存 + 后端同步

import { readJson, writeJson } from '../storage';
import { syncAiConversation } from '../apiClient';

type AiSource =
  | 'IDE_BRAINSTORM'
  | 'IDE_MODELING'
  | 'IDE_ENGINEERING'
  | 'COURSE_EDITOR'
  | 'COURSE_CREATOR';

interface ConversationMessage {
  role: 'user' | 'ai' | 'assistant';
  text?: string;
  content?: string;
  timestamp?: number;
}

interface CachedConversation {
  sessionId: string;
  source: AiSource;
  userId: string;
  courseId?: string;
  messages: ConversationMessage[];
  context?: any;
  dirty: boolean;
  createdAt: number;
  updatedAt: number;
}

// localStorage 缓存键
function getCacheKey(source: AiSource, userId: string, courseId?: string) {
  return `futureide_ai_conv_${source}_${userId}_${courseId || 'none'}`;
}

// 生成 sessionId
function generateSessionId(source: AiSource, userId: string, courseId?: string) {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${source}_${userId}_${courseId || 'none'}_${ts}_${rand}`;
}

// 同步防抖定时器
const syncTimers = new Map<string, ReturnType<typeof setTimeout>>();

// 获取或创建会话
export function getOrCreateSession(
  source: AiSource,
  userId: string,
  courseId?: string,
  context?: any,
): CachedConversation {
  const cacheKey = getCacheKey(source, userId, courseId);
  const cached = readJson<CachedConversation | null>(cacheKey, null);

  if (cached) {
    return cached;
  }

  const session: CachedConversation = {
    sessionId: generateSessionId(source, userId, courseId),
    source,
    userId,
    courseId,
    messages: [],
    context,
    dirty: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  writeJson(cacheKey, session);
  return session;
}

// 追加消息并标记 dirty
export function appendMessage(
  source: AiSource,
  userId: string,
  courseId: string | undefined,
  message: ConversationMessage,
): void {
  const cacheKey = getCacheKey(source, userId, courseId);
  const session = readJson<CachedConversation | null>(cacheKey, null);
  if (!session) return;

  session.messages.push({
    ...message,
    timestamp: message.timestamp || Date.now(),
  });
  session.dirty = true;
  session.updatedAt = Date.now();

  writeJson(cacheKey, session);

  // 防抖 2s 后自动同步
  scheduleSyncToBackend(source, userId, courseId);
}

// 批量设置消息（用于整体覆盖场景）
export function setMessages(
  source: AiSource,
  userId: string,
  courseId: string | undefined,
  messages: ConversationMessage[],
): void {
  const cacheKey = getCacheKey(source, userId, courseId);
  const session = readJson<CachedConversation | null>(cacheKey, null);
  if (!session) return;

  session.messages = messages;
  session.dirty = true;
  session.updatedAt = Date.now();

  writeJson(cacheKey, session);

  scheduleSyncToBackend(source, userId, courseId);
}

// 防抖同步到后端
function scheduleSyncToBackend(
  source: AiSource,
  userId: string,
  courseId?: string,
): void {
  const cacheKey = getCacheKey(source, userId, courseId);

  const existing = syncTimers.get(cacheKey);
  if (existing) clearTimeout(existing);

  syncTimers.set(
    cacheKey,
    setTimeout(() => {
      syncToBackend(source, userId, courseId);
      syncTimers.delete(cacheKey);
    }, 2000),
  );
}

// 同步到后端
async function syncToBackend(
  source: AiSource,
  userId: string,
  courseId?: string,
): Promise<void> {
  const cacheKey = getCacheKey(source, userId, courseId);
  const session = readJson<CachedConversation | null>(cacheKey, null);
  if (!session || !session.dirty || session.messages.length === 0) return;

  try {
    await syncAiConversation({
      sessionId: session.sessionId,
      source: session.source,
      courseId: session.courseId,
      messages: session.messages,
      context: session.context,
    });

    // 同步成功，清除 dirty 标记
    session.dirty = false;
    writeJson(cacheKey, session);
  } catch (err) {
    console.warn('[aiConversationService] 同步失败，稍后重试:', err);
  }
}

// 强制立即同步所有 dirty 会话（用于 beforeunload）
export function flushAllDirty(): void {
  syncTimers.forEach((timer) => clearTimeout(timer));
  syncTimers.clear();

  // 遍历所有可能的缓存键
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith('futureide_ai_conv_')) continue;

    try {
      const session = JSON.parse(
        localStorage.getItem(key) || '',
      ) as CachedConversation;
      if (session.dirty && session.messages.length > 0) {
        // 使用 sendBeacon 进行最后的同步尝试
        const apiBase =
          (import.meta.env.VITE_API_URL as string | undefined) ??
          'http://localhost:8000';
        const token = localStorage.getItem('futureide_auth_token');
        if (token) {
          navigator.sendBeacon(
            `${apiBase}/api/ai-conversations/sync`,
            new Blob(
              [
                JSON.stringify({
                  sessionId: session.sessionId,
                  source: session.source,
                  courseId: session.courseId,
                  messages: session.messages,
                  context: session.context,
                }),
              ],
              { type: 'application/json' },
            ),
          );
        }
      }
    } catch {
      // ignore parse errors
    }
  }
}
