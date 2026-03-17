import React from 'react';
import { cn } from '../../utils/cn';
import { useCourseDraft } from './CourseDraftContext';

interface HeaderProps {
  themeColor?: 'blue' | 'teal';
  onBack?: () => void;
}

export function Header({ themeColor = 'teal', onBack }: HeaderProps) {
  const colorClass = themeColor === 'blue' ? 'text-primary-blue' : 'text-primary-teal';
  const { draft, saveDraft } = useCourseDraft();
  const [saveHint, setSaveHint] = React.useState('');

  const lastSavedLabel = draft.meta.lastSavedAt
    ? new Date(draft.meta.lastSavedAt).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
    : '未手动保存';

  const handleSave = () => {
    saveDraft();
    setSaveHint('已保存');
    window.setTimeout(() => setSaveHint(''), 1200);
  };

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-slate-200 bg-white/90 backdrop-blur-md px-6 md:px-10 py-3 sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className={cn('flex items-center gap-4 hover:opacity-80 transition-opacity', colorClass)}
          title="返回首页"
        >
          <div className="size-8">
            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path d="M36.7273 44C33.9891 44 31.6043 39.8386 30.3636 33.69C29.123 39.8386 26.7382 44 24 44C21.2618 44 18.877 39.8386 17.6364 33.69C16.3957 39.8386 14.0109 44 11.2727 44C7.25611 44 4 35.0457 4 24C4 12.9543 7.25611 4 11.2727 4C14.0109 4 16.3957 8.16144 17.6364 14.31C18.877 8.16144 21.2618 4 24 4C26.7382 4 29.123 8.16144 30.3636 14.31C31.6043 8.16144 33.9891 4 36.7273 4C40.7439 4 44 12.9543 44 24C44 35.0457 40.7439 44 36.7273 44Z" fill="currentColor"></path>
            </svg>
          </div>
          <h2 className="text-slate-900 text-xl font-bold leading-tight tracking-tight font-display">FutureIDE 教研中心</h2>
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:block text-xs md:text-sm text-slate-500 font-semibold">教师课程创新流程</div>
        <button
          type="button"
          onClick={handleSave}
          className="px-3 py-1.5 rounded-lg bg-primary-teal text-white text-xs font-semibold hover:bg-primary-teal/90"
        >
          保存草稿
        </button>
        <div className="hidden sm:block text-[11px] text-slate-500 min-w-[100px] text-right">
          {saveHint || `上次保存 ${lastSavedLabel}`}
        </div>
      </div>
    </header>
  );
}
