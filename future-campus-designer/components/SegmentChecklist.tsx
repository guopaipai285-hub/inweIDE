import React, { useEffect, useMemo, useState } from 'react';
import { LessonChecklist } from '../types';
import { useCoursePersistence } from './HostBridge';

interface SegmentChecklistProps {
  checklist: LessonChecklist;
}

export const SegmentChecklist: React.FC<SegmentChecklistProps> = ({ checklist }) => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const { getItem, setItem } = useCoursePersistence();

  useEffect(() => {
    const saved = getItem(checklist.storageKey);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') setChecked(parsed);
    } catch {
      // ignore malformed storage
    }
  }, [checklist.storageKey, getItem]);

  useEffect(() => {
    setItem(checklist.storageKey, JSON.stringify(checked), 'checklist-update');
  }, [checked, checklist.storageKey, setItem]);

  const doneCount = useMemo(() => Object.values(checked).filter(Boolean).length, [checked]);
  const total = checklist.items.length;

  const toggle = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const clearAll = () => setChecked({});

  return (
    <div className="bg-white/80 rounded-2xl border border-gray-200 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-black text-steam-dark flex items-center gap-2">
            <span className="material-icons-round text-[18px] text-steam-green">checklist</span>
            {checklist.title}
          </div>
          {checklist.note ? (
            <div className="text-xs text-gray-600 font-medium mt-1">{checklist.note}</div>
          ) : null}
        </div>
        <div className="text-[11px] font-black text-gray-500 bg-paper-bg border border-gray-200 rounded-full px-2 py-1 shrink-0">
          {doneCount}/{total}
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {checklist.items.map((item) => {
          const isOn = !!checked[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              className={`w-full text-left rounded-xl border px-3 py-2 transition-colors ${
                isOn ? 'border-steam-green bg-steam-green/10' : 'border-gray-200 hover:border-steam-green/40 bg-white'
              }`}
            >
              <div className="flex items-start gap-2">
                <span className={`material-icons-round text-[18px] mt-0.5 ${isOn ? 'text-steam-green' : 'text-gray-300'}`}>
                  {isOn ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <div className="text-sm font-semibold text-gray-700 leading-relaxed">{item.text}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={clearAll}
          className="text-[11px] font-black text-gray-600 hover:text-steam-dark px-2 py-1"
        >
          清空勾选
        </button>
      </div>
    </div>
  );
};
