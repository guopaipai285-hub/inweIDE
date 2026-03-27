export interface Activity {
  type: 'discussion' | 'task' | 'tool' | 'culture' | 'lecture' | 'simulation';
  title: string;
  content: string;
}

export interface LessonQuiz {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface LessonGame {
  prompt: string;
  options: string[];
  correct: number[];
  explanation: string;
}

export interface LessonSubmission {
  label: string;
  placeholder: string;
}

export interface LessonResource {
  title: string;
  url: string;
  note?: string;
}

export interface LessonCarouselSlide {
  title: string;
  subtitle?: string;
  tags?: string[];
  theme?: 'red' | 'yellow' | 'green' | 'blue';
  image?: string;
  imageAlt?: string;
}

export interface LessonCarousel {
  label?: string;
  slides: LessonCarouselSlide[];
}

export interface LessonWorkflowOption {
  id: string;
  title: string;
  subtitle?: string;
  toolchain?: string[];
  steps: string[];
  tips?: string[];
}

export interface LessonWorkflow {
  storageKey: string; // localStorage key; should be stable
  prompt: string;
  options: LessonWorkflowOption[];
}

export interface LessonChecklistItem {
  id: string;
  text: string;
}

export interface LessonChecklist {
  storageKey: string; // localStorage key; should be stable
  title: string;
  note?: string;
  items: LessonChecklistItem[];
}

export interface LessonRoundingTrainer {
  storageKey: string; // localStorage key; should be stable
  title: string;
  unit?: 'mm' | 'cm' | 'm';
  bases: number[]; // e.g. [100, 300]
  placeholder?: string;
  note?: string;
}

export interface LessonAction {
  label: string;
  href: string;
  variant?: 'primary' | 'secondary' | 'ide';
}

export interface LessonPromptBuilderGroup {
  id: string;
  label: string;
  multiple?: boolean;
  options: string[];
}

export interface LessonPromptBuilder {
  storageKey: string; // localStorage key; should be stable
  title: string;
  note?: string;
  ideUrl?: string;
  groups: LessonPromptBuilderGroup[];
}

export interface LessonImageAnnotator {
  storageKey: string; // localStorage key; should be stable
  title: string;
  note?: string;
}

export interface LessonExhibitBoardImageSlot {
  id: string;
  label: string;
  hint?: string;
}

export interface LessonExhibitBoard {
  storageKey: string; // localStorage key; should be stable
  title: string;
  note?: string;
  imageSlots?: LessonExhibitBoardImageSlot[];
}

export interface LessonSegment {
  id: string;
  title: string;
  duration: string;
  description: string;
  carousel?: LessonCarousel;
  workflow?: LessonWorkflow;
  checklist?: LessonChecklist;
  roundingTrainer?: LessonRoundingTrainer;
  actions?: LessonAction[];
  promptBuilder?: LessonPromptBuilder;
  imageAnnotator?: LessonImageAnnotator;
  exhibitBoard?: LessonExhibitBoard;
  resources?: LessonResource[];
  qa?: LessonQuiz;
  game?: LessonGame;
  submission?: LessonSubmission;
}

export interface Lesson {
  id: number;
  title: string;
  duration: string;
  description: string;
  activities?: Activity[]; // Detailed teaching steps
  segments?: LessonSegment[]; // 10-15 minute interactive modules
}

export interface Module {
  id: string;
  phase: string;
  title: string;
  icon: string;
  color: string; // Tailwind class, e.g., 'bg-steam-red'
  lessons: Lesson[];
  tools: string[];
  duration: string;
  objectives?: string[]; // Core learning goals
  deliverables?: string[]; // Physical or digital outputs
}

export interface Resource {
  name: string;
  url: string;
  category: 'AI' | '3D' | 'Measurement' | 'Reference';
  description: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  color: string;
  image?: string;
  unlocked: boolean;
  description: string;
}
