import React, { useState } from 'react';
import { CourseDraftProvider, CourseType, useCourseDraft } from './course-creator/CourseDraftContext';
import { CourseConfig } from '../types/course';
import { LearningProgressStore, SubmissionsStore, User } from '../types';
import '../future-campus-designer/index.css';
import { COURSE_CREATOR_THEME } from './course-creator/courseCreatorTheme';

interface CourseCreatorLaunchState {
  initialPath?: string;
  initialTopicId?: string;
  initialCourseType?: CourseType;
  initialCourse?: CourseConfig;
  previewMode?: 'author' | 'published';
}

// 导航上下文
interface NavigationContextValue {
  navigate: (path: string, previewMode?: 'author' | 'published') => void;
  goBack: () => void;
}

const NavigationContext = React.createContext<NavigationContextValue | null>(null);

export const useNavigate = () => {
  const context = React.useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigate must be used within NavigationContext');
  }
  return context.navigate;
};

export const useGoBack = () => {
  const context = React.useContext(NavigationContext);
  if (!context) {
    throw new Error('useGoBack must be used within NavigationContext');
  }
  return context.goBack;
};

/**
 * 课程创建器主视图
 * 集成了独立的课程创建工具到主站
 */
export const CourseCreatorView: React.FC<{
  onBack: () => void;
  userId: string;
  userName: string;
  user: User;
  progressStore: LearningProgressStore;
  setProgressStore: React.Dispatch<React.SetStateAction<LearningProgressStore>>;
  submissionsStore: SubmissionsStore;
  setSubmissionsStore: React.Dispatch<React.SetStateAction<SubmissionsStore>>;
  launchState?: CourseCreatorLaunchState | null;
  onLaunchHandled?: () => void;
}> = ({ onBack, userId: _userId, userName, user, progressStore, setProgressStore, submissionsStore, setSubmissionsStore, launchState, onLaunchHandled }) => {
  const [currentPath, setCurrentPath] = useState<string>('/course-dev');
  const [previewMode, setPreviewMode] = useState<'author' | 'published'>('author');

  const navigate = (path: string, nextPreviewMode?: 'author' | 'published') => {
    setCurrentPath(path);
    if (nextPreviewMode) {
      setPreviewMode(nextPreviewMode);
    }
  };

  const goBack = () => {
    // 简单的返回逻辑
    if (currentPath === '/preview') {
      const isPbl = true; // 需要从 context 获取
      setCurrentPath(isPbl ? '/design' : '/quick-design');
    } else if (currentPath === '/design' || currentPath === '/quick-design') {
      setCurrentPath('/basic');
    } else if (currentPath === '/basic') {
      setCurrentPath('/course-dev');
    } else {
      onBack();
    }
  };

  return (
    <NavigationContext.Provider value={{ navigate, goBack }}>
      <CourseDraftProvider
        preset="main-platform"
        bridgePatch={{
          source: 'main-platform',
          userName: userName,
          projectId: '',
          projectTitle: '',
          returnTo: '/library'
        }}
      >
        <CourseCreatorContent
          currentPath={currentPath}
          navigate={navigate}
          onBack={onBack}
          previewMode={previewMode}
          setPreviewMode={setPreviewMode}
          user={user}
          progressStore={progressStore}
          setProgressStore={setProgressStore}
          submissionsStore={submissionsStore}
          setSubmissionsStore={setSubmissionsStore}
          launchState={launchState}
          onLaunchHandled={onLaunchHandled}
        />
      </CourseDraftProvider>
    </NavigationContext.Provider>
  );
};

/**
 * 课程创建器内容组件
 */
