import { SystemConfig, DEFAULT_SYSTEM_CONFIG } from '../types/config';
import { User, UserRole } from '../types';
import { getAuthHeaders } from '../apiClient';

const STORAGE_KEY = 'futureide_system_config_v1';

const DEFAULT_API_BASE_URL = 'http://localhost:8000';

function getApiBaseUrl() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL as string;
  if (typeof window !== 'undefined' && !window.location.hostname.includes('localhost')) return '';
  return DEFAULT_API_BASE_URL;
}

/**
 * 获取系统配置（本地缓存，用于 Vite 代理端点在开发模式下读取）
 */
export function getSystemConfig(): SystemConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const config = JSON.parse(stored) as SystemConfig;
      if (config.qwen?.apiKey && config.qwen?.apiBase) {
        return config;
      }
    }
  } catch (error) {
    console.error('读取系统配置失败:', error);
  }
  return DEFAULT_SYSTEM_CONFIG;
}

/**
 * 从后端加载完整配置（管理员用）
 */
export async function loadConfigFromBackend(): Promise<{ apiKey: string; apiBase: string; model: string } | null> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/system-config/qwen/full`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * 保存系统配置到后端数据库
 */
export async function saveSystemConfig(
  config: { apiKey: string; apiBase: string; model: string },
  user: User,
): Promise<boolean> {
  if (user.role !== UserRole.ADMIN) {
    console.error('只有管理员可以保存系统配置');
    return false;
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/system-config/qwen`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error('保存配置失败:', error);
      return false;
    }

    // 同时更新本地缓存（开发模式 Vite 代理需要）
    const localConfig: SystemConfig = {
      qwen: config,
      updatedAt: Date.now(),
      updatedBy: user.id,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(localConfig));

    return true;
  } catch (error) {
    console.error('保存系统配置失败:', error);
    return false;
  }
}

/**
 * 测试通义千问 API 连接
 * 先临时保存到后端，然后通过后端调用测试
 */
export async function testQwenConnection(
  apiKey: string,
  apiBase: string,
  model: string,
): Promise<{ success: boolean; message: string }> {
  try {
    // 先临时保存配置到后端（这样后端 AI 对话端点能用最新 Key）
    const saveRes = await fetch(`${getApiBaseUrl()}/api/system-config/qwen`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ apiKey, apiBase, model }),
    });

    if (!saveRes.ok) {
      return { success: false, message: '保存配置失败，无法测试' };
    }

    // 通过后端 AI 对话端点测试
    const response = await fetch(`${getApiBaseUrl()}/api/qwen-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: '你好' }],
        model: 'qwen-turbo',
        temperature: 0.7,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      return {
        success: false,
        message: `连接失败：${error.error || `HTTP ${response.status}`}`,
      };
    }

    const data = await response.json();
    if (data?.choices?.[0]?.message?.content) {
      return { success: true, message: '连接成功！API Key 有效。' };
    }

    return { success: false, message: '连接成功但响应格式异常' };
  } catch (error: any) {
    return {
      success: false,
      message: `连接失败：${error.message || '网络错误'}`,
    };
  }
}
