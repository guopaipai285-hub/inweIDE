import React, { useMemo, useState } from 'react';

type ViewKey = 'overview' | 'leg';

function asset(path: string) {
  const base = (import.meta as any).env?.BASE_URL ?? '/';
  return `${base}${path.replace(/^\//, '')}`;
}

type Part = {
  id: string;
  name: string;
  hint: string;
  teachTip?: string;
  markers: Partial<Record<ViewKey, { xPct: number; yPct: number }>>;
};

const VIEW_LABELS: Record<ViewKey, { title: string; subtitle: string; src: string }> = {
  overview: { title: '整体结构', subtitle: '先看“机身上有什么”', src: asset('/hexapod/hexapod_overview_photo.png') },
  leg: { title: '单腿结构', subtitle: '再看“一条腿怎么组成”', src: asset('/hexapod/hexapod_leg_diagram.png') },
};

const PARTS: Part[] = [
  {
    id: 'top_module',
    name: '上位机（手机/屏幕/上层模块）',
    hint: '这张实例图里顶部绑着手机，用来显示/控制（不同套件可能换成开发板或盖板）。',
    teachTip: '提问：为什么需要“上位机”？（显示、调参、远程控制、录像）。',
    markers: { overview: { xPct: 55, yPct: 38 } },
  },
  {
    id: 'controller',
    name: '控制板（大脑）',
    hint: '负责把“走路指令”变成每个舵机的 PWM 信号（可能还需要舵机驱动板）。',
    teachTip: '提问：控制板像人体哪部分？（大脑/脊髓）。',
    markers: { overview: { xPct: 55, yPct: 52 } },
  },
  {
    id: 'battery',
    name: '电池/电源模块（能量）',
    hint: '给舵机供电。舵机启动瞬间电流大，电源要“顶得住”。',
    teachTip: '提问：为什么“舵机一多就容易掉电/重启”？（电流瞬时增大）。',
    markers: { overview: { xPct: 52, yPct: 67 } },
  },
  {
    id: 'hip_servos',
    name: '髋关节舵机（腿根的“方向盘”）',
    hint: '通常装在机身周围一圈（每条腿至少 1 个），决定腿往前后/左右摆。',
    teachTip: '提问：如果这 6 个舵机都坏了，机器人还能走吗？（很难）。',
    markers: { overview: { xPct: 74, yPct: 58 }, leg: { xPct: 79, yPct: 16 } },
  },
  {
    id: 'knee_servo',
    name: '膝关节舵机（抬腿的“电动肌肉”）',
    hint: '让腿抬起/放下。和髋关节一起配合，才能走路更稳。',
    markers: { overview: { xPct: 28, yPct: 68 }, leg: { xPct: 46, yPct: 40 } },
  },
  {
    id: 'ankle_servo',
    name: '踝关节舵机（脚尖角度）',
    hint: '决定脚尖怎么“踩地”。调得好更稳，调不好就容易打滑/抖。',
    markers: { leg: { xPct: 28, yPct: 50 } },
  },
  {
    id: 'leg_segments',
    name: '腿段（大腿/小腿/脚）',
    hint: '三段式像“胯/大腿/小腿”，决定步幅与支撑。',
    teachTip: '提问：腿越长走得越快吗？（不一定：扭矩/稳定性/重量）。',
    markers: { overview: { xPct: 18, yPct: 61 }, leg: { xPct: 54, yPct: 62 } },
  },
  {
    id: 'wire',
    name: '线束（电源线 + 信号线）',
    hint: '把电池、控制板、舵机连起来。线束管理不好会影响可靠性。',
    teachTip: '提问：为什么线要有“余量”又不能太长？',
    markers: { overview: { xPct: 43, yPct: 36 } },
  },
  {
    id: 'foot',
    name: '脚垫/脚尖（与地面接触）',
    hint: '决定防滑与缓冲。材料不同，走路声音和稳定性也不同。',
    markers: { overview: { xPct: 86, yPct: 74 }, leg: { xPct: 60, yPct: 88 } },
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

export const HexapodPartsLab: React.FC = () => {
  const [view, setView] = useState<ViewKey>('overview');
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
            <div className="text-xs font-black text-slate-500">可视化拆解</div>
            <div className="text-lg font-black text-slate-900 mt-1">这台六足机器人由哪些部分组成？</div>
            <div className="text-sm text-slate-600 mt-1">
              先认识“整体模块”，再理解“一条腿怎么组成”。点圆点查看说明。
            </div>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-100 px-3 py-2 text-xs text-amber-900 max-w-xs">
            <div className="font-black mb-1">对照实物</div>
            <div>你这张图片的顶部像是绑了手机；不同套件可能换成开发板/盖板，功能类似。</div>
          </div>
        </div>
      </div>

      <div className="p-4 grid lg:grid-cols-3 gap-4">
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
              <span className="material-symbols-outlined text-[18px] text-primary">psychology</span>
              教师提问脚本
            </div>
            <div className="text-sm text-slate-700 mt-2 leading-relaxed">
              先问“这些像人体哪部分？”（大脑/肌肉/骨骼/神经），再问“少一个模块会怎样？”让学生建立系统思维。
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <div className="font-black text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary">checklist</span>
              这张照片里能找到什么？
            </div>
            <ul className="mt-2 space-y-1 text-sm text-slate-700 list-disc pl-5">
              <li>顶部绑着的设备（可能是手机/上位机）</li>
              <li>机身中间的控制模块（通常在上层或内部）</li>
              <li>底部/侧边的电池盒与电源开关</li>
              <li>每条腿上的舵机与支架（看起来至少 2 个/腿）</li>
              <li>线束走线（有没有被腿勾到的风险）</li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
            <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between">
              <div className="font-black text-slate-900">
                {VIEW_LABELS[view].title}{' '}
                <span className="text-slate-400 font-bold text-sm">· {VIEW_LABELS[view].subtitle}</span>
              </div>
              <div className="text-xs text-slate-500 font-bold">点击圆点查看说明</div>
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

          <div className="mt-4 grid md:grid-cols-2 gap-3">
            {PARTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePartId(p.id)}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  activePartId === p.id ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="font-black text-slate-900">{p.name}</div>
                <div className="text-sm text-slate-700 mt-1 leading-relaxed">{p.hint}</div>
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-2xl bg-slate-900 border border-slate-700 p-4 text-white">
            <div className="text-xs text-slate-300">当前选中</div>
            <div className="text-lg font-black mt-1">{activePart.name}</div>
            <div className="text-sm text-slate-200 mt-2 leading-relaxed">{activePart.hint}</div>
            {activePart.teachTip ? (
              <div className="mt-3 rounded-xl bg-cyan-500/10 border border-cyan-400/20 p-3 text-sm text-cyan-100">
                <span className="font-black">课堂提问：</span>
                {activePart.teachTip}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
