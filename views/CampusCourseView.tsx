import React from 'react';
import { ViewState } from '../types';
import { CourseModuleRoot, CourseHostBridge } from '../future-campus-designer/course-module';
import '../future-campus-designer/index.css';

interface CampusCourseViewProps {
  onBack: () => void;
  setView: (view: ViewState) => void;
  onExportLocalData: () => void;
}

export const CampusCourseView: React.FC<CampusCourseViewProps> = ({ onBack, setView, onExportLocalData }) => {
  const hostBridge: CourseHostBridge = {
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
