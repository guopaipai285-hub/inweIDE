import React, { useEffect, useMemo, useState } from 'react';
import { LessonRoundingTrainer } from '../types';
import { useCoursePersistence } from './HostBridge';

interface SegmentRoundingTrainerProps {
  trainer: LessonRoundingTrainer;
}

export const SegmentRoundingTrainer: React.FC<SegmentRoundingTrainerProps> = ({ trainer }) => {
  const [raw, setRaw] = useState('');
  const [base, setBase] = useState(trainer.bases?.[0] ?? 100);
  const { getItem, setItem } = useCoursePersistence();

  useEffect(() => {
    const saved = getItem(trainer.storageKey);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (typeof parsed?.raw === 'string') setRaw(parsed.raw);
      if (typeof parsed?.base === 'number') setBase(parsed.base);
    } catch {
      // ignore malformed storage
    }
  }, [trainer.storageKey, getItem]);

  useEffect(() => {
    setItem(trainer.storageKey, JSON.stringify({ raw, base }), 'rounding-update');
  }, [raw, base, trainer.storageKey, setItem]);

  const value = useMemo(() => {
    const n = Number(String(raw).trim());
    return Number.isFinite(n) ? n : null;
  }, [raw]);

  const rounded = useMemo(() => {
    if (value === null) return null;
    if (!base || base <= 0) return value;
    return Math.round(value / base) * base;
  }, [value, base]);

  const unit = trainer.unit ?? 'mm';

  return (
    <div className="bg-white/80 rounded-2xl border border-gray-200 p-3">
      <div className="text-sm font-black text-steam-dark flex items-center gap-2">
        <span className="material-icons-round text-[18px] text-steam-yellow">straighten</span>
        {trainer.title}
      </div>
      {trainer.note ? <div className="text-xs text-gray-600 font-medium mt-1">{trainer.note}</div> : null}

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
        <label className="sm:col-span-2">
          <div className="text-[11px] font-black text-gray-600 mb-1">测量值（可很粗糙）</div>
          <input
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder={trainer.placeholder ?? `例如：3452${unit}`}
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-steam-blue/30"
            inputMode="numeric"
          />
        </label>
        <label>
          <div className="text-[11px] font-black text-gray-600 mb-1">取整模数</div>
          <select
            value={String(base)}
            onChange={(e) => setBase(Number(e.target.value))}
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-black text-gray-800 focus:outline-none focus:ring-2 focus:ring-steam-blue/30"
          >
            {(trainer.bases ?? [100, 300]).map((b) => (
              <option key={b} value={String(b)}>
                {b}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 rounded-xl border border-gray-200 bg-paper-bg/70 p-3">
        <div className="text-[11px] font-black text-gray-600">建议输入到软件的尺寸</div>
        <div className="mt-1 text-2xl font-black text-steam-dark">
          {rounded === null ? '—' : `${rounded}${unit}`}
        </div>
        <div className="text-xs text-gray-600 font-medium mt-1">
          规则：把测量值对齐到 {base}{unit} 的倍数，让建模更快、更规范。
        </div>
      </div>
    </div>
  );
};
