import React, { useMemo, useState } from 'react';
import { HexapodGlossaryTerm } from '../HexapodGlossary';

const JointDot: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    className={`inline-flex w-3 h-3 rounded-full border-2 ${
      active ? 'bg-cyan-400 border-cyan-200' : 'bg-slate-700 border-slate-500'
    }`}
  />
);

export const HumanLegDoFHook: React.FC = () => {
  const [legs, setLegs] = useState(2);
  const [hasHip, setHasHip] = useState(true);
  const [hasKnee, setHasKnee] = useState(true);
  const [hasAnkle, setHasAnkle] = useState(true);

  const jointsPerLeg = useMemo(() => Number(hasHip) + Number(hasKnee) + Number(hasAnkle), [hasHip, hasKnee, hasAnkle]);
  const servos = useMemo(() => legs * jointsPerLeg, [legs, jointsPerLeg]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-black text-slate-500">钩子（从你自己开始）</div>
          <div className="text-lg font-black text-slate-900 mt-1">数一数：你一条腿有几个关节？</div>
          <div className="text-sm text-slate-600 mt-1">
            我们先用最熟悉的例子（胯/膝/踝），再把它翻译成机器人里的“<HexapodGlossaryTerm term="自由度（DOF）" />”。
          </div>
        </div>
        <button
          type="button"
          onClick={() => setLegs(6)}
          className="shrink-0 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 px-3 py-2 text-sm font-black flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">genetics</span>
          变成六条腿
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        {/* Visual */}
        <div className="rounded-2xl bg-slate-900 border border-slate-700 p-4 text-white overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="font-black">你的腿（简化示意）</div>
            <div className="text-[11px] text-slate-300">点亮关节 = 这个关节能动</div>
          </div>

          <div className="mt-3 flex items-center justify-center">
            <svg viewBox="0 0 320 180" className="w-full max-w-sm">
              <rect x="0" y="0" width="320" height="180" rx="18" fill="#0b1220" />
              {/* torso */}
              <rect x="140" y="20" width="40" height="40" rx="10" fill="#1f2937" stroke="#334155" />
              {/* leg segments */}
              <g>
                {/* hip */}
                <circle cx="160" cy="70" r="10" fill={hasHip ? '#22d3ee' : '#334155'} />
                <line x1="160" y1="70" x2="140" y2="110" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
                {/* knee */}
                <circle cx="140" cy="110" r="10" fill={hasKnee ? '#22d3ee' : '#334155'} />
                <line x1="140" y1="110" x2="160" y2="150" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
                {/* ankle */}
                <circle cx="160" cy="150" r="10" fill={hasAnkle ? '#22d3ee' : '#334155'} />
                <line x1="160" y1="150" x2="190" y2="155" stroke="#64748b" strokeWidth="8" strokeLinecap="round" />
              </g>

              <text x="18" y="32" fill="#e2e8f0" fontSize="12" fontWeight="700">
                胯
              </text>
              <text x="18" y="52" fill="#e2e8f0" fontSize="12" fontWeight="700">
                膝
              </text>
              <text x="18" y="72" fill="#e2e8f0" fontSize="12" fontWeight="700">
                踝
              </text>
              <circle cx="54" cy="28" r="6" fill={hasHip ? '#22d3ee' : '#334155'} />
              <circle cx="54" cy="48" r="6" fill={hasKnee ? '#22d3ee' : '#334155'} />
              <circle cx="54" cy="68" r="6" fill={hasAnkle ? '#22d3ee' : '#334155'} />
            </svg>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
            <button
              type="button"
              onClick={() => setHasHip((v) => !v)}
              className={`rounded-xl px-3 py-2 border text-left ${
                hasHip ? 'bg-cyan-500/10 border-cyan-400/30' : 'bg-slate-800 border-slate-700'
              }`}
            >
              <div className="text-[11px] text-slate-300">胯（髋）</div>
              <div className="font-black flex items-center gap-2">
                <JointDot active={hasHip} />
                {hasHip ? '算一个' : '不算'}
              </div>
            </button>
            <button
              type="button"
              onClick={() => setHasKnee((v) => !v)}
              className={`rounded-xl px-3 py-2 border text-left ${
                hasKnee ? 'bg-cyan-500/10 border-cyan-400/30' : 'bg-slate-800 border-slate-700'
              }`}
            >
              <div className="text-[11px] text-slate-300">膝</div>
              <div className="font-black flex items-center gap-2">
                <JointDot active={hasKnee} />
                {hasKnee ? '算一个' : '不算'}
              </div>
            </button>
            <button
              type="button"
              onClick={() => setHasAnkle((v) => !v)}
              className={`rounded-xl px-3 py-2 border text-left ${
                hasAnkle ? 'bg-cyan-500/10 border-cyan-400/30' : 'bg-slate-800 border-slate-700'
              }`}
            >
              <div className="text-[11px] text-slate-300">踝</div>
              <div className="font-black flex items-center gap-2">
                <JointDot active={hasAnkle} />
                {hasAnkle ? '算一个' : '不算'}
              </div>
            </button>
          </div>
        </div>

        {/* Math */}
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div className="font-black text-slate-900">如果人类有 {legs} 条腿…</div>
              <span className="text-xs font-black text-slate-500">滑动试一试</span>
            </div>
            <input
              type="range"
              min={2}
              max={8}
              value={legs}
              onChange={(e) => setLegs(Number(e.target.value))}
              className="w-full mt-3"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1">
              <span>2</span>
              <span className="font-black text-slate-900">{legs}</span>
              <span>8</span>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <div className="text-sm text-slate-700">
              每条腿关节数 = <span className="font-black text-slate-900">{jointsPerLeg}</span>
            </div>
            <div className="mt-2 rounded-xl bg-cyan-50 border border-cyan-100 p-3 flex items-center justify-between">
              <div className="text-sm text-cyan-900">
                需要多少个<HexapodGlossaryTerm term="舵机" />（≈ DOF）= <span className="font-black">{legs}</span> ×{' '}
                <span className="font-black">{jointsPerLeg}</span>
              </div>
              <div className="text-2xl font-black text-cyan-700">{servos}</div>
            </div>
            <div className="text-[12px] text-slate-600 mt-2 leading-relaxed">
              小结：<span className="font-black">一个舵机</span>通常控制<span className="font-black">一个关节</span>。所以我们常把
              “舵机数量”当成“自由度（DOF）”的直观近似。
            </div>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4">
            <div className="font-black text-amber-800 flex items-center gap-2">
              <span className="material-symbols-outlined">lightbulb</span>
              课堂提问
            </div>
            <div className="text-sm text-amber-900 mt-2 leading-relaxed">
              六足机器人如果每条腿 3 个关节，就是 <span className="font-black">18 DOF</span>。那它走路为什么还这么难？
              （提示：关节越多，“同时要控制的东西”越多。）
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
