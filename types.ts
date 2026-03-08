export type ViewState = 'landing' | 'dashboard' | 'library' | 'ide' | 'project_detail' | 'solo_theory' | 'campus_course';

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
  name: string;
  studentId: string;
  gender: '男' | '女' | '其他';
  age: number;
  level: number;
  role: string;
  avatar: string;
  points: number;
  projectsCompleted: number;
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
