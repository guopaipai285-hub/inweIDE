import React, { useMemo, useState } from 'react';

type ViewKey = 'external' | 'exploded' | 'section' | 'board';

function asset(path: string) {
  const base = (import.meta as any).env?.BASE_URL ?? '/';
  return `${base}${path.replace(/^\//, '')}`;
}

type Part = {
  id: string;
  name: string;
  hint: string;
  safety?: string;
  markers: Partial<Record<ViewKey, { xPct: number; yPct: number }>>;
};

const VIEW_LABELS: Record<ViewKey, { title: string; subtitle: string; src: string }> = {
  // 优先使用你提供的两张图片（请放到 public/servo-teardown 下，文件名如下）
  // - 外观图：servo_external.png
  // - 爆炸图：servo_exploded.png
  // 如果图片不存在，会自动回退到我们生成的 svg。
  external: { title: '外观图', subtitle: '先认识能看到的部分', src: asset('/servo-teardown/servo_external.png') },
  exploded: { title: '爆炸图', subtitle: '拆开后有哪些东西', src: asset('/servo-teardown/servo_exploded.png') },
  section: { title: '剖面图', subtitle: '从侧面切开看内部', src: asset('/servo-teardown/servo_section_ds3235.svg') },
  board: { title: '摆放示范', subtitle: '黑卡纸上摆放并标注', src: asset('/servo-teardown/servo_parts_board_photo.jpg') },
};

const FALLBACK_VIEW_SVGS: Record<ViewKey, string> = {
  external: asset('/servo-teardown/servo_external.svg'),
  exploded: asset('/servo-teardown/servo_exploded.svg'),
  section: asset('/servo-teardown/servo_section_ds3235.svg'),
  board: asset('/servo-teardown/servo_parts_board_ds3235.svg'),
};

