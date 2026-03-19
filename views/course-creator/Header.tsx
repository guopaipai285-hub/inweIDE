import React from 'react';
import { AikeResearchBrand } from '../../components/AikeResearchBrand';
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
          <AikeResearchBrand />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:block text-xs md:text-sm text-slate-500 font-semibold">教师课程创新流程</div>
        <button
          type="button"
          onClick={handleSave}
          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green text-white text-xs font-semibold shadow-[0_10px_22px_rgba(15,160,189,0.22)] hover:brightness-105"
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
