export const LEARNING_PROGRESS_STORAGE_KEY = 'visual_thinking_learning_progress_v1';
export const DEFAULT_LESSON_ID = '5';

export interface LearningProgress {
  lessonId: string;
  activityIndex: number;
  updatedAt: number;
}

export function readLearningProgress(): LearningProgress {
  if (typeof window === 'undefined') {
    return createDefaultLearningProgress();
  }

  try {
    const raw = window.localStorage.getItem(LEARNING_PROGRESS_STORAGE_KEY);
    if (!raw) return createDefaultLearningProgress();

    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    const lessonId = typeof parsed.lessonId === 'string' && parsed.lessonId ? parsed.lessonId : DEFAULT_LESSON_ID;
    const activityIndex = Number.isInteger(parsed.activityIndex) ? Math.max(0, Number(parsed.activityIndex)) : 0;
    const updatedAt = typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now();

    return { lessonId, activityIndex, updatedAt };
  } catch {
    return createDefaultLearningProgress();
  }
}

export function writeLearningProgress(progress: Omit<LearningProgress, 'updatedAt'>) {
  if (typeof window === 'undefined') return;

  const nextProgress: LearningProgress = {
    ...progress,
    activityIndex: Math.max(0, progress.activityIndex),
    updatedAt: Date.now(),
  };

  window.localStorage.setItem(LEARNING_PROGRESS_STORAGE_KEY, JSON.stringify(nextProgress));
}

function createDefaultLearningProgress(): LearningProgress {
  return {
    lessonId: DEFAULT_LESSON_ID,
    activityIndex: 0,
    updatedAt: 0,
  };
}
