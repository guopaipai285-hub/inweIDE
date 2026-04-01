import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Sidebar } from './components/Sidebar';
import { Preloader } from './components/Preloader';
import { ViewLoader } from './components/ViewLoader';

// 动态导入所有视图
const WastelandLandingView = lazy(() => import('./views/WastelandLandingView').then(m => ({ default: m.WastelandLandingView })));
const LibraryView = lazy(() => import('./views/LibraryView').then(m => ({ default: m.LibraryView })));
const IDEView = lazy(() => import('./views/IDEView').then(m => ({ default: m.IDEView })));
const DashboardView = lazy(() => import('./views/DashboardView').then(m => ({ default: m.DashboardView })));
const ProjectDetailView = lazy(() => import('./views/ProjectDetailView').then(m => ({ default: m.ProjectDetailView })));
const SOLOTheoryView = lazy(() => import('./views/SOLOTheoryView').then(m => ({ default: m.SOLOTheoryView })));
const CampusCourseView = lazy(() => import('./views/CampusCourseView').then(m => ({ default: m.CampusCourseView })));
const CourseEditorView = lazy(() => import('./views/CourseEditorView').then(m => ({ default: m.CourseEditorView })));
const CategoryManagementView = lazy(() => import('./views/CategoryManagementView').then(m => ({ default: m.CategoryManagementView })));
const CourseCreatorView = lazy(() => import('./views/CourseCreatorView').then(m => ({ default: m.CourseCreatorView })));
const PublishedCourseView = lazy(() => import('./views/PublishedCourseView').then(m => ({ default: m.PublishedCourseView })));
const SystemConfigView = lazy(() => import('./views/SystemConfigView'));

import { IDEProgressStore, LearningProgressStore, SubmissionsStore, User, ViewState, WeekNumber } from './types';
import { PROJECTS, DEFAULT_PROJECT_ID, PROJECT_IDS, isProjectContentEnabled } from './constants';
import { readJson, useLocalStorageState } from './storage';
import { fetchIdeProgress, fetchProjectProgress, fetchProjectSubmissions } from './api';
import { RegistrationModal } from './components/RegistrationModal';
import { LogoutConfirmModal } from './components/LogoutConfirmModal';
import { DEFAULT_CATEGORIES } from './utils/categoryMigration';
import { shouldApplyRemoteIdeTelemetry } from './utils/ideTelemetry';
import { migrateUserData, migrateCourseData, getUserStorageKey } from './utils/migration';
import { initLearningEventService, destroyLearningEventService, trackEvent } from './services/learningEventService';
import { flushAllDirty as flushAiConversations } from './services/aiConversationService';
import { normalizeUserAvatar } from './utils/avatars';
import { getCurrentUser as fetchCurrentUser, logout } from './apiClient';
import { normalizeAuthUser, saveRegisteredUser } from './utils/authUsers';
import { CourseConfig } from './types/course';
import type { CourseType } from './views/course-creator/CourseDraftContext';
import { getAuthSessionMode, setAuthSessionMode } from './utils/authSession';

type CourseCreatorLaunchState = {
  initialPath?: string;
  initialTopicId?: string;
  initialCourseType?: CourseType;
  initialCourse?: CourseConfig;
  previewMode?: 'author' | 'published';
};

type CourseEditorMode = 'study' | 'edit';

