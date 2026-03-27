import React from 'react';

type LessonFrameProps = {
  children: React.ReactNode;
  className?: string;
};

export const LessonFrame: React.FC<LessonFrameProps> = ({ children, className }) => {
  return (
    <div
      className={`group flex flex-col gap-[15px] rounded-3xl border border-slate-200 bg-white/70 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[10px_10px_0_0_rgba(0,0,0,0.9)] ${
        className ?? ''
      }`}
    >
      {children}
    </div>
  );
};

type LessonCompleteButtonProps = {
  locked: boolean;
  completed: boolean;
  canComplete: boolean;
  onComplete: () => void;
  blockReason?: string;
  unlockHint?: string;
};

export const LessonCompleteButton: React.FC<LessonCompleteButtonProps> = ({
  locked,
  completed,
  canComplete,
  onComplete,
  blockReason,
  unlockHint,
}) => {
  const blocked = locked || completed || !canComplete;
  return (
    <div className="flex justify-end pt-1">
      <button
        type="button"
        disabled={blocked}
        onClick={onComplete}
        className={`shrink-0 rounded-xl px-3 py-2 text-xs font-black flex items-center gap-2 border transition-all duration-200 ${
          completed
            ? 'bg-emerald-100 border-emerald-200 text-emerald-800 cursor-default'
            : locked
              ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
              : !canComplete
                ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-white text-slate-900 border-slate-300 hover:shadow-[4px_4px_0_0_rgba(0,0,0,0.85)] hover:-translate-y-0.5 active:translate-y-0'
        }`}
        title={
          locked
            ? unlockHint ?? '完成上一课时解锁'
            : completed
              ? '已完成'
              : canComplete
                ? '完成本课时'
                : blockReason ?? '先完成本课时小任务再点亮'
        }
      >
        <span className="material-symbols-outlined text-[18px]">
          {completed ? 'check_circle' : locked ? 'lock' : !canComplete ? 'edit' : 'task_alt'}
        </span>
        {completed ? '已完成' : locked ? '未解锁' : !canComplete ? '先提交' : '完成'}
      </button>
    </div>
  );
};
