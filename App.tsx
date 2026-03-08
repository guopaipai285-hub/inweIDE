import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Preloader } from './components/Preloader';
import { WastelandLandingView } from './views/WastelandLandingView';
import { LibraryView } from './views/LibraryView';
import { IDEView } from './views/IDEView';
import { DashboardView } from './views/DashboardView';
import { ProjectDetailView } from './views/ProjectDetailView';
import { SOLOTheoryView } from './views/SOLOTheoryView';
import { CampusCourseView } from './views/CampusCourseView';
import { IDEProgressStore, LearningProgressStore, SubmissionsStore, User, ViewState, WeekNumber } from './types';
import { PROJECTS } from './constants';
import { readJson, useLocalStorageState } from './storage';
import { fetchIdeProgress, fetchProjectProgress, fetchProjectSubmissions } from './api';
import { RegistrationModal } from './components/RegistrationModal';

const LESSONS_PER_WEEK: Record<WeekNumber, number> = { 1: 4, 2: 4, 3: 4, 4: 4 };

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewState>('landing');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [user, setUser] = useLocalStorageState<User | null>('futureide_user_v1', null);
  const [progressStore, setProgressStore] = useLocalStorageState<LearningProgressStore>('futureide_progress_v1', { projects: {} });
  const [submissionsStore, setSubmissionsStore] = useLocalStorageState<SubmissionsStore>('futureide_submissions_v1', { projects: {} });
  const [ideStore, setIdeStore] = useLocalStorageState<IDEProgressStore>('futureide_ide_progress_v1', { projects: {} });
  const isDev = import.meta.env.DEV;

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    const syncDashboardData = async () => {
      const userId = user.studentId || 'STU-0001';

      try {
        const remoteProgress = await fetchProjectProgress(userId, '2');
        if (!cancelled) {
          setProgressStore((prev) => {
            const next = {
              ...prev,
              projects: {
                ...prev.projects,
                '2': remoteProgress as LearningProgressStore['projects'][string],
              },
            };
            return next;
          });
        }
      } catch {
      }

      try {
        const remoteSubmissions = await fetchProjectSubmissions(userId, '2');
        if (!cancelled) {
          setSubmissionsStore((prev) => {
            const existing = prev.projects['2'] ?? {};
            return {
              ...prev,
              projects: {
                ...prev.projects,
                '2': {
                  ...existing,
                  ...remoteSubmissions,
                },
              },
            };
          });
        }
      } catch {
      }

      try {
        const remoteIde = await fetchIdeProgress(userId, '2');
        if (!cancelled && remoteIde) {
          setIdeStore((prev) => ({
            ...prev,
            projects: {
              ...prev.projects,
              '2': remoteIde,
            },
          }));
        }
      } catch {
      }
    };

    void syncDashboardData();

    return () => {
      cancelled = true;
    };
  }, [setIdeStore, setProgressStore, setSubmissionsStore, user]);

  useEffect(() => {
    if (!user) return;
    if (!('studentId' in user) || !('gender' in user) || !('age' in user)) {
      const migrated: User = {
        ...user,
        studentId: (user as Partial<User>).studentId ?? 'STU-0001',
        gender: (user as Partial<User>).gender ?? '其他',
        age: (user as Partial<User>).age ?? 13,
      };
      setUser(migrated);
    }
  }, [user, setUser]);

  useEffect(() => {
    const handler = () => setView('solo_theory');
    window.addEventListener('open_solo_theory', handler as EventListener);
    return () => window.removeEventListener('open_solo_theory', handler as EventListener);
  }, []);

  const handleExportLocalData = () => {
    const payload = {
      user: readJson<User | null>('futureide_user_v1', null),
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
      setSelectedProjectId(id);
      // 如果是未来校园设计师项目（ID 5），跳转到专门的课程视图
      if (id === '5') {
        setView('campus_course');
      } else {
        setView('project_detail');
      }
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
    return <WastelandLandingView setView={setView} />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      {/* Sidebar persists across views to allow animation */}
      {user && <Sidebar currentView={view} setView={setView} user={user} />}
      
      <main className="flex-1 h-full overflow-hidden relative">
        {view === 'library' && <LibraryView onSelectProject={handleSelectProject} progressStore={progressStore} />}
        {view === 'ide' && (
          <IDEView
            projectId={selectedProjectId ?? '2'}
            userId={user?.studentId ?? 'STU-0001'}
            ideStore={ideStore}
            setIdeStore={setIdeStore}
          />
        )}
        {view === 'dashboard' && user && (
          <DashboardView
            user={user}
            completedWeeks={completedWeeks}
            progressStore={progressStore}
            ideStore={ideStore}
            submissionsStore={submissionsStore}
          />
        )}
        {view === 'solo_theory' && <SOLOTheoryView onBack={() => setView('dashboard')} />}
        {view === 'campus_course' && (
          <CampusCourseView
            onBack={() => setView('library')}
            setView={setView}
          />
        )}
        {view === 'project_detail' ? (
          selectedProject ? (
            <ProjectDetailView
              project={selectedProject}
              userId={user?.studentId ?? 'STU-0001'}
              onBack={() => setView('library')}
              setView={setView}
              progressStore={progressStore}
              setProgressStore={setProgressStore}
              submissionsStore={submissionsStore}
              setSubmissionsStore={setSubmissionsStore}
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
      </main>

      {isDev && (
        <button
          type="button"
          onClick={handleExportLocalData}
          className="fixed bottom-5 right-5 z-[1100] rounded-full bg-slate-900 text-white px-4 py-2 text-xs font-black shadow-lg hover:bg-slate-800"
          title="导出本地数据（仅开发环境）"
        >
          导出本地数据
        </button>
      )}

      {!user && <RegistrationModal onSubmit={(u) => setUser(u)} />}
    </div>
  );
};

export default App;
