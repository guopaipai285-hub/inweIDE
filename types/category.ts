export interface Category {
  id: string;                    // 唯一标识，如 'iot', 'robotics'
  name: string;                  // 显示名称，如 '物联网'
  description: string;           // 分类描述
  color: string;                 // 主题色，如 '#3B82F6'
  icon: string;                  // Material Icons 图标名
  order: number;                 // 排序权重
  isActive: boolean;             // 是否启用
  createdAt: number;
  updatedAt: number;
}

export interface CategoryStore {
  categories: Record<string, Category>;
}
