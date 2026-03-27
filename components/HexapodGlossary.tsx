import React, { useEffect, useRef, useState } from 'react';

export const HEXAPOD_GLOSSARY = {
  '仿生机器人': '模仿动物或人的外形、动作、感知方式来设计的机器人。不是复制生命，而是向生物学习。',
  '程序逻辑': '机器人做事时要遵守的一套步骤和判断规则，比如“如果前面有障碍，就停下并绕开”。',
  '自由度（DOF）': '可以理解成“能动的关节数量”。能动的点越多，动作通常越灵活，但控制也更复杂。',
  '舵机': '一种能按指令转到指定角度的小电机，机器人很多关节就是靠它来动起来的。',
  PWM: '一种控制信号。对舵机来说，改变脉冲宽度，就像在告诉它“要转到哪个角度”。',
  '映射表': '一张“对应关系表”，把每个关节、舵机和编号一一对应起来，避免控制时发错指令。',
  SOP: '“标准步骤说明书”，把一件事该怎么做按顺序写清楚，别人照着也能完成。',
  '扭矩': '可以把它理解成“转动时的力气大小”。数值越大，越有能力带动更重或更长的机械结构。',
  '力臂': '力量作用点到转动中心之间的距离。距离越长，转起来通常越费力。',
  '堵转': '电机想转却被卡住、转不动的状态。这时会很吃力、发热，严重时会伤到零件。',
  '校准': '把设备调回标准位置或标准数值的过程。比如先把舵机的中位调准，左右动作才会更一致。',
  Prompt: '给 AI 的提示词或指令。说得越清楚，AI 越容易理解你想要什么。',
  '情绪板': '把颜色、材质、图片和感觉放在一起的灵感板，帮助团队统一风格方向。',
  '视觉识别系统（VIS）': '一个项目的“外观身份证”，比如固定主色、图形和风格，让人一眼认出来。',
  '申报书': '把项目目标、做法、亮点和证据整理成说明文档，方便老师或评委快速看懂。',
  Pitch: '在很短时间内把项目讲清楚的展示表达。',
  '证据链': '用图片、数据、表格、记录等材料一步步证明你的方案真的做过、有效果。',
} as const;

export type HexapodGlossaryTermKey = keyof typeof HEXAPOD_GLOSSARY;

const HEXAPOD_GLOSSARY_ORDER: HexapodGlossaryTermKey[] = [
  '仿生机器人',
  '程序逻辑',
  '自由度（DOF）',
  '舵机',
  '映射表',
  'SOP',
  'PWM',
  '扭矩',
  '力臂',
  '堵转',
  '校准',
  'Prompt',
  '情绪板',
  '视觉识别系统（VIS）',
  '申报书',
  'Pitch',
  '证据链',
];

const HEXAPOD_GLOSSARY_STAGE: Record<HexapodGlossaryTermKey, string> = {
  '仿生机器人': 'Week 1',
  '程序逻辑': 'Week 1',
  '自由度（DOF）': 'Week 2',
  '舵机': 'Week 2',
  '映射表': 'Week 2',
  SOP: 'Week 2',
  PWM: 'Week 2',
  '扭矩': 'Week 2',
  '力臂': 'Week 2',
  '堵转': 'Week 2',
  '校准': 'Week 2',
  Prompt: 'Week 3',
  '情绪板': 'Week 3',
  '视觉识别系统（VIS）': 'Week 3',
  '申报书': 'Week 4',
  Pitch: 'Week 4',
  '证据链': 'Week 4',
};

type HexapodGlossaryTermProps = {
  term: HexapodGlossaryTermKey;
  children?: React.ReactNode;
  className?: string;
};

export const HexapodGlossaryTerm: React.FC<HexapodGlossaryTermProps> = ({ term, children, className }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <span ref={containerRef} className={`relative inline-flex items-center gap-1 align-baseline ${className ?? ''}`}>
      <span>{children ?? term}</span>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600 transition-colors hover:bg-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
        aria-label={`查看“${term}”解释`}
        title={`查看“${term}”解释`}
      >
        <span className="material-symbols-outlined text-[12px] leading-none">lightbulb</span>
      </button>
      {open ? (
        <span className="absolute left-0 top-[calc(100%+0.45rem)] z-50 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-amber-200 bg-white p-3 shadow-[0_14px_30px_rgba(15,23,42,0.16)]">
          <span className="block text-[11px] font-black uppercase tracking-[0.18em] text-amber-500">知识词汇</span>
          <span className="mt-1 block text-sm font-black text-slate-900">{term}</span>
          <span className="mt-1 block text-xs leading-relaxed text-slate-700">{HEXAPOD_GLOSSARY[term]}</span>
        </span>
      ) : null}
    </span>
  );
};

export const HexapodGlossaryPanel: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between px-6 py-5 text-left transition-colors hover:bg-slate-50"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <span className="material-symbols-outlined text-[22px]">lightbulb</span>
          </div>
          <div>
            <div className="text-xl font-black text-slate-900">本项目词汇表</div>
            <div className="mt-1 text-sm font-medium text-slate-500">把课程里容易卡住的工程词，统一放在这里随时翻看。</div>
          </div>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 transition-all ${open ? 'rotate-180 text-primary' : 'text-slate-400'}`}>
          <span className="material-symbols-outlined text-[22px]">expand_more</span>
        </div>
      </button>

      <div className={`overflow-hidden border-t border-slate-100 bg-slate-50/80 transition-all duration-500 ${open ? 'max-h-[2600px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="grid gap-3 p-6 md:grid-cols-2 xl:grid-cols-3">
          {HEXAPOD_GLOSSARY_ORDER.map((term) => (
            <div key={term} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="font-black text-slate-900">{term}</div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-black text-slate-500">
                  {HEXAPOD_GLOSSARY_STAGE[term]}
                </span>
              </div>
              <div className="mt-2 text-sm leading-relaxed text-slate-600">{HEXAPOD_GLOSSARY[term]}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
