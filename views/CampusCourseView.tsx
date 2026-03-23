import React from 'react';
import { LearningProgressStore, LessonNumber, SubmissionsStore, ViewState, WeekNumber } from '../types';
import { PROJECT_IDS } from '../constants';
import { CourseModuleRoot, CourseHostBridge } from '../future-campus-designer/course-module';
import '../future-campus-designer/index.css';

interface CampusCourseViewProps {
  onBack: () => void;
  setView: (view: ViewState) => void;
  onExportLocalData: () => void;
  setProgressStore: React.Dispatch<React.SetStateAction<LearningProgressStore>>;
  setSubmissionsStore: React.Dispatch<React.SetStateAction<SubmissionsStore>>;
}

const CAMPUS_PROJECT_ID = PROJECT_IDS.CAMPUS_DESIGNER;

const parseLessonCompleteKey = (key: string) => {
  const match = key.match(/^fc-lesson-complete-[^-]+-(\d+)$/);
  if (!match) return null;
  const lessonId = Number(match[1]);
  if (!Number.isFinite(lessonId) || lessonId < 1) return null;
  const week = Math.ceil(lessonId / 4) as WeekNumber;
  const lesson = (((lessonId - 1) % 4) + 1) as LessonNumber;
  return { week, lesson };
};

const parseSubmissionPayload = (key: string, value: string, reason?: string) => {
  if (reason === 'segment-submission') {
    try {
      const parsed = JSON.parse(value);
      return typeof parsed?.text === 'string' ? parsed.text.trim() : '';
    } catch {
      return '';
    }
  }

  if (reason === 'segment-quiz') {
    try {
      const parsed = JSON.parse(value);
      return parsed?.submitted ? `已完成互动答题：${key}` : '';
    } catch {
      return '';
    }
  }

  if (reason === 'segment-game') {
    try {
      const parsed = JSON.parse(value);
      return parsed?.checked ? `已完成交互练习：${key}` : '';
    } catch {
      return '';
    }
  }

  return value.trim();
};

export const CampusCourseView: React.FC<CampusCourseViewProps> = ({
  onBack,
  setView,
  onExportLocalData,
  setProgressStore,
  setSubmissionsStore,
}) => {
  const hostBridge: CourseHostBridge = {
    getPersistedState: (key) => {
      if (typeof window === 'undefined') return null;
      return window.localStorage.getItem(key);
    },
    setPersistedState: ({ key, value, reason }) => {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, value);
      }

      const completion = parseLessonCompleteKey(key);
      if (completion) {
        const { week, lesson } = completion;
        const shouldComplete = value === '1';
        setProgressStore((prev) => {
          const project = prev.projects[CAMPUS_PROJECT_ID] ?? { weeks: {} };
          const weeks = project.weeks ?? {};
          const currentLessons = (weeks[String(week)]?.lessonsCompleted ?? []) as LessonNumber[];
          const nextLessons = shouldComplete
            ? Array.from(new Set([...currentLessons, lesson])).sort((a, b) => a - b)
            : currentLessons.filter((item) => item !== lesson);

          return {
            ...prev,
            projects: {
              ...prev.projects,
              [CAMPUS_PROJECT_ID]: {
                ...project,
                weeks: {
                  ...weeks,
                  [String(week)]: {
                    lessonsCompleted: nextLessons,
                  },
                },
              },
            },
          };
        });
        return;
      }

      const normalized = parseSubmissionPayload(key, value, reason);
      setSubmissionsStore((prev) => {
        const existing = prev.projects[CAMPUS_PROJECT_ID] ?? {};
        const nextProjectSubmissions = { ...existing };

        if (normalized) {
          nextProjectSubmissions[key] = normalized;
        } else {
          delete nextProjectSubmissions[key];
        }

        return {
          ...prev,
          projects: {
            ...prev.projects,
            [CAMPUS_PROJECT_ID]: nextProjectSubmissions,
          },
        };
      });
    },
    removePersistedState: (key) => {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }

      const completion = parseLessonCompleteKey(key);
      if (completion) {
        const { week, lesson } = completion;
        setProgressStore((prev) => {
          const project = prev.projects[CAMPUS_PROJECT_ID] ?? { weeks: {} };
          const weeks = project.weeks ?? {};
          const currentLessons = (weeks[String(week)]?.lessonsCompleted ?? []) as LessonNumber[];
          return {
            ...prev,
            projects: {
              ...prev.projects,
              [CAMPUS_PROJECT_ID]: {
                ...project,
                weeks: {
                  ...weeks,
                  [String(week)]: {
                    lessonsCompleted: currentLessons.filter((item) => item !== lesson),
                  },
                },
              },
            },
          };
        });
        return;
      }

      setSubmissionsStore((prev) => {
        const existing = prev.projects[CAMPUS_PROJECT_ID] ?? {};
        if (!(key in existing)) return prev;
        const nextProjectSubmissions = { ...existing };
        delete nextProjectSubmissions[key];
        return {
          ...prev,
          projects: {
            ...prev.projects,
            [CAMPUS_PROJECT_ID]: nextProjectSubmissions,
          },
        };
      });
    },
    onOpenLink: ({ href, kind }) => {
      const isIdeLink =
        kind === 'ide' ||
        href.includes('127.0.0.1:3000') ||
        href.includes('127.0.0.1:5173') ||
        href.includes('localhost:3000') ||
        href.includes('localhost:5173');

      if (isIdeLink) {
        setView('ide');
        return;
      }

      if (typeof window !== 'undefined') {
        window.open(href, '_blank', 'noopener,noreferrer');
      }
    },
    onExportLocalData,
  };

  return (
    <div className="future-campus-designer-module flex h-full w-full flex-col bg-[#fef9f3]">
      <header className="shrink-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <span className="material-symbols-outlined">arrow_back</span>
              <span className="font-medium">返回项目库</span>
            </button>
            <div className="h-6 w-px bg-gray-300"></div>
            <h1 className="text-xl font-black text-gray-900">未来校园设计师</h1>
          </div>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <CourseModuleRoot hostBridge={hostBridge} />
      </main>
    </div>
  );
};
