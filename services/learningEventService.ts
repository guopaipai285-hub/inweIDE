// FutureIDE - 学习事件服务
// 事件缓冲 + 批量上报

import { batchCreateLearningEvents } from '../apiClient';
import { readJson, writeJson } from '../storage';

type EventType =
  | 'SESSION_START'
  | 'SESSION_END'
  | 'LESSON_VIEW'
  | 'LESSON_COMPLETE'
  | 'SUBMISSION_CREATE'
  | 'AI_CHAT_START'
  | 'AI_CHAT_MESSAGE'
  | 'IDE_STAGE_CHANGE';

interface LearningEvent {
  type: EventType;
  courseId?: string;
  data?: any;
  occurredAt: string;
}

const BUFFER_SIZE_LIMIT = 20;
const FLUSH_INTERVAL_MS = 30_000;
const OFFLINE_CACHE_KEY = 'futureide_learning_events_pending';

let buffer: LearningEvent[] = [];
let flushTimer: ReturnType<typeof setInterval> | null = null;
let initialized = false;

// 初始化服务
export function initLearningEventService(): void {
  if (initialized) return;
  initialized = true;

  // 恢复离线缓存
  const pending = readJson<LearningEvent[]>(OFFLINE_CACHE_KEY, []);
  if (pending.length > 0) {
    buffer.push(...pending);
    writeJson(OFFLINE_CACHE_KEY, []);
  }

  // 定时 flush
  flushTimer = setInterval(() => {
    flush();
  }, FLUSH_INTERVAL_MS);

  // 页面卸载时 flush
  window.addEventListener('beforeunload', handleBeforeUnload);
}

// 销毁服务
export function destroyLearningEventService(): void {
  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
  window.removeEventListener('beforeunload', handleBeforeUnload);
  initialized = false;
}

// 追踪事件
export function trackEvent(
  type: EventType,
  data?: any,
  courseId?: string,
): void {
  buffer.push({
    type,
    courseId,
    data: data || {},
    occurredAt: new Date().toISOString(),
  });

  // 缓冲区满时自动 flush
  if (buffer.length >= BUFFER_SIZE_LIMIT) {
    flush();
  }
}

// 批量上报
async function flush(): Promise<void> {
  if (buffer.length === 0) return;

  const events = [...buffer];
  buffer = [];

  try {
    await batchCreateLearningEvents(events);
  } catch (err) {
    console.warn('[learningEventService] 上报失败，缓存到本地:', err);
    // 失败时存入离线缓存
    const existing = readJson<LearningEvent[]>(OFFLINE_CACHE_KEY, []);
    writeJson(OFFLINE_CACHE_KEY, [...existing, ...events]);
  }
}

// beforeunload 处理
function handleBeforeUnload(): void {
  if (buffer.length === 0) return;

  // 先存到 localStorage（保底）
  const existing = readJson<LearningEvent[]>(OFFLINE_CACHE_KEY, []);
  writeJson(OFFLINE_CACHE_KEY, [...existing, ...buffer]);

  // 尝试用 sendBeacon 最后发送一次
  const apiBase =
    (import.meta.env.VITE_API_URL as string | undefined) ??
    'http://localhost:8000';
  const token = localStorage.getItem('futureide_auth_token');
  if (token) {
    navigator.sendBeacon(
      `${apiBase}/api/learning-events/batch`,
      new Blob(
        [JSON.stringify({ events: buffer })],
        { type: 'application/json' },
      ),
    );
  }

  buffer = [];
}
