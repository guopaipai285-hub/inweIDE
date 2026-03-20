import React, { useEffect, useState } from 'react';
import { StudentAIAssistant } from './StudentAIAssistant';

export const SaveableTextArea = React.memo<{
  id: string;
  label: string;
  placeholder?: string;
  rows?: number;
  value?: string;
  onSubmit: (value: string) => void;
  savedValue?: string;
  disabled?: boolean;
}>(({ id, label, placeholder, rows = 3, value, onSubmit, savedValue, disabled }) => {
  const [draft, setDraft] = useState(value ?? savedValue ?? '');

  useEffect(() => {
    if (value !== undefined) setDraft(value);
  }, [value]);

  const canSubmit = !disabled && draft.trim().length > 0;

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200">
      <div className="mb-3 flex items-start justify-between gap-3">
        <label htmlFor={id} className="flex-1 text-sm font-black text-slate-800">
          {label}
        </label>
        <div className="shrink-0">
          <StudentAIAssistant fieldId={id} label={label} placeholder={placeholder} draft={draft} disabled={disabled} />
        </div>
      </div>
      <textarea
        id={id}
        value={draft}
        rows={rows}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        className="w-full rounded-lg border border-slate-200 p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:bg-slate-50"
        placeholder={placeholder}
      />
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => {
            onSubmit(draft);
          }}
          className={`rounded-xl px-4 py-2 text-xs font-black flex items-center gap-2 ${
            canSubmit ? 'bg-primary hover:bg-primary-dark text-white' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">send</span>
          提交
        </button>
      </div>
    </div>
  );
});

SaveableTextArea.displayName = 'SaveableTextArea';
