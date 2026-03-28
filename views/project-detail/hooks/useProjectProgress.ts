import { useCallback, useEffect, useState } from 'react';
import { LearningProgressStore, LessonNumber, ProjectLearningProgress, WeekNumber } from '../../../types';
import { fetchProjectProgress, saveProjectProgress } from '../../../api';
import { SyncStatus } from '../../../components/SyncStatusBadge';

export function useProjectProgress(
  userId: string,
  projectId: string,
  progressStore: LearningProgressStore,
  setProgressStore: React.Dispatch<React.SetStateAction<LearningProgressStore>>
) {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');

  // 检查课时是否完成
  const isLessonCompleted = useCallback((week: WeekNumber, lesson: LessonNumber) => {
    const weekData = progressStore.projects[projectId]?.weeks?.[String(week)];
    return weekData?.lessonsCompleted?.includes(lesson) ?? false;
  }, [progressStore, projectId]);

  // 检查课时是否解锁
  const isLessonUnlocked = useCallback((week: WeekNumber, lesson: LessonNumber) => {
    if (lesson === 1) return true;
    return isLessonCompleted(week, (lesson - 1) as LessonNumber);
  }, [isLessonCompleted]);

  // 完成课时
  const completeLesson = useCallback((week: WeekNumber, lesson: LessonNumber) => {
    setProgressStore(prev => {
      const weekKey = String(week);
      const projectData = prev.projects[projectId] ?? { weeks: {} };
      const weekData = projectData.weeks[weekKey] ?? { lessonsCompleted: [] };

      if (weekData.lessonsCompleted.includes(lesson)) return prev;

      return {
        ...prev,
        projects: {
          ...prev.projects,
          [projectId]: {
            ...projectData,
            weeks: {
              ...projectData.weeks,
              [weekKey]: {
                lessonsCompleted: [...weekData.lessonsCompleted, lesson].sort()
              }
            }
          }
        }
      };
    });
  }, [projectId, setProgressStore]);

  // 获取周的课时完成情况
  const getWeekLessons = useCallback((week: WeekNumber): LessonNumber[] => {
    return progressStore.projects[projectId]?.weeks?.[String(week)]?.lessonsCompleted ?? [];
  }, [progressStore, projectId]);

  // 检查周是否解锁
  const isWeekUnlocked = useCallback((week: WeekNumber) => {
    if (week === 1) return true;
    const prevWeek = (week - 1) as WeekNumber;
    const lessonsPerWeek = (w: WeekNumber) => w === 1 ? 4 : w === 2 ? 4 : w === 3 ? 3 : 4;
    const lastLesson = lessonsPerWeek(prevWeek) as LessonNumber;
    return isLessonCompleted(prevWeek, lastLesson);
  }, [isLessonCompleted]);

  // 从服务器加载进度
  useEffect(() => {
    setSyncStatus('syncing');
    fetchProjectProgress(userId, projectId)
      .then(data => {
        if (data) {
          setProgressStore(prev => ({
            ...prev,
            projects: { ...prev.projects, [projectId]: data as unknown as ProjectLearningProgress }
          }));
        }
        setSyncStatus('synced');
      })
      .catch(() => setSyncStatus('offline'));
  }, [userId, projectId, setProgressStore]);

  // 防抖保存到服务器
  useEffect(() => {
    const projectData = progressStore.projects[projectId];
    if (!projectData) return;

    const timer = setTimeout(() => {
      saveProjectProgress(userId, projectId, projectData as unknown as Record<string, unknown>).catch(() => {
        setSyncStatus('offline');
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, [progressStore.projects, projectId, userId]);

  return {
    isLessonCompleted,
    isLessonUnlocked,
    completeLesson,
    getWeekLessons,
    isWeekUnlocked,
    syncStatus
  };
}
