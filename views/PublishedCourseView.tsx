import React from 'react';
import { CourseDraftProvider, CourseType, useCourseDraft } from './course-creator/CourseDraftContext';
import { CourseConfig } from '../types/course';
import { LearningProgressStore, SubmissionsStore, User } from '../types';
import PreviewPage from './course-creator/preview/page';
import '../future-campus-designer/index.css';
import { COURSE_CREATOR_THEME } from './course-creator/courseCreatorTheme';

type PublishedCourseLaunchState = {
  initialPath?: string;
  initialTopicId?: string;
  initialCourseType?: CourseType;
  initialCourse?: CourseConfig;
};

const CONFETTI_COLORS = ['#EF476F', '#FFD166', '#06D6A0', '#118AB2', '#073B4C'];
const COURSE_COMPLETION_STORAGE_KEY = 'futureide_published_course_completion_v1';

function ConfettiBurst() {
  const pieces = Array.from({ length: 18 }, (_, i) => i);
  return (
    <div className="confetti-burst" aria-hidden>
      {pieces.map((i) => {
        const x = -90 + (i % 9) * 22;
        const dx = -140 + ((i * 37) % 280);
        const delay = (i % 6) * 20;
        const rot = (i * 43) % 360;
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        return (
          <span
            key={i}
            className="confetti-piece"
            style={{
              backgroundColor: color,
              // @ts-expect-error CSS vars for animation
              ['--x']: `${x}px`,
              // @ts-expect-error CSS vars for animation
              ['--dx']: `${dx}px`,
              // @ts-expect-error CSS vars for animation
              ['--delay']: `${delay}ms`,
              // @ts-expect-error CSS vars for animation
              ['--rot']: `${rot}deg`,
            }}
          />
        );
      })}
    </div>
  );
}

export const PublishedCourseView: React.FC<{
  onBack: () => void;
  user: User;
  progressStore: LearningProgressStore;
  setProgressStore: React.Dispatch<React.SetStateAction<LearningProgressStore>>;
  submissionsStore: SubmissionsStore;
  setSubmissionsStore: React.Dispatch<React.SetStateAction<SubmissionsStore>>;
  launchState?: PublishedCourseLaunchState | null;
  onLaunchHandled?: () => void;
}> = ({
  onBack,
  user,
  progressStore,
  setProgressStore,
  submissionsStore,
  setSubmissionsStore,
  launchState,
  onLaunchHandled,
}) => {
  return (
    <CourseDraftProvider
      preset="main-platform"
      bridgePatch={{
        source: 'main-platform',
        userName: user.name,
        projectId: '',
        projectTitle: '',
        returnTo: '/library',
      }}
    >
      <PublishedCourseContent
        onBack={onBack}
        user={user}
        progressStore={progressStore}
        setProgressStore={setProgressStore}
        submissionsStore={submissionsStore}
        setSubmissionsStore={setSubmissionsStore}
        launchState={launchState}
        onLaunchHandled={onLaunchHandled}
      />
    </CourseDraftProvider>
  );
};