const CourseCreatorContent: React.FC<{
  currentPath: string;
  navigate: (path: string, previewMode?: 'author' | 'published') => void;
  onBack: () => void;
  previewMode: 'author' | 'published';
  setPreviewMode: React.Dispatch<React.SetStateAction<'author' | 'published'>>;
  user: User;
  progressStore: LearningProgressStore;
  setProgressStore: React.Dispatch<React.SetStateAction<LearningProgressStore>>;
  submissionsStore: SubmissionsStore;
  setSubmissionsStore: React.Dispatch<React.SetStateAction<SubmissionsStore>>;
  launchState?: CourseCreatorLaunchState | null;
  onLaunchHandled?: () => void;
}> = ({ currentPath, navigate, onBack: _onBack, previewMode, setPreviewMode, user, progressStore, setProgressStore, submissionsStore, setSubmissionsStore, launchState, onLaunchHandled }) => {
  const { openTopic, restorePublishedCourse, saveDraft, hasUnsavedChanges } = useCourseDraft();
  // 动态导入页面组件
  const [TypeSelectorPage, setTypeSelectorPage] = useState<any>(null);
  const [BasicInfoPage, setBasicInfoPage] = useState<any>(null);
  const [DesignPage, setDesignPage] = useState<any>(null);
  const [QuickDesignPage, setQuickDesignPage] = useState<any>(null);
  const [PreviewPage, setPreviewPage] = useState<any>(null);
  const [appliedLaunchKey, setAppliedLaunchKey] = useState<string | null>(null);

  React.useEffect(() => {
    // 动态导入组件
    import('./course-creator/CourseTypeSelector').then(m => setTypeSelectorPage(() => m.default));
    import('./course-creator/basic/page').then(m => setBasicInfoPage(() => m.default));
    import('./course-creator/design/page').then(m => setDesignPage(() => m.default));
    import('./course-creator/quick-design/page').then(m => setQuickDesignPage(() => m.default));
    import('./course-creator/preview/page').then(m => setPreviewPage(() => m.default));
  }, []);

  React.useEffect(() => {
    if (!launchState) return;

    const nextLaunchKey = JSON.stringify({
      path: launchState.initialPath ?? '/preview',
      topicId: launchState.initialTopicId ?? '',
      courseType: launchState.initialCourseType ?? '',
      courseId: launchState.initialCourse?.id ?? '',
      previewMode: launchState.previewMode ?? 'author',
    });
    if (appliedLaunchKey === nextLaunchKey) return;

    if (launchState.initialCourse) {
      restorePublishedCourse(launchState.initialCourse, {
        preferredCourseType: launchState.initialCourseType,
        preferredTopicId: launchState.initialTopicId,
      });
    } else if (launchState.initialTopicId && launchState.initialCourseType) {
      openTopic(launchState.initialCourseType, launchState.initialTopicId);
    } else {
      return;
    }

    navigate(launchState.initialPath ?? '/preview');
    setPreviewMode(launchState.previewMode ?? 'author');
    setAppliedLaunchKey(nextLaunchKey);
    onLaunchHandled?.();
  }, [appliedLaunchKey, launchState, navigate, onLaunchHandled, openTopic, restorePublishedCourse]);

  React.useEffect(() => {
    const handleSaveRequest = () => {
      saveDraft();
    };

    window.addEventListener('futureide:course-creator-save-draft', handleSaveRequest as EventListener);
    return () => {
      window.removeEventListener('futureide:course-creator-save-draft', handleSaveRequest as EventListener);
    };
  }, [saveDraft]);

  React.useEffect(() => {
    const handleHomeRequest = () => {
      if (currentPath === '/course-dev') {
        setPreviewMode('author');
        return;
      }

      if (hasUnsavedChanges) {
        const confirmed = window.confirm('是否保存当前教研内容并返回课程类型首页？点击“确定”保存并返回，点击“取消”继续编辑。');
        if (!confirmed) return;
        saveDraft();
      }

      navigate('/course-dev', 'author');
    };

    window.addEventListener('futureide:course-creator-home-request', handleHomeRequest as EventListener);
    return () => {
      window.removeEventListener('futureide:course-creator-home-request', handleHomeRequest as EventListener);
    };
  }, [currentPath, hasUnsavedChanges, navigate, saveDraft, setPreviewMode]);

  // 根据路径渲染对应的页面
  if (currentPath === '/course-dev' && TypeSelectorPage) {
    return <TypeSelectorPage />;
  }

  if (currentPath === '/basic' && BasicInfoPage) {
    return <BasicInfoPage />;
  }

  if (currentPath === '/design' && DesignPage) {
    return <DesignPage />;
  }

  if (currentPath === '/quick-design' && QuickDesignPage) {
    return <QuickDesignPage />;
  }

  if (currentPath === '/preview' && PreviewPage) {
    return (
      <PreviewPage
        displayMode={previewMode}
        user={user}
        progressStore={progressStore}
        setProgressStore={setProgressStore}
        submissionsStore={submissionsStore}
        setSubmissionsStore={setSubmissionsStore}
      />
    );
  }

  // 加载中状态
  return (
    <div className={`${COURSE_CREATOR_THEME.pageClass} items-center justify-center px-4`}>
      <div className="bg-white rounded-[2rem] border-4 border-steam-dark shadow-cartoon p-8 text-center min-w-[280px]">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-steam-blue border-t-transparent"></div>
        <p className="mt-4 text-steam-dark font-bold">正在打开教研工作台...</p>
      </div>
    </div>
  );
};
