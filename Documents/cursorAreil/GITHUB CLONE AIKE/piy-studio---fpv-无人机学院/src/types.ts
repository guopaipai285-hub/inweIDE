export interface Module {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  articleUrl?: string;
  articleTitle?: string;
  level: string;
  progress: number;
  image: string;
  status: 'completed' | 'in-progress' | 'locked';
  icon: string;
  content: ModuleContent;
}

export interface ModuleContent {
  heroImage: string;
  heroAlt: string;
  videoUrl?: string;
  videoTitle?: string;
  videos?: ModuleVideo[];
  summary?: string[];
  questions?: string[];
  sections: Section[];
}

export interface ModuleVideo {
  title: string;
  url: string;
  group?: string;
}

export interface Section {
  type: 'bento' | 'waterfall' | 'checklist' | 'code' | 'info' | 'diagram';
  title?: string;
  subtitle?: string;
  content: any;
}
