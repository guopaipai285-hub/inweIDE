import React, { useMemo, useState } from 'react';

type ViewKey = 'top' | 'front' | 'side' | 'section' | 'board';

type Part = {
  id: string;
  name: string;
  hint: string;
  safety?: string;
  markers: Partial<Record<ViewKey, { xPct: number; yPct: number }>>;
};

const VIEW_LABELS: Record<ViewKey, { title: string; subtitle: string; src: string }> = {
  top: { title: '顶视图', subtitle: '从上往下看', src: '/phone-teardown/phone_top.svg' },
  front: { title: '正视图', subtitle: '从前往后看', src: '/phone-teardown/phone_front.svg' },
  side: { title: '侧视图', subtitle: '从侧面看厚度', src: '/phone-teardown/phone_side.svg' },
  section: { title: '剖面图', subtitle: '打开外壳后的层次', src: '/phone-teardown/phone_section.svg' },
  board: { title: '示范摆放图', subtitle: '黑色卡纸上摆放并标注', src: '/phone-teardown/phone_parts_board.svg' },
};

const PARTS: Part[] = [
  {
    id: 'handset',
    name: '听筒（手柄）',
    hint: '里面通常有：扬声器（听）+ 麦克风（说）。',
    markers: { top: { xPct: 50, yPct: 20 }, side: { xPct: 55, yPct: 30 }, board: { xPct: 20, yPct: 20 } },
  },
  {
    id: 'hook_switch',
    name: '叉簧开关（按压开关）',
    hint: '放下听筒会压下它；拿起听筒就弹起。',
    markers: { top: { xPct: 50, yPct: 32 }, section: { xPct: 50, yPct: 40 }, board: { xPct: 42, yPct: 22 } },
  },
  {
    id: 'keypad',
    name: '键盘（按键/按键膜）',
    hint: '你按的其实是“导电胶/薄膜”，按下去接通电路。',
    markers: { top: { xPct: 50, yPct: 55 }, front: { xPct: 50, yPct: 62 }, board: { xPct: 20, yPct: 55 } },
  },
  {
    id: 'main_pcb',
    name: '主电路板（PCB）',
    hint: '电话机的“大脑”：拨号、信号处理、铃声控制都在这。',
    markers: { section: { xPct: 55, yPct: 60 }, board: { xPct: 58, yPct: 55 } },
  },
  {
    id: 'ringer',
    name: '铃声器件（扬声器/蜂鸣器/铃铛）',
    hint: '来电时发出“铃声”。不同型号结构不同。',
    markers: { section: { xPct: 20, yPct: 70 }, board: { xPct: 80, yPct: 20 } },
  },
  {
    id: 'rj11',
    name: '电话线接口（RJ11）',
    hint: '连接外部电话线。',
    safety: '安全：拆解前务必拔掉电话线；课堂上建议使用“断线无接入”的电话机。',
    markers: { side: { xPct: 78, yPct: 72 }, section: { xPct: 80, yPct: 76 }, board: { xPct: 80, yPct: 55 } },
  },
  {
    id: 'cord',
    name: '手柄卷线（听筒线）',
    hint: '连接听筒与机身（说/听的信号）。',
    markers: { top: { xPct: 80, yPct: 33 }, side: { xPct: 82, yPct: 40 }, board: { xPct: 58, yPct: 20 } },
  },
];

