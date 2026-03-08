import React, { useMemo, useState } from 'react';

type SegmentKey = 'coxa' | 'femur' | 'tibia';

const SEGMENTS: Record<
  SegmentKey,
  { cn: string; en: string; kidName: string; color: string; desc: string }
> = {
  coxa: {
    cn: '基节（Coxa）',
    en: 'Coxa',
    kidName: '像“胯”',
    color: '#22d3ee',
    desc: '最靠近身体的关节，负责把腿往前/往后/往旁边摆。',
  },
  femur: {
    cn: '股节（Femur）',
    en: 'Femur',
    kidName: '像“大腿”',
    color: '#a78bfa',
    desc: '中间那段，主要负责把腿抬起来/放下去。',
  },
  tibia: {
    cn: '胫节（Tibia）',
    en: 'Tibia',
    kidName: '像“小腿/脚”',
    color: '#fbbf24',
    desc: '最靠近地面的那段，影响落脚与支撑稳定性。',
  },
};

export const LegThreeSegmentViz: React.FC = () => {
  const [mode, setMode] = useState<'kid' | 'engineer'>('kid');
  const [active, setActive] = useState<SegmentKey>('coxa');

  const info = useMemo(() => SEGMENTS[active], [active]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-black text-slate-500">可视化理解</div>
          <div className="text-lg font-black text-slate-900 mt-1">机器腿的“三段式”</div>
          <div className="text-sm text-slate-600 mt-1">先用“胯/大腿/小腿”理解，再切换到工程术语。</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('kid')}
            className={`rounded-xl px-3 py-2 text-sm font-black border ${
              mode === 'kid' ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            学生模式
          </button>
          <button
            type="button"
            onClick={() => setMode('engineer')}
            className={`rounded-xl px-3 py-2 text-sm font-black border ${
              mode === 'engineer'
                ? 'bg-primary/10 border-primary/20 text-primary'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            工程师模式
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="rounded-2xl bg-slate-900 border border-slate-700 p-4 text-white">
          <div className="text-xs text-slate-300 mb-2">点击颜色段落查看说明</div>
          <div className="flex items-center justify-center">
            <svg viewBox="0 0 360 220" className="w-full max-w-md">
              <rect x="0" y="0" width="360" height="220" rx="18" fill="#0b1220" />
              {/* body */}
              <rect x="145" y="55" width="70" height="50" rx="14" fill="#1f2937" stroke="#334155" />

              {/* leg segments */}
              <g transform="translate(0,0)">
                {/* joints */}
                <circle cx="160" cy="120" r="10" fill={active === 'coxa' ? SEGMENTS.coxa.color : '#334155'} />
                <circle cx="215" cy="145" r="10" fill={active === 'femur' ? SEGMENTS.femur.color : '#334155'} />
                <circle cx="250" cy="185" r="10" fill={active === 'tibia' ? SEGMENTS.tibia.color : '#334155'} />

                <line
                  x1="160"
                  y1="120"
                  x2="215"
                  y2="145"
                  stroke={SEGMENTS.coxa.color}
                  strokeWidth={active === 'coxa' ? 10 : 7}
                  strokeLinecap="round"
                  opacity={active === 'coxa' ? 1 : 0.7}
                />
                <line
                  x1="215"
                  y1="145"
                  x2="250"
                  y2="185"
                  stroke={SEGMENTS.femur.color}
                  strokeWidth={active === 'femur' ? 10 : 7}
                  strokeLinecap="round"
                  opacity={active === 'femur' ? 1 : 0.7}
                />
                <line
                  x1="250"
                  y1="185"
                  x2="300"
                  y2="190"
                  stroke={SEGMENTS.tibia.color}
                  strokeWidth={active === 'tibia' ? 10 : 7}
                  strokeLinecap="round"
                  opacity={active === 'tibia' ? 1 : 0.7}
                />
              </g>

              <text x="20" y="35" fill="#e2e8f0" fontSize="12" fontWeight="800">
                {mode === 'kid' ? '对应你的腿：' : '工程术语：'}
              </text>
              <text x="20" y="60" fill="#94a3b8" fontSize="12" fontWeight="700">
                {mode === 'kid' ? '胯 → 膝 → 踝' : 'Coxa → Femur → Tibia'}
              </text>
            </svg>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {(Object.keys(SEGMENTS) as SegmentKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setActive(k)}
                className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                  active === k ? 'bg-white/10 border-white/20' : 'bg-slate-800 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: SEGMENTS[k].color }} />
                  <div className="text-[11px] text-slate-300">{mode === 'kid' ? SEGMENTS[k].kidName : SEGMENTS[k].en}</div>
                </div>
                <div className="text-sm font-black mt-1">{SEGMENTS[k].cn}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-xs font-black text-slate-500">当前选中</div>
            <div className="text-xl font-black mt-1" style={{ color: info.color }}>
              {mode === 'kid' ? info.kidName : info.en}
            </div>
            <div className="text-sm font-black text-slate-900 mt-1">{info.cn}</div>
            <div className="text-sm text-slate-700 mt-2 leading-relaxed">{info.desc}</div>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4">
            <div className="font-black text-amber-800 flex items-center gap-2">
              <span className="material-symbols-outlined">task_alt</span>
              小任务（30秒）
            </div>
            <div className="text-sm text-amber-900 mt-2 leading-relaxed">
              先把三段式记成一句话：<span className="font-black">“靠近身体叫基节，中间叫股节，靠近地面叫胫节。”</span>
              <br />
              然后再换成工程术语：Coxa / Femur / Tibia。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

