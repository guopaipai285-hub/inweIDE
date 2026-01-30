export type ViewState = 'landing' | 'dashboard' | 'library' | 'ide';

export interface Project {
  id: string;
  title: string;
  category: string;
  image: string;
  progress: number;
  timeEstimate: string;
  status: '进行中' | '已完成' | '未解锁' | '审核中';
  difficulty: '初级' | '中级' | '挑战';
}

export interface User {
  name: string;
  level: number;
  role: string;
  avatar: string;
  points: number;
  projectsCompleted: number;
}