const Marker: React.FC<{ xPct: number; yPct: number; active: boolean; label: string; onClick: () => void }> = ({
  xPct,
  yPct,
  active,
  label,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-black shadow-lg ${
      active ? 'bg-primary text-white border-white/60' : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
    }`}
    style={{ left: `${xPct}%`, top: `${yPct}%` }}
    aria-label={label}
    title={label}
  >
    {label}
  </button>
);

export const PhoneTeardownLab: React.FC = () => {
  const [view, setView] = useState<ViewKey>('board');
  const [activePartId, setActivePartId] = useState(PARTS[0].id);

  const activePart = useMemo(() => PARTS.find((p) => p.id === activePartId)!, [activePartId]);

  const viewParts = useMemo(
    () =>
      PARTS.filter((p) => p.markers[view]).map((p, idx) => ({
        p,
        idx: idx + 1,
      })),
    [view],
  );

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-black text-slate-500">动手实验（单独课程）</div>
            <div className="text-lg font-black text-slate-900 mt-1">座机拆解：三视图 + 剖面 + 零件标注</div>
            <div className="text-sm text-slate-600 mt-1">
              目标：把拆下来的零件按顺序摆在黑色卡纸上，标出位置与名称，再尝试逆向组装。
            </div>
          </div>
          <div className="rounded-xl bg-rose-50 border border-rose-100 px-3 py-2 text-xs text-rose-900 max-w-xs">
            <div className="font-black mb-1">安全提醒</div>
            <div>课堂拆解前请拔掉电话线/电源（如有），并由老师统一保管螺丝刀。</div>
          </div>
        </div>
      </div>

      <div className="p-4 grid lg:grid-cols-3 gap-4">
        {/* Left: view selector */}
        <div className="lg:col-span-1 flex flex-col gap-2">
          {(Object.keys(VIEW_LABELS) as ViewKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setView(k)}
              className={`rounded-2xl border p-3 text-left transition-colors ${
                view === k ? 'bg-primary/5 border-primary/20' : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="text-xs font-black text-slate-500">{VIEW_LABELS[k].subtitle}</div>
              <div className="text-sm font-black text-slate-900">{VIEW_LABELS[k].title}</div>
            </button>
          ))}

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 mt-2">
            <div className="font-black text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary">print</span>
              打印建议
            </div>
            <div className="text-sm text-slate-700 mt-2 leading-relaxed">
              选择“示范摆放图”，浏览器打印本页（A4 横向）。学生把零件摆在黑色卡纸上，再对照编号贴标签。
            </div>
          </div>
        </div>

        {/* Center: image with markers */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
            <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between">
              <div className="font-black text-slate-900">
                {VIEW_LABELS[view].title} <span className="text-slate-400 font-bold text-sm">· {VIEW_LABELS[view].subtitle}</span>
              </div>
              <div className="text-xs text-slate-500 font-bold">点击圆点查看零件说明</div>
            </div>
            <div className="relative">
              <img src={VIEW_LABELS[view].src} alt={VIEW_LABELS[view].title} className="w-full block" />
              {viewParts.map(({ p, idx }) => {
                const marker = p.markers[view]!;
                return (
                  <Marker
                    key={`${view}-${p.id}`}
                    xPct={marker.xPct}
                    yPct={marker.yPct}
                    active={activePartId === p.id}
                    label={String(idx)}
                    onClick={() => setActivePartId(p.id)}
                  />
                );
              })}
            </div>
          </div>

          {/* Parts list */}
          <div className="mt-4 grid md:grid-cols-2 gap-3">
            {PARTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePartId(p.id)}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  activePartId === p.id ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="font-black text-slate-900">{p.name}</div>
                <div className="text-sm text-slate-700 mt-1 leading-relaxed">{p.hint}</div>
                {p.safety ? <div className="text-xs text-rose-700 font-bold mt-2">{p.safety}</div> : null}
              </button>
            ))}
          </div>

          {/* Active part detail */}
          <div className="mt-4 rounded-2xl bg-slate-900 border border-slate-700 p-4 text-white">
            <div className="text-xs text-slate-300">当前选中</div>
            <div className="text-lg font-black mt-1">{activePart.name}</div>
            <div className="text-sm text-slate-200 mt-2 leading-relaxed">{activePart.hint}</div>
            {activePart.safety ? (
              <div className="mt-3 rounded-xl bg-rose-500/10 border border-rose-400/20 p-3 text-sm text-rose-100">
                {activePart.safety}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

