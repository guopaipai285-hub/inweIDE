export type ViewState = 'landing' | 'dashboard' | 'library' | 'ide' | 'project_detail' | 'solo_theory' | 'campus_course' | 'course_editor' | 'course_creator' | 'published_course' | 'category_management' | 'system_config';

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
    schoolName?: string;
    bio: string;
    specialties: string[];
    management?: {
      classes?: TeacherManagedClass[];
      accountRequests?: TeacherAccountRequest[];
      updatedAt?: number;
    };
  };

  // 学生特有字段
  studentProfile?: {
    grade: string;
    major: string;
    class: string;
    schoolName?: string;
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
  visitDays?: string[];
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

export interface TeacherManagedClass {
  id: string;
  name: string;
  grade: string;
  focus: string;
  capacity: number;
  accountPrefix: string;
  schedule: string;
  createdAt?: number;
  schoolName?: string;
  studentAccounts?: TeacherManagedStudentAccount[];
}

export interface TeacherManagedStudentAccount {
  id: string;
  name: string;
  studentId: string;
  serialNumber: number;
  status: 'pending' | 'activated';
  createdAt: number;
  activatedAt?: number;
}

export interface TeacherAccountRequest {
  id: string;
  classId: string;
  className: string;
  quantity: number;
  accountPrefix: string;
  defaultPassword: string;
  status: '草稿' | '已提交' | '已开通';
  requestedAt: number;
}

export interface TeacherDashboardStudent {
  id: string;
  name: string;
  studentId: string;
  className: string;
  grade: string;
  projectTitle: string;
  lessonProgress: number;
  ideProgress: number;
  overallProgress: number;
  ideStageLabel: string;
  soloLevel: number;
  lastActiveLabel: string;
  isActiveToday: boolean;
  status: '稳定推进' | '需关注' | '重点跟进';
}

export interface TeacherDashboardClass extends TeacherManagedClass {
  studentCount: number;
  avgLessonProgress: number;
  avgIdeProgress: number;
  avgOverallProgress: number;
  activeStudents: number;
  alerts: number;
  pendingAccounts: number;
  activatedCount?: number;
}

export interface TeacherDashboardSummary {
  classCount: number;
  studentCount: number;
  activeToday: number;
  avgProgress: number;
  pendingAccounts: number;
  focusStudents: number;
}

export interface TeacherDashboardData {
  classes: TeacherDashboardClass[];
  students: TeacherDashboardStudent[];
  accountRequests: TeacherAccountRequest[];
  summary: TeacherDashboardSummary;
  generatedAt: string;
}

export interface StudentEvaluationDimension {
  id: string;
  label: string;
  level: number;
  score: number;
  detail: string;
}

export interface StudentDashboardEvaluation {
  score: number;
  grade: string;
  status: string;
  summary: string;
  nextFocus: string;
  totalLessonsCompleted: number;
  totalSubmissions: number;
  totalLearningActions: number;
  engagedProjectCount: number;
  completedProjectCount: number;
  dimensions: StudentEvaluationDimension[];
}
