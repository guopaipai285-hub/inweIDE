import { SystemConfig, DEFAULT_SYSTEM_CONFIG } from '../types/config';
import { User, UserRole } from '../types';

const STORAGE_KEY = 'futureide_system_config_v1';

/**
 * 获取系统配置
 * 优先从 localStorage 读取，回退到环境变量
 */
export function getSystemConfig(): SystemConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const config = JSON.parse(stored) as SystemConfig;
      // 验证配置结构
      if (config.qwen?.apiKey && config.qwen?.apiBase) {
        return config;
      }
    }
  } catch (error) {
    console.error('读取系统配置失败:', error);
  }

  // 回退到环境变量（如果有）
  const envApiKey = import.meta.env.QWEN_API_KEY as string | undefined;
  const envApiBase = import.meta.env.QWEN_API_BASE as string | undefined;

  if (envApiKey) {
    return {
      qwen: {
        apiKey: envApiKey,
        apiBase: envApiBase || DEFAULT_SYSTEM_CONFIG.qwen.apiBase,
        model: DEFAULT_SYSTEM_CONFIG.qwen.model
      },
      updatedAt: Date.now(),
      updatedBy: 'env'
    };
  }

  // 返回默认配置
  return DEFAULT_SYSTEM_CONFIG;
}

/**
 * 保存系统配置（仅管理员）
 */
export function saveSystemConfig(config: SystemConfig, user: User): boolean {
  if (user.role !== UserRole.ADMIN) {
    console.error('只有管理员可以保存系统配置');
    return false;
  }

  try {
    const configToSave: SystemConfig = {
      ...config,
      updatedAt: Date.now(),
      updatedBy: user.id
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(configToSave));
    return true;
  } catch (error) {
    console.error('保存系统配置失败:', error);
    return false;
  }
}

/**
 * 测试通义千问 API 连接
 */
export async function testQwenConnection(apiKey: string, apiBase: string): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(
      `${apiBase}/services/aigc/text-generation/generation`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'qwen-turbo',
          input: {
            messages: [
              { role: 'user', content: '你好' }
            ]
          },
          parameters: {
            result_format: 'message',
          }
        })
      }
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      return {
        success: false,
        message: `连接失败：${error.message || `HTTP ${response.status}`}`
      };
    }

    const data = await response.json();
    if (data?.output?.choices?.[0]?.message?.content) {
      return {
        success: true,
        message: '连接成功！API Key 有效。'
      };
    }

    return {
      success: false,
      message: '连接成功但响应格式异常'
    };
  } catch (error: any) {
    return {
      success: false,
      message: `连接失败：${error.message || '网络错误'}`
    };
  }
}
