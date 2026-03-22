import React from 'react';

export const StudentAIAssistant: React.FC<{
  fieldId: string;
  label: string;
  placeholder?: string;
  draft: string;
  disabled?: boolean;
}> = ({ disabled }) => {
  if (disabled) return null;

  return (
    <button
      type="button"
      className="student-ai-trigger-btn inline-flex items-center gap-1.5 rounded-full border border-[#14213d]/18 bg-[#ffd67a] px-3 py-1.5 text-xs font-black text-[#14213d] shadow-[0_8px_18px_rgba(255,214,122,0.22)] transition-all hover:-translate-y-0.5 hover:brightness-105"
      aria-label="AI助教按钮"
    >
      <span className="material-symbols-outlined text-[15px]">smart_toy</span>
      AI助教
    </button>
  );
};

export const StudentAIAssistantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;

export const StudentAIAssistantDockSpacer: React.FC = () => null;

export const StudentAIAssistantDock: React.FC = () => null;