const LESSONS_PER_WEEK: Record<WeekNumber, number> = { 1: 4, 2: 4, 3: 4, 4: 4 };

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [view, setViewRaw] = useState<ViewState>('landing');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [courseEditorMode, setCourseEditorMode] = useState<CourseEditorMode>('study');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [courseCreatorLaunch, setCourseCreatorLaunch] = useState<CourseCreatorLaunchState | null>(null);
  const [courseCreatorHasUnsavedChanges, setCourseCreatorHasUnsavedChanges] = useState(false);

  // 包装 setView：切换视图时推送浏览器历史记录
  const setView = (newView: ViewState) => {
    if (view === 'course_creator' && newView === 'course_creator') {
      window.dispatchEvent(new CustomEvent('futureide:course-creator-home-request'));
      return;
    }

    if (view === 'course_creator' && newView !== 'course_creator' && courseCreatorHasUnsavedChanges) {
      const confirmed = window.confirm('是否保存当前教研内容并返回？点击“确定”保存并离开，点击“取消”继续编辑。');
      if (!confirmed) return;
      window.dispatchEvent(new CustomEvent('futureide:course-creator-save-draft'));
    }

    setViewRaw(newView);
    window.history.pushState({ view: newView }, '', `#${newView}`);
  };

  // 监听浏览器后退/前进按钮
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (e.state?.view) {
        setViewRaw(e.state.view);
      } else {
        setViewRaw('landing');
      }
    };
    // 初始化当前状态
    window.history.replaceState({ view: 'landing' }, '', `#landing`);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleDirtyChanged = (event: Event) => {
      const detail = (event as CustomEvent<{ dirty?: boolean }>).detail;
      setCourseCreatorHasUnsavedChanges(Boolean(detail?.dirty));
    };

    window.addEventListener('futureide:course-creator-dirty-changed', handleDirtyChanged as EventListener);
    return () => window.removeEventListener('futureide:course-creator-dirty-changed', handleDirtyChanged as EventListener);
  }, []);

  // 使用动态存储键，优先使用 v2
  const storageKey = getUserStorageKey();
  const [user, setUser] = useLocalStorageState<User | null>(storageKey, null);

  const [progressStore, setProgressStore] = useLocalStorageState<LearningProgressStore>('futureide_progress_v1', { projects: {} });
  const [submissionsStore, setSubmissionsStore] = useLocalStorageState<SubmissionsStore>('futureide_submissions_v1', { projects: {} });
  const [ideStore, setIdeStore] = useLocalStorageState<IDEProgressStore>('futureide_ide_progress_v1', { projects: {} });

  // 数据迁移逻辑
  useEffect(() => {
    const migratedUser = migrateUserData();
    if (migratedUser && !user) {
      setUser(migratedUser);
      // 迁移课程数据
      migrateCourseData(migratedUser.id);
    }
  }, []);

  // 学习事件追踪：用户登录后初始化
  useEffect(() => {
    if (!user) return;
    saveRegisteredUser(user);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    if (getAuthSessionMode() !== 'cloud') return;

    let cancelled = false;

    fetchCurrentUser()
      .then((remoteUser) => {
        if (cancelled) return;
        const mergedUser = saveRegisteredUser(normalizeAuthUser(remoteUser, user));
        setUser((prev) => prev ? { ...prev, ...mergedUser } : mergedUser);
      })
      .catch((error) => {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : '';
        if (/401|unauthorized|未授权|jwt|token/i.test(message)) {
          setAuthSessionMode(null);
          logout();
          setUser(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [setUser, user?.id]);

  useEffect(() => {
    if (!user) return;

    initLearningEventService();
    trackEvent('SESSION_START', { userId: user.id, role: user.role });

    const handleBeforeUnload = () => {
      trackEvent('SESSION_END', { userId: user.id });
      flushAiConversations();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      destroyLearningEventService();
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    const syncDashboardData = async () => {
      const userId = user.studentId?.trim() || user.id;
      const customRegistryKey = `futureide_${userId}_custom_project_registry_v1`;
      const customProjects = readJson<Array<{ id: string }>>(customRegistryKey, []);
      const projectIds = Array.from(
        new Set([
          ...PROJECTS.map((project) => project.id),
          ...customProjects.map((project) => project.id),
          ...Object.keys(progressStore.projects),
          ...Object.keys(submissionsStore.projects),
          ...Object.keys(ideStore.projects),
        ].filter(Boolean)),
      );

      await Promise.allSettled(projectIds.map(async (projectId) => {
        try {
          const remoteProgress = await fetchProjectProgress(userId, projectId);
          if (!cancelled && remoteProgress && Object.keys((remoteProgress as { weeks?: Record<string, unknown> }).weeks ?? {}).length > 0) {
            setProgressStore((prev) => ({
              ...prev,
              projects: {
                ...prev.projects,
                [projectId]: remoteProgress as unknown as LearningProgressStore['projects'][string],
              },
            }));
          }
        } catch (error) {
          console.error(`同步进度失败: ${projectId}`, error);
        }

        try {
          const remoteSubmissions = await fetchProjectSubmissions(userId, projectId);
          if (!cancelled && Object.keys(remoteSubmissions).length > 0) {
            setSubmissionsStore((prev) => {
              const existing = prev.projects[projectId] ?? {};
              return {
                ...prev,
                projects: {
                  ...prev.projects,
                  [projectId]: {
                    ...existing,
                    ...remoteSubmissions,
                  },
                },
              };
            });
          }
        } catch (error) {
          console.error(`同步提交记录失败: ${projectId}`, error);
        }

        try {
          const remoteIde = await fetchIdeProgress(userId, projectId);
          if (!cancelled && remoteIde) {
            setIdeStore((prev) => {
              const local = prev.projects[projectId];
              if (!shouldApplyRemoteIdeTelemetry(local, remoteIde)) {
                return prev;
              }

              return {
                ...prev,
                projects: {
                  ...prev.projects,
                  [projectId]: remoteIde,
                },
              };
            });
          }
        } catch (error) {
          console.error(`同步 IDE 进度失败: ${projectId}`, error);
        }
      }));
    };

    void syncDashboardData();

    return () => {
      cancelled = true;
    };
  }, [setIdeStore, setProgressStore, setSubmissionsStore, user]);

  useEffect(() => {
    if (!user) return;
    const userRecord = user as unknown as Record<string, unknown>;
    if (!('studentId' in userRecord) || !('gender' in userRecord) || !('age' in userRecord)) {
      const migrated: User = {
        ...(user as User),
        studentId: (user as Partial<User>).studentId ?? (user as User).id,
        gender: (user as Partial<User>).gender ?? '其他',
        age: (user as Partial<User>).age ?? 13,
      };
      setUser(migrated);
    }
  }, [user, setUser]);

  useEffect(() => {
    if (!user) return;
    const normalized = normalizeUserAvatar(user);
    if (normalized.avatar !== user.avatar) {
      setUser({
        ...normalized,
        updatedAt: Date.now(),
      });
    }
  }, [user, setUser]);

  useEffect(() => {
    const handler = () => setView('solo_theory');
    window.addEventListener('open_solo_theory', handler as EventListener);
    return () => window.removeEventListener('open_solo_theory', handler as EventListener);
  }, []);

  // 初始化分类数据
  useEffect(() => {
    const stored = localStorage.getItem('futureide_categories_v1');
    if (!stored) {
      const categoryStore = {
        categories: {} as Record<string, any>
      };
      DEFAULT_CATEGORIES.forEach(cat => {
        categoryStore.categories[cat.id] = cat;
      });
      localStorage.setItem('futureide_categories_v1', JSON.stringify(categoryStore));
    }
  }, []);

  const handleExportLocalData = () => {
    const payload = {
      user: readJson<User | null>(storageKey, null),
      submissions: readJson<SubmissionsStore>('futureide_submissions_v1', { projects: {} }),
      progress: readJson<LearningProgressStore>('futureide_progress_v1', { projects: {} }),
      ide: readJson<IDEProgressStore>('futureide_ide_progress_v1', { projects: {} }),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `futureide-export-${payload.exportedAt.replace(/[:T]/g, '-').slice(0, 19)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Prevent scrolling on body when loading
  useEffect(() => {
    if (loading) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'auto';
  }, [loading]);

  const handleSelectProject = (id: string) => {
      if (!isProjectContentEnabled(id)) {
        window.alert('该课程内容正在筹备中，卡片先保留展示，后续补充完整内容后会开放。');
        return;
      }
      setSelectedProjectId(id);
      // 如果是未来校园设计师项目，跳转到专门的课程视图
      if (id === PROJECT_IDS.CAMPUS_DESIGNER) {
        setView('campus_course');
      } else {
        setView('project_detail');
      }
  };

  const handleSelectCourse = (course: CourseConfig) => {
    setSelectedCourseId(course.id);
    setCourseEditorMode('study');
    setCourseCreatorLaunch({
      initialPath: course.sourceViewPath ?? '/preview',
      initialTopicId: course.sourceTopicId,
      initialCourseType: course.sourceCourseType,
      initialCourse: course,
      previewMode: 'published',
    });
    setView('published_course');
  };

  const handleEditCourse = (course: CourseConfig) => {
    setCourseCreatorLaunch({
      initialPath: course.sourceViewPath ?? '/preview',
      initialTopicId: course.sourceTopicId,
      initialCourseType: course.sourceCourseType,
      initialCourse: course,
      previewMode: 'author',
    });
    setView('course_creator');
  };

  const handleCreateProject = () => {
    const customProjectId = `custom-${Date.now()}`;
    setSelectedProjectId(customProjectId);
    setView('ide');
  };

  const handleUpdateUser = (nextUser: User) => {
    setUser({
      ...nextUser,
      updatedAt: Date.now(),
    });
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    logout();
    setUser(null);
    setView('landing');
    setShowLogoutModal(false);
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  const selectedProject = PROJECTS.find(p => p.id === selectedProjectId);
  const completedWeeks: WeekNumber[] = (() => {
    const done = new Set<WeekNumber>();
    Object.values(progressStore.projects).forEach((p) => {
      ([1, 2, 3, 4] as WeekNumber[]).forEach((w) => {
        const lessons = p?.weeks?.[String(w)]?.lessonsCompleted ?? [];
        if (lessons.length >= (LESSONS_PER_WEEK[w] ?? 5)) done.add(w);
      });
    });
    return Array.from(done.values()).sort((a, b) => a - b);
  })();

  if (loading) {
    return <Preloader onComplete={() => setLoading(false)} />;
  }

  if (view === 'landing') {
    return (
      <Suspense fallback={<Preloader onComplete={() => {}} />}>
        <WastelandLandingView setView={setView} user={user} onRegister={(u) => setUser(u)} />
      </Suspense>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      {/* Registration Modal - shows when no user */}
      {!user && <RegistrationModal onSubmit={(u) => setUser(u)} />}

      {/* Logout Confirmation Modal */}
      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
        userName={user?.name}
      />

      {/* Sidebar persists across views to allow animation */}
      {user && <Sidebar currentView={view} setView={setView} user={user} onLogout={handleLogout} onCreateProject={handleCreateProject} />}

      <main
        className={`flex-1 h-full relative ${
          view === 'course_creator' || view === 'published_course' || view === 'system_config' || view === 'ide'
            ? 'overflow-y-auto overflow-x-hidden'
            : 'overflow-hidden'
        }`}
      >
        <Suspense fallback={<ViewLoader />}>
          {view === 'library' && (
            <LibraryView
              onSelectProject={handleSelectProject}
              onSelectCourse={handleSelectCourse}
              onEditCourse={handleEditCourse}
              progressStore={progressStore}
            />
          )}
          {view === 'ide' && (
            <IDEView
              key={selectedProjectId ?? DEFAULT_PROJECT_ID}
              projectId={selectedProjectId ?? DEFAULT_PROJECT_ID}
              userId={user?.studentId?.trim() || user?.id || 'anonymous'}
              ideStore={ideStore}
              setIdeStore={setIdeStore}
              progressStore={progressStore}
              submissionsStore={submissionsStore}
              onProjectChange={setSelectedProjectId}
            />
          )}
          {view === 'dashboard' && user && (
            <DashboardView
              user={user}
              completedWeeks={completedWeeks}
              progressStore={progressStore}
              ideStore={ideStore}
              submissionsStore={submissionsStore}
              onUpdateUser={handleUpdateUser}
              setView={setView}
            />
          )}
          {view === 'solo_theory' && <SOLOTheoryView onBack={() => setView('dashboard')} />}
          {view === 'course_editor' && (
            <CourseEditorView
              courseId={selectedCourseId ?? undefined}
              mode={courseEditorMode}
              onBack={() => setView('library')}
              userId={user?.studentId?.trim() || user?.id || 'anonymous'}
              progressStore={progressStore}
              setProgressStore={setProgressStore}
              submissionsStore={submissionsStore}
              setSubmissionsStore={setSubmissionsStore}
            />
          )}
          {view === 'course_creator' && user && (
            <CourseCreatorView
              onBack={() => setView('library')}
              userId={user.id}
              userName={user.name}
              user={user}
              progressStore={progressStore}
              setProgressStore={setProgressStore}
              submissionsStore={submissionsStore}
              setSubmissionsStore={setSubmissionsStore}
              launchState={courseCreatorLaunch}
              onLaunchHandled={() => setCourseCreatorLaunch(null)}
            />
          )}
          {view === 'published_course' && user && (
            <PublishedCourseView
              onBack={() => setView('library')}
              user={user}
              progressStore={progressStore}
              setProgressStore={setProgressStore}
              submissionsStore={submissionsStore}
              setSubmissionsStore={setSubmissionsStore}
              launchState={courseCreatorLaunch}
              onLaunchHandled={() => setCourseCreatorLaunch(null)}
            />
          )}
          {view === 'category_management' && <CategoryManagementView />}
          {view === 'system_config' && user && (
            <SystemConfigView
              onBack={() => setView('dashboard')}
              user={user}
            />
          )}
          {view === 'campus_course' && (
            <CampusCourseView
              onBack={() => setView('library')}
              setView={setView}
              onExportLocalData={handleExportLocalData}
              setProgressStore={setProgressStore}
              setSubmissionsStore={setSubmissionsStore}
            />
          )}
          {view === 'project_detail' ? (
            selectedProject ? (
              <ProjectDetailView
                project={selectedProject}
                userId={user?.studentId?.trim() || user?.id || 'anonymous'}
                onBack={() => setView('library')}
                setView={setView}
                progressStore={progressStore}
                setProgressStore={setProgressStore}
                submissionsStore={submissionsStore}
                setSubmissionsStore={setSubmissionsStore}
                onExportLocalData={handleExportLocalData}
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center p-10 bg-background-light">
                <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 shadow-soft p-6">
                  <div className="text-2xl font-black text-text-main">未找到项目</div>
                  <div className="text-sm text-text-sub mt-2">
                    可能是项目 ID 丢失或页面刷新导致。点击下面按钮回到工程项目库重新选择。
                  </div>
                  <button
                    type="button"
                    onClick={() => setView('library')}
                    className="mt-5 w-full rounded-2xl bg-primary hover:bg-primary-dark text-white font-black py-3"
                  >
                    返回工程项目库
                  </button>
                </div>
              </div>
            )
          ) : null}
        </Suspense>
      </main>
    </div>
  );
};

export default App;
