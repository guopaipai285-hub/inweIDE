import React from 'react';
import { cn } from '../../utils/cn';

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
    <div className="w-full max-w-4xl mb-12 mx-auto">
      <div className="flex justify-between items-center relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -translate-y-1/2 z-0"></div>
        <div 
          className="absolute top-1/2 left-0 h-1 bg-primary-teal -translate-y-1/2 z-0 transition-all duration-500"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        ></div>
        
        {steps.map((step) => (
          <div key={step.id} className="relative z-10 flex flex-col items-center gap-2 group">
            <div className={cn(
              "size-10 rounded-full flex items-center justify-center font-bold transition-all duration-300",
              currentStep >= step.id 
                ? "bg-primary-teal text-white shadow-lg shadow-primary-teal/30" 
                : "bg-slate-200 text-slate-500"
            )}>
              {step.id}
            </div>
            <span className={cn(
              "text-sm font-medium transition-colors duration-300",
              currentStep >= step.id ? "text-primary-teal font-bold" : "text-slate-500"
            )}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
