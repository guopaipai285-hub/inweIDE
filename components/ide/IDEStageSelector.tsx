import React from 'react';
import { motion } from 'framer-motion';
import { IDEStage } from '../../types';

const STAGES: { id: IDEStage; label: string; subLabel: string; icon: string; color: string }[] = [
  { id: 'brainstorm', label: '01. 头脑风暴', subLabel: '灵感与案例', icon: 'lightbulb', color: 'text-yellow-500' },
  { id: 'modeling', label: '02. 外观造型', subLabel: '3D 结构设计', icon: 'view_in_ar', color: 'text-blue-500' },
  { id: 'engineering', label: '03. 工程核心', subLabel: '硬件与代码', icon: 'memory', color: 'text-cyan-500' },
  { id: 'simulation', label: '04. 模拟运行', subLabel: '测试与发布', icon: 'rocket_launch', color: 'text-purple-500' },
];

interface IDEStageSelectorProps {
  currentStage: IDEStage;
  onStageChange: (stage: IDEStage) => void;
}

export const IDEStageSelector = React.memo<IDEStageSelectorProps>(({ currentStage, onStageChange }) => {
  return (
    <div className="w-20 bg-white border-r border-slate-100 flex flex-col items-center py-6 gap-4 shrink-0">
      {STAGES.map((stage, idx) => {
        const isActive = currentStage === stage.id;
        const isPast = STAGES.findIndex(s => s.id === currentStage) > idx;

        return (
          <div key={stage.id} className="relative flex flex-col items-center">
            <motion.button
              onClick={() => onStageChange(stage.id)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`relative w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-sm
                ${isActive
                  ? 'bg-primary text-white shadow-lg shadow-primary/30 ring-2 ring-primary/20'
                  : isPast
                    ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                    : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                }`}
            >
              <span className={`material-symbols-outlined text-2xl ${isActive ? 'filled-icon' : ''}`}>
                {stage.icon}
              </span>

              {isPast && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-white text-xs">check</span>
                </div>
              )}
            </motion.button>

            {idx < STAGES.length - 1 && (
              <div className={`w-0.5 h-6 my-2 ${isPast ? 'bg-emerald-300' : 'bg-slate-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
});

IDEStageSelector.displayName = 'IDEStageSelector';
