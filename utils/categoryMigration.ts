import { Category } from '../types/category';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'iot',
    name: '物联网',
    description: '智能设备与传感器应用',
    color: '#3B82F6',
    icon: 'sensors',
    order: 1,
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'robotics',
    name: '机器人',
    description: '机器人设计与控制',
    color: '#8B5CF6',
    icon: 'smart_toy',
    order: 2,
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'ai',
    name: 'AI 模型',
    description: '人工智能与机器学习',
    color: '#EC4899',
    icon: 'psychology',
    order: 3,
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'design',
    name: '设计',
    description: '创意设计与建模',
    color: '#F59E0B',
    icon: 'palette',
    order: 4,
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'visualization',
    name: '可视化',
    description: '数据可视化与图表',
    color: '#06B6D4',
    icon: 'bar_chart',
    order: 5,
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'art',
    name: '艺术',
    description: '数字艺术创作',
    color: '#EF4444',
    icon: 'brush',
    order: 6,
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'drone',
    name: '无人机',
    description: '无人机设计与飞行',
    color: '#10B981',
    icon: 'flight',
    order: 7,
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'interaction',
    name: '交互',
    description: '交互设计与体验',
    color: '#6366F1',
    icon: 'touch_app',
    order: 8,
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
];

// 分类名称到 ID 的映射（用于数据迁移）
export const CATEGORY_NAME_TO_ID: Record<string, string> = {
  '物联网': 'iot',
  '机器人': 'robotics',
  'AI 模型': 'ai',
  '设计': 'design',
  '可视化': 'visualization',
  '艺术': 'art',
  '无人机': 'drone',
  '交互': 'interaction'
};
