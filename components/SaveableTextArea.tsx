import React, { useEffect, useState } from 'react';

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
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (value !== undefined) setDraft(value);
  }, [value]);

  const canSubmit = !disabled && draft.trim().length > 0;

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200">
      <div className="flex items-center justify-between gap-3 mb-2">
        <label htmlFor={id} className="text-sm font-black text-slate-800">
          {label}
        </label>
        {savedValue?.trim() ? (
          <span className="text-[11px] font-bold text-emerald-600">已保存</span>
        ) : (
          <span className="text-[11px] font-bold text-slate-400">未提交</span>
        )}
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
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="text-[11px] text-slate-500">
          {justSaved ? '已提交保存（可继续修改再提交）' : '写完后点提交，内容会保存在本地'}
        </div>
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => {
            onSubmit(draft);
            setJustSaved(true);
            window.setTimeout(() => setJustSaved(false), 1200);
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

