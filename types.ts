export type ViewState = 'landing' | 'dashboard' | 'library' | 'ide' | 'project_detail' | 'solo_theory' | 'campus_course' | 'course_editor' | 'course_creator' | 'category_management' | 'system_config';

// 用户角色枚举
export enum UserRole {
  STUDENT = 'student',
  TEACHER = 'teacher',
  ADMIN = 'admin'
}

// 用户权限
export interface UserPermissions {
  canCreateCourse: boolean;
  canEditOwnCourse: boolean;
  canViewPublicCourse: boolean;
  canManageCategories: boolean;
  canSubmitWork: boolean;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  image: string;
  progress: number;
  timeEstimate: string;
  status: '进行中' | '已完成' | '未解锁' | '审核中';
  difficulty: '初级' | '中级' | '高级' | '挑战';
  totalStages?: number;
}

export interface User {
  // 基础信息
  id: string;
  name: string;
  studentId: string;
  email?: string;
  gender: '男' | '女' | '其他';
  age: number;
  avatar: string;

  // 角色和权限
  role: UserRole;
  permissions: UserPermissions;

  // 管理员密码哈希（仅管理员）
  passwordHash?: string;

  // 教师特有字段
  teacherProfile?: {
    title: string;
    department: string;
    bio: string;
    specialties: string[];
  };

  // 学生特有字段
  studentProfile?: {
    grade: string;
    major: string;
    class: string;
  };

  // 统计字段
  level: number;
  points: number;
  projectsCompleted: number;
  coursesCreated?: number;
  coursesEnrolled?: number;

  // 元数据
  createdAt: number;
  updatedAt: number;
  lastLoginAt?: number;
}

export type WeekNumber = 1 | 2 | 3 | 4;
export type LessonNumber = 1 | 2 | 3 | 4 | 5;

export interface WeekProgress {
  lessonsCompleted: LessonNumber[];
}

export interface ProjectLearningProgress {
  weeks: Record<string, WeekProgress>; // keys: "1".."4"
}

export interface LearningProgressStore {
  projects: Record<string, ProjectLearningProgress>;
}

// Student work submissions stored locally (localStorage).
// Key format is decided by the view layer; values are plain text.
export interface SubmissionsStore {
  projects: Record<string, Record<string, string>>;
}

export type IDEStage = 'brainstorm' | 'modeling' | 'engineering' | 'simulation';

export type IDEChatMessage = {
  role: 'ai' | 'user';
  text: string;
};

export interface IDEProjectTelemetry {
  currentStage: IDEStage;
  designGenerated: boolean;
  isRunning: boolean;
  brainstormChats: IDEChatMessage[];
  modelingMessages: IDEChatMessage[];
  engineeringMessages: IDEChatMessage[];
  updatedAt: number;
}

export interface IDEProgressStore {
  projects: Record<string, IDEProjectTelemetry>;
}