const PublishedCourseContent: React.FC<{
  onBack: () => void;
  user: User;
  progressStore: LearningProgressStore;
  setProgressStore: React.Dispatch<React.SetStateAction<LearningProgressStore>>;
  submissionsStore: SubmissionsStore;
  setSubmissionsStore: React.Dispatch<React.SetStateAction<SubmissionsStore>>;
  launchState?: PublishedCourseLaunchState | null;
  onLaunchHandled?: () => void;
}> = ({
  onBack,
  user,
  progressStore,
  setProgressStore,
  submissionsStore,
  setSubmissionsStore,
  launchState,
  onLaunchHandled,
}) => {
  const { openTopic, restorePublishedCourse } = useCourseDraft();
  const [isReady, setIsReady] = React.useState(false);
  const [appliedLaunchKey, setAppliedLaunchKey] = React.useState<string | null>(null);
  const [showCompletionBurst, setShowCompletionBurst] = React.useState(false);
  const [completionBurstKey, setCompletionBurstKey] = React.useState(0);
  const courseId = launchState?.initialCourse?.id ?? '';
  const completionKey = React.useMemo(
    () => `${COURSE_COMPLETION_STORAGE_KEY}:${user.studentId || user.id}:${courseId || 'unknown'}`,
    [courseId, user.id, user.studentId],
  );
  const [courseCompleted, setCourseCompleted] = React.useState(false);

  React.useEffect(() => {
    if (!courseId) return;
    try {
      const saved = window.localStorage.getItem(completionKey);
      setCourseCompleted(saved === '1');
    } catch {
      setCourseCompleted(false);
    }
  }, [completionKey, courseId]);

  React.useEffect(() => {
    if (!showCompletionBurst) return;
    const timer = window.setTimeout(() => {
      setShowCompletionBurst(false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [showCompletionBurst]);

  React.useEffect(() => {
    if (!launchState) return;

    const nextLaunchKey = JSON.stringify({
      path: launchState.initialPath ?? '/preview',
      topicId: launchState.initialTopicId ?? '',
      courseType: launchState.initialCourseType ?? '',
      courseId: launchState.initialCourse?.id ?? '',
    });
    if (appliedLaunchKey === nextLaunchKey) {
      setIsReady(true);
      return;
    }

    if (launchState.initialCourse) {
      restorePublishedCourse(launchState.initialCourse, {
        preferredCourseType: launchState.initialCourseType,
        preferredTopicId: launchState.initialTopicId,
      });
      setAppliedLaunchKey(nextLaunchKey);
      setIsReady(true);
      onLaunchHandled?.();
      return;
    }

    if (launchState.initialTopicId && launchState.initialCourseType) {
      openTopic(launchState.initialCourseType, launchState.initialTopicId);
      setAppliedLaunchKey(nextLaunchKey);
      setIsReady(true);
      onLaunchHandled?.();
    }
  }, [appliedLaunchKey, launchState, onLaunchHandled, openTopic, restorePublishedCourse]);

  if (!isReady) {
    return (
      <div className={`${COURSE_CREATOR_THEME.pageClass} items-center justify-center px-4`}>
        <div className="w-full max-w-sm rounded-[2rem] border-4 border-steam-dark bg-white p-8 text-center shadow-cartoon">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-steam-blue border-t-transparent" />
          <p className="mt-4 font-bold text-steam-dark">正在打开课程学习页...</p>
        </div>
      </div>
    );
  }

  const handleCompleteCourse = () => {
    if (!courseId) return;
    try {
      window.localStorage.setItem(completionKey, '1');
    } catch {
      // ignore local persistence errors
    }
    setCourseCompleted(true);
    setShowCompletionBurst(false);
    window.setTimeout(() => {
      setCompletionBurstKey((prev) => prev + 1);
      setShowCompletionBurst(true);
    }, 10);
  };

  return (
    <div className="relative">
      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 pb-2 pt-6 md:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition-colors hover:border-primary/30 hover:text-primary"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          返回我的课程
        </button>
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold shadow-sm ring-1 ${
          courseCompleted
            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
            : 'bg-white text-slate-600 ring-slate-200/80'
        }`}>
          <span className="material-symbols-outlined text-[15px]">
            {courseCompleted ? 'verified' : 'school'}
          </span>
          {courseCompleted ? '本账号已完成本课程' : '学习记录会按账号独立保存'}
        </span>
      </div>

      <PreviewPage
        displayMode="published"
        user={user}
        progressStore={progressStore}
        setProgressStore={setProgressStore}
        submissionsStore={submissionsStore}
        setSubmissionsStore={setSubmissionsStore}
      />

      <div className="mx-auto w-full max-w-[1320px] px-4 pb-10 md:px-8">
        <div className="relative mt-2 flex flex-col items-center justify-center gap-3 rounded-[1.75rem] border border-slate-200 bg-white px-6 py-8 text-center shadow-sm">
          {showCompletionBurst ? <ConfettiBurst key={completionBurstKey} /> : null}
          <div className="text-sm font-semibold text-slate-700">学完本页内容后，可在这里确认全部完成</div>
          <button
            type="button"
            onClick={handleCompleteCourse}
            className={`inline-flex h-12 w-full max-w-[220px] items-center justify-center rounded-2xl px-7 text-sm font-black transition-all ${
              courseCompleted
                ? 'bg-slate-300 text-slate-700'
                : 'bg-gradient-to-r from-[#15bfb7] via-primary-teal to-accent-green text-white shadow-lg shadow-primary/25 hover:scale-[1.01]'
            }`}
          >
            {courseCompleted ? '已全部完成' : '全部完成'}
          </button>
        </div>
      </div>
    </div>
  );
};
