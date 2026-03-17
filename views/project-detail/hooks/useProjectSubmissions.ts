import { useCallback, useEffect } from 'react';
import { LessonNumber, SubmissionsStore, WeekNumber } from '../../../types';
import { fetchProjectSubmissions, saveProjectSubmissions } from '../../../api';

export function useProjectSubmissions(
  userId: string,
  projectId: string,
  submissionsStore: SubmissionsStore,
  setSubmissionsStore: React.Dispatch<React.SetStateAction<SubmissionsStore>>
) {
  // 获取提交内容
  const getSubmission = useCallback((week: WeekNumber, lesson: LessonNumber, fieldId: string) => {
    const key = `${week}.${lesson}.${fieldId}`;
    return submissionsStore.projects[projectId]?.[key] ?? '';
  }, [submissionsStore, projectId]);

  // 提交文本
  const submitText = useCallback((week: WeekNumber, lesson: LessonNumber, fieldId: string, value: string) => {
    const key = `${week}.${lesson}.${fieldId}`;
    setSubmissionsStore(prev => ({
      ...prev,
      projects: {
        ...prev.projects,
        [projectId]: {
          ...prev.projects[projectId],
          [key]: value
        }
      }
    }));
  }, [projectId, setSubmissionsStore]);

  // 从服务器加载提交内容
  useEffect(() => {
    fetchProjectSubmissions(userId, projectId)
      .then(data => {
        if (data) {
          setSubmissionsStore(prev => ({
            ...prev,
            projects: { ...prev.projects, [projectId]: data }
          }));
        }
      })
      .catch(() => {
        // 离线模式，使用本地存储
      });
  }, [userId, projectId, setSubmissionsStore]);

  // 防抖保存到服务器
  useEffect(() => {
    const projectData = submissionsStore.projects[projectId];
    if (!projectData) return;

    const timer = setTimeout(() => {
      saveProjectSubmissions(userId, projectId, projectData).catch(() => {
        // 保存失败，保持本地状态
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, [submissionsStore.projects, projectId, userId]);

  return {
    getSubmission,
    submitText
  };
}
