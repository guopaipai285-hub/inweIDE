import React, { useState } from 'react';
import { CourseDraftProvider } from './course-creator/CourseDraftContext';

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

/**
 * 课程创建器主视图
 * 集成了独立的课程创建工具到主站
 */
export const CourseCreatorView: React.FC<{
  onBack: () => void;
  userId: string;
  userName: string;
}> = ({ onBack, userId, userName }) => {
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
}> = ({ currentPath, navigate, onBack }) => {
  // 动态导入页面组件
  const [TypeSelectorPage, setTypeSelectorPage] = useState<any>(null);
  const [BasicInfoPage, setBasicInfoPage] = useState<any>(null);
  const [DesignPage, setDesignPage] = useState<any>(null);
  const [QuickDesignPage, setQuickDesignPage] = useState<any>(null);
  const [PreviewPage, setPreviewPage] = useState<any>(null);

  React.useEffect(() => {
    // 动态导入组件
    import('./course-creator/CourseTypeSelector').then(m => setTypeSelectorPage(() => m.default));
    import('./course-creator/basic/page').then(m => setBasicInfoPage(() => m.default));
    import('./course-creator/design/page').then(m => setDesignPage(() => m.default));
    import('./course-creator/quick-design/page').then(m => setQuickDesignPage(() => m.default));
    import('./course-creator/preview/page').then(m => setPreviewPage(() => m.default));
  }, []);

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
    return <PreviewPage />;
  }

  // 加载中状态
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
        <p className="mt-4 text-slate-600">加载中...</p>
      </div>
    </div>
  );
};
