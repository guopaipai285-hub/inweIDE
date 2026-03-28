import { useEffect, useState, useRef } from 'react';

const memoryFallback = new Map<string, string>();

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key) ?? memoryFallback.get(key) ?? null;
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T): boolean {
  const serialized = JSON.stringify(value);
  try {
    localStorage.setItem(key, serialized);
    memoryFallback.delete(key);
    return true;
  } catch (err) {
    memoryFallback.set(key, serialized);
    console.warn('[storage] localStorage 写入失败，已使用内存兜底:', key, err);
    return false;
  }
}

/**
 * 带防抖的 localStorage hook
 * 防止频繁写入造成性能问题
 */
export function useLocalStorageState<T>(
  key: string,
  fallback: T,
  debounceMs: number = 500
) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return fallback;
    return readJson(key, fallback);
  });

  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const latestValueRef = useRef(value);
  latestValueRef.current = value;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 清除之前的定时器
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // 延迟写入
    timeoutRef.current = setTimeout(() => {
      writeJson(key, latestValueRef.current);
    }, debounceMs);

    // 页面关闭时强制写入，防止数据丢失
    const flush = () => writeJson(key, latestValueRef.current);
    window.addEventListener('beforeunload', flush);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      window.removeEventListener('beforeunload', flush);
    };
  }, [key, value, debounceMs]);

  return [value, setValue] as const;
}
