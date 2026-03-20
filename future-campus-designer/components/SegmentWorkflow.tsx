import React, { useEffect, useMemo, useState } from 'react';
import { LessonWorkflow } from '../types';
import { useCoursePersistence } from './HostBridge';

interface SegmentWorkflowProps {
  workflow: LessonWorkflow;
}

export const SegmentWorkflow: React.FC<SegmentWorkflowProps> = ({ workflow }) => {
  const options = workflow.options ?? [];
  const [selected, setSelected] = useState<string | null>(null);
  const { getItem, setItem } = useCoursePersistence();

  useEffect(() => {
    const saved = getItem(workflow.storageKey);
    if (saved) setSelected(saved);
  }, [workflow.storageKey, getItem]);

  const active = useMemo(() => {
    if (!selected) return options[0] ?? null;
    return options.find((o) => o.id === selected) ?? options[0] ?? null;
  }, [options, selected]);

  const select = (id: string) => {
    setSelected(id);
    setItem(workflow.storageKey, id, 'workflow-select');
  };

  if (options.length === 0) return null;

  return (
    <div className="bg-white/80 rounded-2xl border border-gray-200 p-3">
      <div className="flex items-center gap-2 text-sm font-black text-steam-dark mb-2">
        <span className="material-icons-round text-[18px] text-steam-blue">fork_right</span>
        {workflow.prompt}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {options.map((opt) => {
          const isActive = active?.id === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => select(opt.id)}
              className={`text-left rounded-xl border px-3 py-3 transition-colors ${
                isActive ? 'border-steam-blue bg-steam-blue/10' : 'border-gray-200 hover:border-steam-blue/40 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-black text-steam-dark">{opt.title}</div>
                  {opt.subtitle ? (
                    <div className="text-xs text-gray-600 font-medium mt-1">{opt.subtitle}</div>
                  ) : null}
                </div>
                <span
                  className={`material-icons-round text-[18px] ${
                    isActive ? 'text-steam-blue' : 'text-gray-300'
                  }`}
                >
                  check_circle
                </span>
              </div>
              {opt.toolchain && opt.toolchain.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {opt.toolchain.map((t: string, idx: number) => (
                    <span
                      key={`${opt.id}-tool-${idx}`}
                      className="text-[11px] font-black px-2 py-1 rounded-full bg-paper-bg border border-gray-200 text-gray-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              ) : null}
            </button>
          );
        })}
      </div>

      {active ? (
        <div className="mt-3 rounded-xl border border-gray-200 bg-paper-bg/60 p-3">
          <div className="text-xs font-black text-gray-700 flex items-center gap-2">
            <span className="material-icons-round text-[16px] text-steam-green">checklist</span>
            操作流（建议顺序）
          </div>
          <div className="mt-2 space-y-2">
            {active.steps.map((s: string, idx: number) => (
              <div key={`${active.id}-step-${idx}`} className="flex items-start gap-2 text-sm text-gray-700 font-medium">
                <span className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[11px] font-black text-gray-500 shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{s}</span>
              </div>
            ))}
          </div>
          {active.tips && active.tips.length > 0 ? (
            <div className="mt-3 rounded-xl bg-white/80 border border-gray-200 p-3">
              <div className="text-xs font-black text-steam-dark flex items-center gap-2">
                <span className="material-icons-round text-[16px] text-steam-yellow">lightbulb</span>
                小贴士
              </div>
              <div className="mt-2 space-y-1.5 text-xs text-gray-600 font-medium">
                {active.tips.map((t: string, idx: number) => (
                  <div key={`${active.id}-tip-${idx}`}>• {t}</div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
