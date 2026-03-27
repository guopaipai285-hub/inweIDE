import React from 'react';
import { cn } from '../../utils/cn';
import { COURSE_CREATOR_THEME, COURSE_CREATOR_WIDTHS } from './courseCreatorTheme';

interface StepIndicatorProps {
  currentStep: number;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const steps = [
    { id: 1, label: '选择类型' },
    { id: 2, label: '基础信息' },
    { id: 3, label: '课程设计' },
    { id: 4, label: '对话预览' },
  ];

  return (
    <div className="w-full mb-10 mx-auto" style={{ maxWidth: `${COURSE_CREATOR_WIDTHS.content}px` }}>
      <div className="px-4 py-5 md:px-6">
        <div className="flex justify-between items-center relative gap-2 md:gap-4">
          <div className="absolute top-5 left-6 right-6 h-1 rounded-full bg-steam-dark/10 z-0 md:left-10 md:right-10"></div>
          <div
            className="absolute top-5 left-6 h-1 rounded-full bg-gradient-to-r from-steam-blue via-steam-green to-steam-yellow z-0 transition-all duration-500 md:left-10"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          ></div>

          {steps.map((step) => (
            <div key={step.id} className="relative z-10 flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
              <div
                className={cn(
                  'size-10 rounded-full border-2 border-steam-dark flex items-center justify-center font-black transition-all duration-300 md:size-12',
                  currentStep >= step.id
                    ? 'bg-steam-yellow text-steam-dark shadow-cartoon-sm'
                    : 'bg-white text-gray-400'
                )}
              >
                {step.id}
              </div>
              <span
                className={cn(
                  'text-[11px] md:text-sm leading-tight transition-colors duration-300',
                  currentStep >= step.id ? 'font-black text-steam-dark' : 'font-semibold text-gray-400'
                )}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
