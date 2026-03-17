import React from 'react';
import { WeekNumber } from '../../../types';

interface WeekSelectorProps {
  activeWeek: WeekNumber;
  onWeekChange: (week: WeekNumber) => void;
  isWeekUnlocked: (week: WeekNumber) => boolean;
  weekLessonCount: (week: WeekNumber) => number;
  lessonsPerWeek: (week: WeekNumber) => number;
}

export const WeekSelector = React.memo<WeekSelectorProps>(({
  activeWeek,
  onWeekChange,
  isWeekUnlocked,
  weekLessonCount,
  lessonsPerWeek
}) => {
  const weekTitles: Record<WeekNumber, string> = {
    1: '认知启蒙',
    2: '机械结构解析',
    3: '赛博美学与AI协作',
    4: '开题汇报与竞赛对接'
  };

  return (
    <div className="grid grid-cols-4 gap-3">
      {([1, 2, 3, 4] as WeekNumber[]).map((w) => {
        const unlocked = isWeekUnlocked(w);
        const isActive = activeWeek === w;
        const completed = weekLessonCount(w);
        const total = lessonsPerWeek(w);

        return (
          <button
            key={w}
            type="button"
            onClick={() => unlocked && onWeekChange(w)}
            disabled={!unlocked}
            className={`rounded-2xl p-4 text-left transition-all ${
              isActive
                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg scale-105'
                : unlocked
                ? 'bg-white border border-slate-200 text-slate-800 hover:border-indigo-300 hover:shadow-md'
                : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-bold ${isActive ? 'text-white/80' : 'text-slate-500'}`}>
                Week {w}
              </span>
              {!unlocked && (
                <span className="material-symbols-outlined text-sm">lock</span>
              )}
              {unlocked && completed === total && (
                <span className="material-symbols-outlined text-sm text-green-500">check_circle</span>
              )}
            </div>
            <div className={`font-black text-sm mb-2 ${isActive ? 'text-white' : 'text-slate-800'}`}>
              {weekTitles[w]}
            </div>
            <div className="text-xs text-slate-500 mt-2">
              已完成 {completed}/{total} 课时
            </div>
          </button>
        );
      })}
    </div>
  );
});

WeekSelector.displayName = 'WeekSelector';
