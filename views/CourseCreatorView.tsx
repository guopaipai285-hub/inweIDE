import React, { useState } from 'react';
import { CourseDraftProvider, CourseType, useCourseDraft } from './course-creator/CourseDraftContext';
import { CourseConfig } from '../types/course';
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
  navigate: (path: string) => void;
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
  launchState?: CourseCreatorLaunchState | null;
  onLaunchHandled?: () => void;
}> = ({ onBack, userId, userName, launchState, onLaunchHandled }) => {
  const [currentPath, setCurrentPath] = useState<string>('/course-dev');

  const navigate = (path: string) => {
    setCurrentPath(path);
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
  navigate: (path: string) => void;
  onBack: () => void;
  launchState?: CourseCreatorLaunchState | null;
  onLaunchHandled?: () => void;
}> = ({ currentPath, navigate, onBack, launchState, onLaunchHandled }) => {
  const { openTopic, restorePublishedCourse } = useCourseDraft();
  // 动态导入页面组件
  const [TypeSelectorPage, setTypeSelectorPage] = useState<any>(null);
  const [BasicInfoPage, setBasicInfoPage] = useState<any>(null);
  const [DesignPage, setDesignPage] = useState<any>(null);
  const [QuickDesignPage, setQuickDesignPage] = useState<any>(null);
  const [PreviewPage, setPreviewPage] = useState<any>(null);
  const [appliedLaunchKey, setAppliedLaunchKey] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'author' | 'published'>('author');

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
    return <PreviewPage displayMode={previewMode} />;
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
