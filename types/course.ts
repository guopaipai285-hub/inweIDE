// 课程可见性枚举
export enum CourseVisibility {
  PRIVATE = 'private',   // 私有(仅作者可见)
  SCHOOL = 'school',     // 校内可见(仅本校师生可见)
  PUBLIC = 'public',     // 公开(所有人可见)
  DRAFT = 'draft'        // 草稿(仅作者可见)
}

export function normalizeCourseVisibility(value: unknown): CourseVisibility {
  const normalized = String(value ?? '').trim().toLowerCase();
  switch (normalized) {
    case CourseVisibility.PRIVATE:
      return CourseVisibility.PRIVATE;
    case CourseVisibility.SCHOOL:
      return CourseVisibility.SCHOOL;
    case CourseVisibility.PUBLIC:
      return CourseVisibility.PUBLIC;
    case CourseVisibility.DRAFT:
      return CourseVisibility.DRAFT;
    default:
      return CourseVisibility.DRAFT;
  }
}

export function getCourseVisibilityLabel(visibility: CourseVisibility): string {
  switch (visibility) {
    case CourseVisibility.PUBLIC:
      return '完全公开';
    case CourseVisibility.SCHOOL:
      return '仅本校师生可见';
    case CourseVisibility.PRIVATE:
      return '仅发布者个人可见';
    case CourseVisibility.DRAFT:
    default:
      return '草稿';
  }
}

export function getCourseVisibilityIcon(visibility: CourseVisibility): string {
  switch (visibility) {
    case CourseVisibility.PUBLIC:
      return 'public';
    case CourseVisibility.SCHOOL:
      return 'school';
    case CourseVisibility.PRIVATE:
      return 'lock';
    case CourseVisibility.DRAFT:
    default:
      return 'draft';
  }
}

// 课程内容块类型
export type CourseContentBlock =
  | { type: 'text'; content: string; className?: string }
  | { type: 'heading'; level: 1 | 2 | 3; text: string; timeRange?: string; badge?: string }
  | { type: 'link'; title: string; url: string; description?: string; icon?: string; badge?: string }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'video'; src: string; title?: string }
  | { type: 'textarea'; id: string; label: string; placeholder?: string; rows?: number }
  | { type: 'checkbox'; id: string; label: string; options: string[] }
  | { type: 'radio'; id: string; label: string; options: string[] }
  | { type: 'upload'; id: string; label: string; accept?: string }
  | { type: 'component'; componentId: string; props?: Record<string, any> }
  | { type: 'divider' }
  | { type: 'spacer'; height?: number };

// 课时配置
export interface LessonConfig {
  id: string;
  title: string;
  timeRange: string; // "0-45'"
  description?: string;
  badge?: string; // "视觉冲击"
  gradientColors?: [string, string]; // ["from-yellow-500", "to-orange-500"]
  sections: {
    timeRange?: string; // "0-8'"
    title: string;
    badge?: string;
    blocks: CourseContentBlock[];
  }[];
  requiredFields: string[]; // 必填字段 ID
}

// 周课程配置
export interface WeekConfig {
  id: string;
  weekNumber: number;
  title: string;
  description: string;
  duration: string; // "4 课时 / 180分钟"
  difficulty: string; // "初级"
  theme: {
    primary: string; // "blue"
    gradient: [string, string];
  };
  lessons: LessonConfig[];
  customComponents?: Record<string, React.ComponentType<any>>;
}

// 完整课程配置（一个项目 = 一门课程）
export interface CourseConfig {
  id: string; // 课程 ID（对应 projectId）
  title: string; // 课程名称
  category: string; // 课程分类
  description: string; // 课程描述
  image: string; // 课程封面图
  difficulty: '初级' | '中级' | '高级' | '挑战';
  totalWeeks: number; // 总周数（通常为 4）
  totalLessons: number; // 总课时数（通常为 16）
  estimatedHours: number; // 预计学时

  // 作者信息
  author: string; // 课程作者（保留用于向后兼容）
  authorId: string; // 作者用户ID
  authorName: string; // 作者姓名
  schoolScope?: string; // 发布者所属学校/机构作用域

  // 可见性和统计
  visibility: CourseVisibility; // 可见性
  enrolledCount: number; // 选课人数
  viewCount: number; // 浏览次数

  // 时间戳
  createdAt: number; // 创建时间戳
  updatedAt: number; // 更新时间戳
  publishedAt?: number; // 发布时间

  // 发布来源信息
  sourceTopicId?: string; // 对应教研课题 ID
  sourceCourseType?: 'pbl' | 'standard' | 'activity' | 'club'; // 对应教研课程类型
  sourceViewPath?: '/preview'; // 回到教研中心时默认打开的页面

  status: 'draft' | 'published' | 'archived'; // 课程状态
  weeks: WeekConfig[]; // 4 周课程内容
}

// 课程列表项（用于课程库展示）
export interface CourseListItem {
  id: string;
  title: string;
  category: string;
  image: string;
  difficulty: string;
  totalWeeks: number;
  totalLessons: number;
  estimatedHours: number;
  author: string;
  status: 'draft' | 'published' | 'archived';
  enrolledCount?: number; // 选课人数
}