const PARTS: Part[] = [
  {
    id: 'horn',
    name: '舵盘（舵臂 / Horn）',
    hint: '装在输出轴上，负责把“旋转”变成“推/拉”。',
    markers: { external: { xPct: 64, yPct: 30 }, exploded: { xPct: 26, yPct: 18 }, board: { xPct: 66, yPct: 46 } },
  },
  {
    id: 'output_shaft',
    name: '输出轴（齿轮输出）',
    hint: '所有齿轮最后把力量传到这里。',
    markers: { external: { xPct: 57, yPct: 28 }, section: { xPct: 56, yPct: 26 } },
  },
  {
    id: 'top_cover',
    name: '上盖（齿轮箱盖）',
    hint: '保护齿轮组；拆装时注意小螺丝别丢。',
    safety: '安全：齿轮很小，建议用分格盒收纳；不要硬撬，避免崩齿。',
    markers: { external: { xPct: 44, yPct: 34 }, exploded: { xPct: 28, yPct: 30 }, board: { xPct: 72, yPct: 28 } },
  },
  {
    id: 'gear_set',
    name: '齿轮组（减速箱）',
    hint: '把电机高速小力 → 变成低速大力（更有劲）。',
    markers: { exploded: { xPct: 51, yPct: 52 }, section: { xPct: 56, yPct: 36 }, board: { xPct: 80, yPct: 48 } },
  },
  {
    id: 'motor',
    name: '直流电机（Motor）',
    hint: '负责“转起来”，但力比较小，需要齿轮帮忙。',
    markers: { exploded: { xPct: 76, yPct: 52 }, section: { xPct: 36, yPct: 67 }, board: { xPct: 62, yPct: 83 } },
  },
  {
    id: 'pcb',
    name: '控制电路板（PCB）',
    hint: '把 PWM 信号“听懂”，并控制电机转到目标角度。',
    markers: { exploded: { xPct: 72, yPct: 80 }, section: { xPct: 66, yPct: 67 }, board: { xPct: 62, yPct: 83 } },
  },
  {
    id: 'pot',
    name: '电位器（位置反馈）',
    hint: '告诉舵机“现在转到哪里了”。没有它，舵机很难停准。',
    markers: { exploded: { xPct: 88, yPct: 30 }, section: { xPct: 80, yPct: 50 }, board: { xPct: 55, yPct: 83 } },
  },
  {
    id: 'case',
    name: '下壳（外壳/固定耳）',
    hint: '把所有东西固定住，方便装到机器人身上。',
    markers: { external: { xPct: 42, yPct: 62 }, exploded: { xPct: 30, yPct: 88 }, board: { xPct: 70, yPct: 26 } },
  },
  {
    id: 'cable',
    name: '三线（信号/电源/地）',
    hint: '通常：红=电源，棕/黑=地，橙/黄=信号（不同品牌可能略不同）。',
    safety: '安全：插拔时捏住插头，不要拉扯线材。',
    markers: { external: { xPct: 80, yPct: 72 }, section: { xPct: 45, yPct: 84 }, board: { xPct: 50, yPct: 92 } },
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

export const ServoTeardownLab: React.FC = () => {
  const [view, setView] = useState<ViewKey>('exploded');
  const [activePartId, setActivePartId] = useState(PARTS[0].id);
  const [assetVersion] = useState(() => Date.now());

  const withV = (src: string, v = assetVersion) => `${src}${src.includes('?') ? '&' : '?'}v=${v}`;

  const [imgSrcByView, setImgSrcByView] = useState<Record<ViewKey, string>>(() => ({
    external: withV(VIEW_LABELS.external.src),
    exploded: withV(VIEW_LABELS.exploded.src),
    section: withV(VIEW_LABELS.section.src),
    board: withV(VIEW_LABELS.board.src),
  }));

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
            <div className="text-xs font-black text-slate-500">动手实验</div>
            <div className="text-lg font-black text-slate-900 mt-1">舵机拆解：外观 → 爆炸图 → 剖面 → 复原</div>
            <div className="text-sm text-slate-600 mt-1">
              目标：拆下零件摆在黑色卡纸上，标出名称与位置，再逆向装回去（先装齿轮，再合上盖）。
            </div>
          </div>
          <div className="rounded-xl bg-rose-50 border border-rose-100 px-3 py-2 text-xs text-rose-900 max-w-xs">
            <div className="font-black mb-1">安全提醒</div>
            <div>螺丝与齿轮很小，务必用分格盒收纳；不要在通电状态拆装。</div>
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
              <span className="material-symbols-outlined text-[18px] text-primary">task_alt</span>
              教师提示（节奏）
            </div>
            <div className="text-sm text-slate-700 mt-2 leading-relaxed">
              先让学生“找得到”这些部件（外观/爆炸图），再讲“为什么能停在角度”（电位器反馈）。
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
            <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between">
              <div className="font-black text-slate-900">
                {VIEW_LABELS[view].title}{' '}
                <span className="text-slate-400 font-bold text-sm">· {VIEW_LABELS[view].subtitle}</span>
              </div>
              <div className="text-xs text-slate-500 font-bold">点击圆点查看零件说明</div>
            </div>
            <div className="relative">
              <img
                src={imgSrcByView[view]}
                alt={VIEW_LABELS[view].title}
                className="w-full block"
                onError={() => {
                  const fallback = FALLBACK_VIEW_SVGS[view];
                  const fallbackWithV = withV(fallback);
                  setImgSrcByView((prev) => (prev[view] === fallbackWithV ? prev : { ...prev, [view]: fallbackWithV }));
                }}
              />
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
                  activePartId === p.id ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="font-black text-slate-900">{p.name}</div>
                <div className="text-sm text-slate-700 mt-1 leading-relaxed">{p.hint}</div>
                {p.safety ? <div className="text-xs text-rose-700 font-bold mt-2">{p.safety}</div> : null}
              </button>
            ))}
          </div>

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
