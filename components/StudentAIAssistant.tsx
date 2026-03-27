import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AIChatBox } from '../lib/ai-chat-kit';

type AssistantField = {
  fieldId: string;
  label: string;
  placeholder?: string;
  draft: string;
};

type StudentAIAssistantContextValue = {
  enabled: boolean;
  activeField: AssistantField | null;
  isOpen: boolean;
  courseName: string;
  subject: string;
  openAssistant: (field: AssistantField) => void;
  closeAssistant: () => void;
};

const StudentAIAssistantContext = createContext<StudentAIAssistantContextValue>({
  enabled: false,
  activeField: null,
  isOpen: false,
  courseName: '',
  subject: '',
  openAssistant: () => undefined,
  closeAssistant: () => undefined,
});

const buildWelcomeMessage = (field: AssistantField | null) =>
  field
    ? `你好，我是 AI 助教。现在我们一起看这道学习任务：${field.label}。你可以问我怎么理解、怎么组织答案，或者让我帮你把想法说得更清楚。`
    : '你好，我是 AI 助教。你可以直接问我这节课里不理解的概念、思路和表达方式。';

/** 构建传给后端的上下文（后端根据 scene 自动注入系统提示词） */
const buildContext = (field: AssistantField | null, courseName?: string, subject?: string) => {
  const ctx: Record<string, string> = {};
  if (courseName) ctx.courseName = courseName;
  if (subject) ctx.subject = subject;
  if (field?.label) ctx.fieldLabel = field.label;
  if (field?.placeholder) ctx.fieldPlaceholder = field.placeholder;
  if (field?.draft?.trim()) ctx.studentDraft = field.draft.trim();
  return ctx;
};

const assistantRobotIcon = (
  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#ffd67a] text-[#14213d] shadow-[0_6px_14px_rgba(255,214,122,0.28)]">
    <span className="material-symbols-outlined text-[18px]">smart_toy</span>
  </span>
);

export const StudentAIAssistantProvider: React.FC<{
  children: React.ReactNode;
  enabled?: boolean;
  courseName?: string;
  subject?: string;
}> = ({
  children,
  enabled = true,
  courseName = '',
  subject = '',
}) => {
  const [activeField, setActiveField] = useState<AssistantField | null>(null);

  useEffect(() => {
    if (!enabled) setActiveField(null);
  }, [enabled]);

  useEffect(() => {
    const shouldOpen = enabled && Boolean(activeField);
    document.body.classList.toggle('student-ai-dock-open', shouldOpen);
    return () => document.body.classList.remove('student-ai-dock-open');
  }, [enabled, activeField]);

  const value = useMemo<StudentAIAssistantContextValue>(
    () => ({
      enabled,
      activeField,
      isOpen: enabled && Boolean(activeField),
      courseName,
      subject,
      openAssistant: (field) => {
        if (!enabled) return;
        setActiveField(field);
      },
      closeAssistant: () => setActiveField(null),
    }),
    [enabled, activeField, courseName, subject],
  );

  return <StudentAIAssistantContext.Provider value={value}>{children}</StudentAIAssistantContext.Provider>;
};

export const StudentAIAssistant: React.FC<{
  fieldId: string;
  label: string;
  placeholder?: string;
  draft: string;
  disabled?: boolean;
}> = ({ fieldId, label, placeholder, draft, disabled }) => {
  const { enabled, activeField, openAssistant } = useContext(StudentAIAssistantContext);
  if (disabled || !enabled) return null;

  const isActive = activeField?.fieldId === fieldId;

  return (
    <button
      type="button"
      onClick={() => openAssistant({ fieldId, label, placeholder, draft })}
      className={`student-ai-trigger-btn inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-black shadow-[0_8px_18px_rgba(255,214,122,0.22)] transition-all hover:-translate-y-0.5 hover:brightness-105 ${
        isActive ? 'border-[#1d8f9d]/35 bg-[#b7fff4] text-[#0f3b45]' : 'border-[#14213d]/18 bg-[#ffd67a] text-[#14213d]'
      }`}
      aria-label="AI助教按钮"
      aria-pressed={isActive}
    >
      <span className="material-symbols-outlined text-[15px]">smart_toy</span>
      AI助教
    </button>
  );
};

export const StudentAIAssistantDockSpacer: React.FC = () => null;

export const StudentAIAssistantDock: React.FC = () => {
  const { enabled, activeField, isOpen, courseName, subject, closeAssistant } = useContext(StudentAIAssistantContext);

  return (
    <div className={`student-ai-dock-shell ${enabled && isOpen ? 'student-ai-dock-shell--open' : ''}`} aria-hidden={!isOpen}>
      {enabled && isOpen && activeField && (
        <>
          <button
            type="button"
            onClick={closeAssistant}
            className="student-ai-dock-backdrop"
            aria-label="关闭 AI 助教窗口"
          />
          <aside className="student-ai-panel student-ai-dock">
            <div className="flex items-start justify-between gap-3 rounded-[1.75rem] border border-slate-200 bg-white/96 px-5 py-4 shadow-[0_24px_48px_rgba(15,23,42,0.12)] backdrop-blur">
              <div className="min-w-0">
                <div className="text-[11px] font-black uppercase tracking-[0.2em] text-[#1d8f9d]">AI助教</div>
                <div className="mt-1 truncate text-sm font-black text-slate-900">{activeField.label}</div>
              </div>
              <button
                type="button"
                onClick={closeAssistant}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700"
                aria-label="关闭 AI 助教"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="mt-4 h-[calc(100%-88px)] overflow-hidden rounded-[1.75rem]">
              <AIChatBox
                key={activeField.fieldId}
                title="AI 学习助教"
                placeholder="把你的问题发给 AI 助教..."
                welcomeMessage={buildWelcomeMessage(activeField)}
                scene="STUDENT_ASSISTANT"
                context={buildContext(activeField, courseName, subject)}
                className="h-full shadow-[0_24px_48px_rgba(15,23,42,0.12)]"
                height="100%"
                aiAvatar={assistantRobotIcon}
                userAvatar="我"
              />
            </div>
          </aside>
        </>
      )}
    </div>
  );
};
