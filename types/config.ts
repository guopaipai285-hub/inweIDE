export interface SystemConfig {
  qwen: {
    apiKey: string;
    apiBase: string;
    model: string; // 默认 'qwen-plus'
  };
  updatedAt: number;
  updatedBy: string; // 管理员用户 ID
}

export const DEFAULT_SYSTEM_CONFIG: SystemConfig = {
  qwen: {
    apiKey: '',
    apiBase: 'https://dashscope.aliyuncs.com/api/v1',
    model: 'qwen-plus'
  },
  updatedAt: Date.now(),
  updatedBy: ''
};
