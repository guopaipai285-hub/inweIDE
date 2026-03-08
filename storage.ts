import { useEffect, useState } from 'react';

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

export function useLocalStorageState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return fallback;
    return readJson(key, fallback);
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    writeJson(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
