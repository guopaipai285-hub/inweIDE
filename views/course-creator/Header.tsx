import React from 'react';
import { AikeResearchBrand } from '../../components/AikeResearchBrand';
import { cn } from '../../utils/cn';
import { useCourseDraft } from './CourseDraftContext';
import { COURSE_CREATOR_THEME, COURSE_CREATOR_WIDTHS } from './courseCreatorTheme';

interface HeaderProps {
  themeColor?: 'blue' | 'teal';
  onBack?: () => void;
  showActions?: boolean;
}

export function Header({ themeColor = 'teal', onBack, showActions = true }: HeaderProps) {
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
    <header className="sticky top-0 z-50 border-b-2 border-steam-dark/10 bg-paper-bg/95 backdrop-blur-md">
      <div
        className="mx-auto flex items-center justify-between gap-4 px-4 py-3 md:px-8"
        style={{ maxWidth: `${COURSE_CREATOR_WIDTHS.header}px` }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className={cn('flex items-center gap-4 transition-opacity hover:opacity-80', colorClass)}
            title="返回首页"
          >
            <AikeResearchBrand />
          </button>
        </div>

        {showActions ? (
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-2 rounded-full border-2 border-steam-dark bg-white px-4 py-2 text-xs font-black text-steam-dark shadow-cartoon-sm">
              <span className="material-icons-round text-[16px] text-steam-blue">account_tree</span>
              教研课程开发流程
            </div>
            <button
              type="button"
              onClick={handleSave}
              className={COURSE_CREATOR_THEME.primaryButton}
            >
              <span className="material-icons-round text-[18px]">save</span>
              保存草稿
            </button>
            <div className="hidden sm:block min-w-[120px] text-right text-[11px] font-semibold text-gray-500">
              {saveHint || `上次保存 ${lastSavedLabel}`}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
