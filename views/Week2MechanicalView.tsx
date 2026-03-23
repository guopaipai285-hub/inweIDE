import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { HexapodGlossaryTerm } from '../components/HexapodGlossary';
import { HumanLegDoFHook } from '../components/week2/HumanLegDoFHook';
import { LegThreeSegmentViz } from '../components/week2/LegThreeSegmentViz';
import { ServoTeardownLab } from '../components/week2/ServoTeardownLab';
import { HexapodPartsLab } from '../components/week2/HexapodPartsLab';
import { SaveableTextArea } from '../components/SaveableTextArea';
import { InPageExternalViewer, useInPageExternalViewer } from '../components/course/InPageExternalViewer';
import { HEXAPOD_THEME } from '../components/hexapodTheme';
import { LessonCompleteButton, LessonFrame } from '../components/LessonUI';
import { useLocalStorageState } from '../storage';

type ExternalLink = { title: string; url: string; note?: string };

type StandardRef = {
  id: string;
  title: string;
  publisher: string;
  year: string;
  url: string;
  excerpt: string;
  matchLabel: string;
};

type KnowledgePoint = {
  id: string;
  title: string;
  summary: string;
  whyItMatters: string;
  misconceptions?: string[];
  activities: string[];
  checks: string[];
  standards: string[];
  links?: ExternalLink[];
};

const STANDARDS: Record<string, StandardRef> = {
  sh_it_outline: {
    id: 'sh_it_outline',
    title: '上海市中小学信息科技课程指导纲要（修订稿）',
    publisher: '上海市（课程指导文件）',
    year: '（公开版本）',
    url: 'https://vipisec.pkuschool.edu.cn/UploadFiles/Content/File/2018/8/6/9b98912d69c14cf8a11e295e23f7c8ab.pdf',
    excerpt: '“包括多媒体、图形、机器人、传感器等信息处理和加工工具”。',
    matchLabel: '机器人/传感器工具',
  },
  cn_it_2022: {
    id: 'cn_it_2022',
    title: '义务教育信息科技课程标准（2022年版）',
    publisher: '教育部',
    year: '2022',
    url: 'https://mzszjy.lsnu.edu.cn/info/1020/1121.htm',
    excerpt: '“运用…说明在系统中…过程与控制”。',
    matchLabel: '过程与控制、系统理解',
  },
};

// 外部资源：尽量使用国内网站/哔哩哔哩，便于课堂访问与投屏
const CN_LINKS: ExternalLink[] = [
  {
    title: 'B站：SG90 舵机 PWM 控制（示例）',
    url: 'https://www.bilibili.com/video/BV1nV411i7Nj/',
    note: '适合用来观察“脉冲宽度变化 → 舵机角度变化”。',
  },
  {
    title: 'B站：MG996R 舵机 PWM 控制（示例）',
    url: 'https://www.bilibili.com/video/BV1TG411V7p9/',
    note: '可投屏给学生看“1ms/1.5ms/2ms”的直观效果。',
  },
  {
    title: '百度经验：舵机 PWM 控制（入门）',
    url: 'https://jingyan.baidu.com/article/0f5fb099f491116d8334ea61.html',
    note: '文字版入门解释，适合老师备课用。',
  },
  {
    title: 'B站：18 自由度六足（miniHexa 18-DOF）',
    url: 'https://www.bilibili.com/video/BV1nVafzhEeM/',
    note: '用于观察“18 个舵机/关节”在机身周围的布局。',
  },
  {
    title: '百度健康：昆虫足节（基节/股节/胫节等）',
    url: 'https://www.baidu.com/bh/dict/ydxx_5856389943931511037',
    note: '把“基节/股节/胫节”放回生物学语境理解。',
  },
  {
    title: '百度百科：舵机（结构与用途）',
    url: 'https://baike.baidu.com/item/%E8%88%B5%E6%9C%BA',
    note: '用于老师备课：舵机是什么、一般由哪些部分组成。',
  },
];

const Chip: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}> = ({
  children,
  className,
  onClick,
}) => {
  const clickable = Boolean(onClick);
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
        clickable ? 'cursor-pointer hover:brightness-95 active:brightness-90' : 'cursor-default'
      } ${className ?? ''}`}
    >
      {children}
      {clickable && <span className="material-symbols-outlined text-[14px]">open_in_new</span>}
    </button>
  );
};

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  onClose,
  children,
}) => {
  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <div className="font-black text-slate-900">{title}</div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-slate-700">close</span>
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
};

const StandardModal: React.FC<{ standard: StandardRef; onClose: () => void }> = ({ standard, onClose }) => {
  return (
    <Modal title="课程标准匹配" onClose={onClose}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Chip className={`${HEXAPOD_THEME.chips.neutral} border border-[#cad3d8]`}>
            {standard.publisher} · {standard.year}
          </Chip>
          <Chip className={`${HEXAPOD_THEME.chips.focus} border border-[#c8d3ca]`}>{standard.matchLabel}</Chip>
        </div>
        <div className="rounded-xl bg-[#e4eaed] border border-[#cbd5da] p-3 text-sm text-slate-700 leading-relaxed">
          <div className="text-xs font-bold text-slate-500 mb-1">摘录（短句）</div>
          <div className="italic">{standard.excerpt}</div>
        </div>
        <a
          href={standard.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-primary font-bold hover:underline"
        >
          <span className="material-symbols-outlined text-[18px]">link</span>
          打开来源
        </a>
        <div className="text-xs text-slate-500">
          说明：页面内用“匹配标签”把知识点与课程标准的相关表述对应起来，方便教师快速对照。
        </div>
      </div>
    </Modal>
  );
};

const KnowledgePointCard: React.FC<{
  point: KnowledgePoint;
  onOpenStandard: (id: string) => void;
}> = ({ point, onOpenStandard }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-slate-50"
      >
        <div>
          <div className="font-black text-slate-900">{point.title}</div>
          <div className="text-sm text-slate-600 mt-1">{point.summary}</div>
        </div>
        <span className="material-symbols-outlined text-slate-500 mt-0.5">
          {open ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-4">
          <div className={`rounded-xl p-3 ${HEXAPOD_THEME.surfaces.knowledge}`}>
            <div className="text-xs font-black text-slate-600 mb-1">为什么重要</div>
            <div className="text-sm text-slate-900">{point.whyItMatters}</div>
          </div>

          {point.standards?.length ? (
            <details className="rounded-xl bg-[#e4e9ed] border border-[#ccd4d9] p-3">
              <summary className="cursor-pointer select-none text-xs font-black text-slate-800">
                课程标准对照（老师备课用 · 只在需要时展开）
              </summary>
              <div className="mt-2 flex flex-wrap gap-2">
                {point.standards.map((sid) => {
                  const s = STANDARDS[sid];
                  return (
                    <Chip
                      key={sid}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenStandard(sid);
                      }}
                      className="bg-slate-100 text-slate-700 border border-slate-200"
                    >
                      标准：{s?.publisher ?? sid}
                    </Chip>
                  );
                })}
              </div>
              <div className="text-[11px] text-slate-500 mt-2">提示：课堂上更建议用“记忆点 + 小任务”推进，标准用于老师对照。</div>
            </details>
          ) : null}

          {point.misconceptions?.length ? (
            <div className="rounded-xl bg-rose-50 border border-rose-100 p-3">
              <div className="text-xs font-black text-rose-700 mb-2">常见误解（纠错点）</div>
              <ul className="list-disc pl-5 text-sm text-rose-900 space-y-1">
                {point.misconceptions.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="grid md:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#e3ebe4] border border-[#cad5ca] p-3">
              <div className="text-xs font-black text-slate-600 mb-2">课堂活动</div>
              <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                {point.activities.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-[#e7e1e8] border border-[#d2c6d1] p-3">
              <div className="text-xs font-black text-slate-600 mb-2">快速检测</div>
              <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                {point.checks.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          {point.links?.length ? (
            <div className="rounded-xl bg-white border border-slate-200 p-3">
              <div className="text-xs font-black text-slate-700 mb-2">外部解释/延伸阅读</div>
              <ul className="space-y-2">
                {point.links.map((l) => (
                  <li key={l.url} className="text-sm">
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-800 font-bold hover:text-primary hover:underline"
                    >
                      {l.title}
                    </a>
                    {l.note ? <span className="text-slate-500"> · {l.note}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

const DoFCalculator: React.FC = () => {
  const [legs, setLegs] = useState(6);
  const [jointsPerLeg, setJointsPerLeg] = useState(3);
  const total = useMemo(() => legs * jointsPerLeg, [legs, jointsPerLeg]);

  return (
    <div className="rounded-2xl bg-slate-900 border border-slate-700 p-4 text-white">
      <div className="flex items-center justify-between mb-3">
        <div className="font-black">DOF 计算器</div>
        <Chip className="bg-white/10 text-white">交互练习</Chip>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-800 p-3">
          <div className="text-xs text-slate-300 mb-2">腿的数量</div>
          <input
            type="range"
            min={2}
            max={8}
            value={legs}
            onChange={(e) => setLegs(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1">
            <span>2</span>
            <span className="font-bold text-white">{legs}</span>
            <span>8</span>
          </div>
        </div>
        <div className="rounded-xl bg-slate-800 p-3">
          <div className="text-xs text-slate-300 mb-2">每条腿关节数</div>
          <input
            type="range"
            min={1}
            max={4}
            value={jointsPerLeg}
            onChange={(e) => setJointsPerLeg(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1">
            <span>1</span>
            <span className="font-bold text-white">{jointsPerLeg}</span>
            <span>4</span>
          </div>
        </div>
      </div>
      <div className="mt-3 rounded-xl bg-slate-800 p-3 flex items-center justify-between">
        <div className="text-sm text-slate-200">
          总自由度（近似） = <span className="font-black">{legs}</span> × <span className="font-black">{jointsPerLeg}</span>
        </div>
        <div className="text-lg font-black text-cyan-300">{total} DOF</div>
      </div>
      <div className="text-[11px] text-slate-400 mt-2">
        提示：DOF 是“能独立改变的运动方向/参数”的数量。机器人腿越多、关节越多，控制越复杂。
      </div>
    </div>
  );
};

const PWMSignalExplorer: React.FC = () => {
  const [pulseUs, setPulseUs] = useState(1500); // microseconds
  const periodUs = 20000; // 50Hz
  const duty = Math.round((pulseUs / periodUs) * 1000) / 10;
  const angle = Math.round(((pulseUs - 1000) / 1000) * 180);

  const width = 320;
  const height = 80;
  const highWidth = Math.max(10, Math.min(width - 10, Math.round((pulseUs / periodUs) * width)));

  // Zoomed view: show only the high pulse part on a magnified time scale for readability.
  // 0–2.5ms covers the common servo control range (≈ 1–2ms) with some margin.
  const zoomUs = 2500;
  const zoomHeight = 64;
  const zoomHighWidth = Math.max(12, Math.min(width - 10, Math.round((pulseUs / zoomUs) * width)));

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="font-black text-slate-900"><HexapodGlossaryTerm term="PWM" />（舵机脉冲宽度）可视化</div>
        <Chip className="bg-indigo-50 text-indigo-700">交互解释</Chip>
      </div>

      <div className="rounded-xl bg-slate-900 border border-slate-700 p-3 overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
          <rect x="0" y="0" width={width} height={height} rx="10" fill="#0f172a" />
          <rect x="0" y="18" width={highWidth} height={height - 36} rx="6" fill="#22d3ee" opacity="0.95" style={{ transition: 'width 200ms ease' }} />
          <path d={`M${highWidth} 18 H${width}`} stroke="#334155" strokeWidth="2" fill="none" />
          <text x="10" y="18" fill="#e2e8f0" fontSize="10">
            高电平脉冲：{pulseUs}μs
          </text>
          <text x="10" y={height - 8} fill="#94a3b8" fontSize="10">
            周期：{periodUs / 1000}ms（50Hz）
          </text>
        </svg>
      </div>

      <div className={`mt-2 rounded-xl p-3 ${HEXAPOD_THEME.surfaces.task}`}>
        <div className="flex items-center justify-between">
          <div className="text-xs font-black text-slate-700 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-indigo-600">zoom_in</span>
            放大视图（更容易看出宽度变化）
          </div>
          <div className="text-[11px] text-slate-500">时间轴：0–{zoomUs / 1000}ms（示意放大）</div>
        </div>
        <div className="mt-2 rounded-xl bg-slate-900 border border-slate-700 p-2 overflow-hidden">
          <svg viewBox={`0 0 ${width} ${zoomHeight}`} className="w-full">
            <rect x="0" y="0" width={width} height={zoomHeight} rx="10" fill="#0f172a" />
            <rect x="0" y="14" width={zoomHighWidth} height={zoomHeight - 28} rx="8" fill="#a78bfa" opacity="0.95" style={{ transition: 'width 200ms ease' }} />
            {/* reference ticks */}
            {[
              { us: 1000, label: '1.0ms' },
              { us: 1500, label: '1.5ms' },
              { us: 2000, label: '2.0ms' },
            ].map((t) => {
              const x = Math.round((t.us / zoomUs) * width);
              return (
                <g key={t.us}>
                  <path d={`M${x} 10 V${zoomHeight - 10}`} stroke="#334155" strokeWidth="1" />
                  <text x={Math.min(width - 10, Math.max(10, x))} y={zoomHeight - 6} fill="#94a3b8" fontSize="10" textAnchor="middle">
                    {t.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="text-[12px] text-slate-600 mt-2 leading-snug">
          说明：真实舵机控制通常是 <span className="font-black text-slate-900">50Hz</span>（每 20ms 发一次），
          但决定角度的是这 20ms 里那段 <span className="font-black text-slate-900">1–2ms 的高电平宽度</span>，
          所以在“完整周期”里看起来会比较窄。
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-sm text-slate-700 mb-1">
          <span>脉冲宽度</span>
          <span className="font-black text-slate-900">{pulseUs}μs</span>
        </div>
        <input
          type="range"
          min={900}
          max={2100}
          step={10}
          value={pulseUs}
          onChange={(e) => setPulseUs(Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-[11px] text-slate-500 mt-1">
          <span>≈ 1.0ms</span>
          <span>≈ 1.5ms（中位）</span>
          <span>≈ 2.0ms</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-2 mt-3">
        <div className="rounded-xl bg-[#e7e2e8] border border-[#d1c6d1] p-3">
          <div className="text-xs font-black text-slate-500">占空比（参考）</div>
          <div className="text-lg font-black text-slate-900">{duty}%</div>
        </div>
        <div className="rounded-xl bg-[#e3ebe4] border border-[#cad5ca] p-3">
          <div className="text-xs font-black text-slate-500">角度（示意）</div>
          <div className="text-lg font-black text-slate-900">{Math.max(0, Math.min(180, angle))}°</div>
        </div>
        <div className="rounded-xl bg-amber-50 border border-amber-100 p-3">
          <div className="text-xs font-black text-amber-700">关键提醒</div>
          <div className="text-[12px] text-amber-900 leading-snug">
            舵机更看重“脉冲宽度”，不是我们常说的 LED 调光那种“占空比”概念。
          </div>
        </div>
      </div>
    </div>
  );
};

const TorqueCalculator: React.FC = () => {
  const [massG, setMassG] = useState(150); // grams
  const [armCm, setArmCm] = useState(6); // cm
  const torqueKgCm = useMemo(() => (massG / 1000) * armCm, [massG, armCm]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="font-black text-slate-900"><HexapodGlossaryTerm term="扭矩" />（<HexapodGlossaryTerm term="力臂" />）小实验</div>
        <Chip className="bg-emerald-50 text-emerald-700">交互计算</Chip>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#efe5d9] border border-[#d8c8b6] p-3">
          <div className="text-sm text-slate-700 mb-1 flex items-center justify-between">
            <span>负载质量</span>
            <span className="font-black text-slate-900">{massG}g</span>
          </div>
          <input
            type="range"
            min={50}
            max={400}
            step={10}
            value={massG}
            onChange={(e) => setMassG(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-[11px] text-slate-500 mt-1">
            <span>50g</span>
            <span>400g</span>
          </div>
        </div>
        <div className="rounded-xl bg-[#e4eaed] border border-[#cad4d9] p-3">
          <div className="text-sm text-slate-700 mb-1 flex items-center justify-between">
            <span>力臂长度</span>
            <span className="font-black text-slate-900">{armCm}cm</span>
          </div>
          <input
            type="range"
            min={3}
            max={12}
            step={1}
            value={armCm}
            onChange={(e) => setArmCm(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-[11px] text-slate-500 mt-1">
            <span>3cm</span>
            <span>12cm</span>
          </div>
        </div>
      </div>
      <div className="mt-3 rounded-xl bg-emerald-50 border border-emerald-100 p-3 flex items-center justify-between">
        <div className="text-sm text-emerald-900">
          估算扭矩（kg·cm）= (质量 kg) × (力臂 cm)
        </div>
        <div className="text-lg font-black text-emerald-700">{torqueKgCm.toFixed(2)} kg·cm</div>
      </div>
      <div className="text-[11px] text-slate-500 mt-2">
        提示：力臂越长，同样重量需要更大扭矩；这就是“腿越长越难抬”的工程直觉。
      </div>
    </div>
  );
};

const QuickQuiz: React.FC = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const correct = 'B';
  const feedback =
    selected === null
      ? null
      : selected === correct
        ? { tone: 'ok', text: '正确：DOF 描述的是“独立运动参数/方向”的数量。' }
        : { tone: 'bad', text: '再想想：DOF 不是“速度”，也不是“电机数量”的同义词。' };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="font-black text-slate-900">快问快答</div>
        <Chip className="bg-slate-100 text-slate-700">1分钟</Chip>
      </div>
      <div className="text-sm text-slate-700 mt-2">问题：一个机器人“自由度（DOF）”最接近的含义是？</div>
      <div className="grid md:grid-cols-2 gap-2 mt-3">
        {[
          { k: 'A', t: '机器人走得有多快' },
          { k: 'B', t: '能独立改变的运动方向/参数数量' },
          { k: 'C', t: '机器人一共有多少电机' },
          { k: 'D', t: '电池容量大小' },
        ].map((o) => (
          <button
            key={o.k}
            type="button"
            onClick={() => setSelected(o.k)}
            className={`rounded-xl border p-3 text-left transition-colors ${
              selected === o.k ? 'border-primary bg-primary/5' : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-xs font-black text-slate-500">{o.k}</div>
            <div className="text-sm font-bold text-slate-900">{o.t}</div>
          </button>
        ))}
      </div>
      {feedback && (
        <div
          className={`mt-3 rounded-xl p-3 text-sm border ${
            feedback.tone === 'ok'
              ? 'bg-emerald-50 border-emerald-100 text-emerald-900'
              : 'bg-rose-50 border-rose-100 text-rose-900'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
};

const LessonHeader: React.FC<{
  label: string;
  title: string;
  subtitle: string;
  gradient: string;
  id: string;
  locked: boolean;
}> = ({ label, title, subtitle, gradient, id, locked }) => {
  return (
    <div id={id} className={`scroll-mt-32 rounded-2xl p-3 text-white ${gradient} ${locked ? 'opacity-60' : ''}`}>
      <div className="flex items-center gap-3">
        <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold">{label}</span>
        <div className="flex flex-col">
          <span className="font-black text-base md:text-lg leading-snug">{title}</span>
          <span className="text-white/90 text-sm font-semibold">{subtitle}</span>
        </div>
      </div>
    </div>
  );
};

export const Week2MechanicalView: React.FC<{
  storageKeyPrefix: string;
  onBackToWeek1: () => void;
  onOpenIDE: () => void;
  onGoToWeek3?: () => void;
  onExportLocalData?: () => void;
  week3Unlocked?: boolean;
  lessonsCompleted: number[];
  onCompleteLesson: (lesson: 1 | 2 | 3 | 4) => void;
  getSubmission: (lesson: 1 | 2 | 3 | 4, fieldId: string) => string;
  onSubmitText: (lesson: 1 | 2 | 3 | 4, fieldId: string, value: string) => void;
  canCompleteLesson: (lesson: 1 | 2 | 3 | 4) => boolean;
  getBlockReason: (lesson: 1 | 2 | 3 | 4) => string;
}> = ({
  storageKeyPrefix,
  onBackToWeek1,
  onOpenIDE,
  onGoToWeek3,
  onExportLocalData,
  week3Unlocked,
  lessonsCompleted,
  onCompleteLesson,
  getSubmission,
  onSubmitText,
  canCompleteLesson,
  getBlockReason,
}) => {
  const { viewer, closeViewer, handleExternalLinkCapture } = useInPageExternalViewer();
  const [activeStandardId, setActiveStandardId] = useState<string | null>(null);
  const isLessonCompleted = (lesson: 1 | 2 | 3 | 4) => lessonsCompleted.includes(lesson);
  const isLessonUnlocked = (lesson: 1 | 2 | 3 | 4) => (lesson === 1 ? true : isLessonCompleted((lesson - 1) as any));

  const ImageSubmitCard: React.FC<{
    id: string;
    label: string;
    savedValue: string;
    onSubmit: (dataUrl: string) => void;
  }> = ({ id, label, savedValue, onSubmit }) => {
    const inputId = `${id}_file`;
    const looksLikeImage =
      savedValue.startsWith('data:image/') ||
      savedValue.startsWith('blob:') ||
      savedValue.endsWith('.png') ||
      savedValue.endsWith('.jpg') ||
      savedValue.endsWith('.jpeg') ||
      savedValue.endsWith('.webp') ||
      savedValue.endsWith('.gif');

    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-[260px]">
            <div className="font-black text-slate-900 text-lg">{label}</div>
            <div className="text-sm text-slate-600 mt-1">上传你拆解后摆在黑卡纸上的照片（带标注更好）。</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => document.getElementById(inputId)?.click()}
              className="rounded-xl px-3 py-2 text-xs font-black bg-primary text-white hover:bg-primary-dark flex items-center gap-2"
              title="上传图片"
            >
              <span className="material-symbols-outlined text-[18px]">upload</span>
              上传图片
            </button>
            <input
              id={inputId}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (!file.type.startsWith('image/')) {
                  alert('只能上传图片文件');
                  return;
                }
                try {
                  const { compressImage } = await import('../utils/imageCompression');
                  const compressedDataUrl = await compressImage(file);
                  onSubmit(compressedDataUrl);
                } catch (error) {
                  alert(error instanceof Error ? error.message : '图片压缩失败');
                }
                e.target.value = '';
              }}
            />
          </div>
        </div>

        <div className="mt-4">
          {savedValue ? (
            looksLikeImage ? (
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                <img src={savedValue} alt="舵机拆解记录" className="w-full max-h-[360px] object-contain bg-white block" />
              </div>
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                检测到你之前提交的是文字记录（旧版本）。现在这一项改为“上传图片提交”，请重新上传一张拆解照片即可完成点亮。
              </div>
            )
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-600">
              还没有上传。点击右上角“上传图片”提交本课时记录。
            </div>
          )}
        </div>
      </div>
    );
  };

  type UploadItem = { id: string; name: string; dataUrl: string; updatedAt: number };
  const [uploads, setUploads] = useLocalStorageState<Record<string, UploadItem[]>>(`${storageKeyPrefix}_w2_uploads_v1`, {
    structure: [],
    mapping: [],
    photos: [],
  });

  const addUploads = async (key: 'structure' | 'mapping' | 'photos', files: FileList) => {
    const list = Array.from(files).slice(0, 8);
    const { compressImage } = await import('../utils/imageCompression');

    for (const f of list) {
      if (!f.type.startsWith('image/')) continue;
      try {
        const dataUrl = await compressImage(f);
        setUploads((prev) => {
          const next = { ...prev };
          const arr = (next[key] ?? []).slice(0, 24);
          arr.unshift({ id: `${Date.now()}_${Math.random().toString(16).slice(2)}`, name: f.name, dataUrl, updatedAt: Date.now() });
          next[key] = arr.slice(0, 24);
          return next;
        });
      } catch (error) {
        console.error(`压缩图片 ${f.name} 失败:`, error);
      }
    }
  };

  const removeUpload = (key: 'structure' | 'mapping' | 'photos', id: string) => {
    setUploads((prev) => ({ ...prev, [key]: (prev[key] ?? []).filter((x) => x.id !== id) }));
  };

  const UploadPanel: React.FC = () => {
    const blocks: { key: 'structure' | 'mapping' | 'photos'; title: string; hint: string }[] = [
      { key: 'structure', title: '结构图', hint: '机身+腿的结构示意（拍照即可）' },
      { key: 'mapping', title: '映射表', hint: '18 关节/舵机通道表（拍照或截图）' },
      { key: 'photos', title: '照片记录', hint: '装配/走线/校准过程（关键步骤）' },
    ];

    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="font-black text-slate-900 text-lg">上传你的结构、映射与照片</div>
            <div className="text-sm text-slate-600 mt-1">
              说明：这些文件只保存在本地浏览器里（下次打开还能继续）。
            </div>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-100 px-3 py-2 text-xs text-amber-900">
            <div className="font-black mb-1">拍照小技巧</div>
            <div>用黑卡纸做背景，顶光，四角留白，标注更清晰。</div>
          </div>
        </div>

        <div className="mt-4 grid md:grid-cols-3 gap-4">
          {blocks.map((b) => {
            const inputId = `${storageKeyPrefix}_w2_up_${b.key}`;
            const items = uploads[b.key] ?? [];
            return (
              <div key={b.key} className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
                <div className="p-3 bg-white border-b border-slate-200 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-black text-slate-900">{b.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{b.hint}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => document.getElementById(inputId)?.click()}
                    className="shrink-0 rounded-xl px-3 py-2 text-xs font-black bg-primary text-white hover:bg-primary-dark flex items-center gap-2"
                    title="上传图片"
                  >
                    <span className="material-symbols-outlined text-[18px]">upload</span>
                    上传
                  </button>
                  <input
                    id={inputId}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = e.target.files;
                      if (!files?.length) return;
                      addUploads(b.key, files);
                      e.target.value = '';
                    }}
                  />
                </div>

                <div className="p-3">
                  {items.length ? (
                    <div className="grid grid-cols-3 gap-2">
                      {items.slice(0, 9).map((it) => (
                        <div key={it.id} className="relative rounded-xl overflow-hidden border border-slate-200 bg-white">
                          <img src={it.dataUrl} alt={it.name} className="w-full h-20 object-cover block" />
                          <button
                            type="button"
                            onClick={() => removeUpload(b.key, it.id)}
                            className="absolute top-1 right-1 size-7 rounded-full bg-black/45 hover:bg-black/60 flex items-center justify-center"
                            title="删除"
                          >
                            <span className="material-symbols-outlined text-white text-[16px]">close</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-slate-500 text-sm">
                      还没有上传。点击右上角“上传”添加图片。
                    </div>
                  )}
                  <div className="text-[11px] text-slate-500 mt-2">
                    已上传 {items.length} 张（建议每类 ≤ 6 张，越精越好）
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const LockedPlaceholder: React.FC<{ need: 2 | 3 | 4 }> = ({ need }) => (
    <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="size-12 rounded-2xl bg-slate-100 flex items-center justify-center">
          <span className="material-symbols-outlined text-slate-500 text-2xl">lock</span>
        </div>
        <div className="flex-1">
          <div className="font-black text-slate-900">本课时未解锁</div>
          <div className="text-sm text-slate-600 mt-1">
            先完成 <span className="font-black">第 {need - 1} 课时</span>，后面的内容才会点亮。
          </div>
        </div>
      </div>
    </div>
  );

  const lessons = useMemo(
    () => [
      { id: 'w2l1', label: '第一课时', title: "0-45' 自由度与“机器人四肢”", subtitle: '从身体到机器腿', gradient: 'bg-gradient-to-r from-slate-800 to-slate-900' },
      { id: 'w2l2', label: '第二课时', title: "45-90' 18 个关节的空间布局", subtitle: '结构命名 + 布局逻辑', gradient: 'bg-gradient-to-r from-cyan-600 to-blue-700' },
      { id: 'w2l3', label: '第三课时', title: "90-135' 舵机拆解与扭矩直觉", subtitle: '齿轮、力臂与可靠性', gradient: 'bg-gradient-to-r from-emerald-600 to-teal-700' },
      { id: 'w2l4', label: '第四课时', title: "135-180' PWM：机器人“神经信号”", subtitle: '脉冲宽度 → 角度 + 工程记录', gradient: 'bg-gradient-to-r from-indigo-600 to-purple-700' },
    ],
    [],
  );

  const knowledgePointsByLesson: Record<string, KnowledgePoint[]> = useMemo(
    () => ({
      w2l1: [
        {
          id: 'dof',
          title: '自由度（DOF）= “能动的关节数量”（先别怕这个词）',
          summary: '从自己开始：胯/膝/踝 ≈ 3 个关节；六条腿 × 3 = 18（≈ 18 个舵机）。',
          whyItMatters: '机器人走路难，不是因为“不会走”，而是因为要同时照顾很多关节：抬哪条腿、落哪、落多重、什么时候换腿。',
          misconceptions: ['DOF 不是“跑得快不快”', 'DOF 不是“电池大小”', '舵机数常常≈DOF（课堂里可这么理解）'],
          activities: ['钩子：数自己一条腿（胯/膝/踝）有几个“能动的点”', '追问：如果人类有 6 条腿，需要多少个舵机？'],
          checks: ['六条腿每条 2 个关节，会是多少？', '为什么 DOF 多了会更难协调？'],
          standards: ['cn_it_2022'],
          links: [CN_LINKS[3]],
        },
        {
          id: 'limb-naming',
          title: '机器腿三段式：像“胯/大腿/小腿”',
          summary: '先用熟悉的身体理解三段，再切换到工程叫法：基节/股节/胫节（Coxa/Femur/Tibia）。',
          whyItMatters: '命名统一后，团队沟通会非常快：哪条腿、哪一段、哪个关节，一句话就说清楚。',
          activities: ['对照“学生模式/工程师模式”：把三段式各说一遍', '给六足的 6 条腿编号（左前/左中/左后 + 右前/右中/右后）'],
          checks: ['最靠近机身的是哪一段？它通常负责把腿往哪个方向摆？'],
          standards: ['sh_it_outline'],
          links: [
            CN_LINKS[4],
            {
              title: 'B站：六足机器人组装/结构（搜索）',
              url: 'https://search.bilibili.com/all?keyword=%E5%85%AD%E8%B6%B3%E6%9C%BA%E5%99%A8%E4%BA%BA%20%E7%BB%84%E8%A3%85%20%E6%9C%BA%E6%A2%B0%E7%BB%93%E6%9E%84',
              note: '建议挑“结构讲解/装配过程”类视频投屏。',
            },
          ],
        },
      ],
      w2l2: [
        {
          id: 'layout-map',
          title: '18 关节映射：从“图纸”到“控制表”',
          summary: '把关节在空间中的位置映射成可编程的“索引/表格”。',
          whyItMatters: '没有映射表，后续写步态会混乱（左腿命令发到右腿、髋关节发到膝关节）。',
          activities: ['完成“18 自由度映射挑战”：给每条腿 3 个关节编号', '把编号写成一张“舵机通道表”（1~18）'],
          checks: ['为什么必须把“空间位置”翻译成“编号/表”？'],
          standards: ['cn_it_2022', 'sh_it_outline'],
        },
        {
          id: 'cable',
          title: '工程细节：线材、接口与“可维护性”',
          summary: '线束不只是“能用”，还要“可查、可换、可升级”。',
          whyItMatters: '教育场景里最常见故障来自松动/反插/拉扯；良好线束管理能显著降低返工时间。',
          activities: ['做一条“好线束”：固定点、余量、标号', '用拍照记录每个接口的“正确姿势”'],
          checks: ['线材为什么要留余量？余量过多又会怎样？'],
          standards: ['sh_it_outline'],
        },
      ],
      w2l3: [
        {
          id: 'servo-inside',
          title: '舵机内部：电机 + 减速齿轮 + 位置反馈',
          summary: '理解“为什么舵机会自己停在某个角度”。',
          whyItMatters: '理解内部结构后，学生更容易接受“信号 → 控制 → 反馈”的闭环思想，也更知道如何避免卡死烧机。',
          activities: ['拆解旧舵机（观察齿轮箱与反馈电位器）', '讨论：为什么“堵转”危险？'],
          checks: ['舵机为什么能“回到指定角度”而不是一直转？'],
          standards: ['cn_it_2022'],
          links: [
            CN_LINKS[5],
            {
              title: 'B站：舵机拆解（搜索）',
              url: 'https://search.bilibili.com/all?keyword=%E8%88%B5%E6%9C%BA%20%E6%8B%86%E8%A7%A3%20SG90',
              note: '挑“拆机+讲结构”的视频投屏，学生更容易理解齿轮箱。',
            },
          ],
        },
        {
          id: 'torque',
          title: '扭矩与力臂：腿越长越“费劲”',
          summary: '把“感觉”量化成一个可算的数：kg·cm。',
          whyItMatters: '帮助学生做结构取舍：更长的腿 = 更大扭矩需求 = 更贵/更重/更耗电的执行器。',
          activities: ['用计算器改变“质量/力臂”，观察扭矩变化', '结合机身重量，估算“抬腿”所需能力'],
          checks: ['如果力臂翻倍，扭矩会怎样变化？'],
          standards: ['cn_it_2022'],
        },
      ],
      w2l4: [
        {
          id: 'pwm-servo',
          title: 'PWM（舵机控制）= 改变“高电平脉冲宽度”',
          summary: '用波形图把“1–2ms”讲清楚：宽一点，角度就多一点。',
          whyItMatters: 'PWM 是控制舵机/电机的核心语言；理解它，后续写代码、调参就不再“玄学”。',
          misconceptions: ['舵机控制不是靠“电压大小”', '舵机控制更看“脉冲宽度”，不是普通 LED 的“占空比调光”'],
          activities: ['滑动脉冲宽度，看角度变化', '定义“安全范围”：避免撞到机械极限'],
          checks: ['为什么脉冲宽度太大/太小会“打齿/抖动”？'],
          standards: ['cn_it_2022'],
          links: [CN_LINKS[0], CN_LINKS[1], CN_LINKS[2]],
        },
        {
          id: 'calibration',
          title: '校准：每个舵机都有“真实中位”',
          summary: '把“理论 1500μs”变成“你的舵机的 1500μs”。',
          whyItMatters: '不校准会导致机器人左右不对称、步态漂移；校准是工程项目质量的底线。',
          activities: ['为每个舵机记录：最小/中位/最大脉冲', '把数据写进“舵机通道表”作为团队资产'],
          checks: ['为什么相同型号舵机也会有偏差？'],
          standards: ['sh_it_outline'],
        },
        {
          id: 'engineering-notes',
          title: '工程记录：结构图 + 通道表 + 装配 SOP',
          summary: '让别人能“复刻”你的机器人，而不靠口头传授。',
          whyItMatters: '工程思维的关键不是“做出来”，而是“可复现、可协作、可迭代”。',
          activities: ['用一页纸总结：18 关节映射 + 线束标号 + 校准参数', '小组互换文档，按文档检查对方结构'],
          checks: ['什么叫“可复现”？一份好 SOP 必须包含哪些信息？'],
          standards: ['cn_it_2022', 'sh_it_outline'],
        },
        {
          id: 'ide-upload',
          title: 'FutureIDE 实践：上传你的结构映射与照片',
          summary: '把“硬件成果”进入数字档案，支持后续编程与展示。',
          whyItMatters: '把结构资料固化下来，后续写步态、做路演才有“证据链”。',
          activities: ['上传：关节映射图、线束照片、校准表（截图）', '在 README 里写 3 句话：结构亮点/踩坑/改进'],
          checks: ['为什么工程项目需要“版本与记录”？'],
          standards: ['sh_it_outline'],
        },
      ],
    }),
    [],
  );

  return (
    <>
    <div className="flex flex-col gap-[15px] pb-20" onClickCapture={handleExternalLinkCapture}>
      {activeStandardId && (
        <StandardModal standard={STANDARDS[activeStandardId]} onClose={() => setActiveStandardId(null)} />
      )}

      {/* Header Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-black text-gray-900 mb-2">第 2 周：硬件解构与工程思维</h1>
              <p className="text-gray-500 text-sm mb-3">
                让学生从“看热闹”走向“看门道”：理解 DOF、认识机器人四肢结构、把 PWM 作为控制语言。
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToWeek1}
              className="shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-sm font-black text-slate-800 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              返回 Week 1
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.neutral}`}>
              <span className="material-symbols-outlined text-slate-500 text-base">schedule</span>
              <span className="text-slate-700 font-bold">4 课时 / 180分钟</span>
            </span>
            <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.focus}`}>
              <span className="material-symbols-outlined text-teal-600 text-base">precision_manufacturing</span>
              <span className="text-teal-700 font-bold">机械结构解析</span>
            </span>
            <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.strategy}`}>
              <span className="material-symbols-outlined text-stone-600 text-base">engineering</span>
              <span className="text-stone-700 font-bold">工程思维</span>
            </span>
          </div>
        </div>
      </motion.div>

      {/* Lesson 1 */}
      <LessonFrame>
        <LessonHeader
          {...lessons[0]}
          locked={false}
        />
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-[15px]">
          <HumanLegDoFHook />
          <LegThreeSegmentViz />
          <details className="group rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <summary className="cursor-pointer select-none font-black text-slate-800 flex items-center gap-2 rounded-xl px-2 py-2 -mx-2 transition-all duration-200 hover:bg-slate-50 hover:shadow-sm active:scale-[0.99]">
              <span className="material-symbols-outlined text-[18px] text-teal-600 transition-transform duration-200 group-hover:scale-110">
                menu_book
              </span>
              知识卡（点点我学更多）
            </summary>
            <div className="mt-3 flex flex-col gap-3">
              {knowledgePointsByLesson.w2l1.map((p) => (
                <KnowledgePointCard key={p.id} point={p} onOpenStandard={(sid) => setActiveStandardId(sid)} />
              ))}
            </div>
          </details>

          <QuickQuiz />
          <SaveableTextArea
            id="w2-1-dof-task"
            label="如果 6 条腿每条腿有 3 个关节，一共需要几个舵机？为什么？"
            placeholder="提示：先数自己一条腿（胯/膝/踝），再想：6 条腿要几个舵机？写下你的算式和理由。"
            rows={3}
            savedValue={getSubmission(1, 'dof_task')}
            onSubmit={(v) => onSubmitText(1, 'dof_task', v)}
          />
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <div className="font-black text-slate-900 mb-2">一分钟总结</div>
            <div className="space-y-2 text-sm text-slate-700">
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-black">1</span>
                <span>关节能动的“点”越多，自由度（DOF）就越多。</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-black">2</span>
                <span>六足每腿 3 关节 → 18 个关节 → 控制更复杂。</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-black">3</span>
                <span>先把“结构与命名”讲清楚，再写代码才不乱。</span>
              </div>
            </div>
          </div>
        </motion.div>
        <LessonCompleteButton
          locked={false}
          completed={isLessonCompleted(1)}
          canComplete={canCompleteLesson(1)}
          blockReason={getBlockReason(1)}
          onComplete={() => onCompleteLesson(1)}
        />
      </LessonFrame>

      {/* Lesson 2 */}
      <LessonFrame>
        <LessonHeader
          {...lessons[1]}
          locked={!isLessonUnlocked(2)}
        />
        {isLessonUnlocked(2) ? (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-[15px]">
          <HexapodPartsLab />
          <SaveableTextArea
            id="w2-2-parts-task"
            label="写出六足机器人的 3 个关键部分，它们分别做什么？"
            placeholder="写出六足机器人的 3 个关键部分，并用一句话说它们分别做什么（机身/腿/舵机/控制板/电源…）。"
            rows={3}
            savedValue={getSubmission(2, 'parts_task')}
            onSubmit={(v) => onSubmitText(2, 'parts_task', v)}
          />
          <details className="group rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <summary className="cursor-pointer select-none font-black text-slate-800 flex items-center gap-2 rounded-xl px-2 py-2 -mx-2 transition-all duration-200 hover:bg-slate-50 hover:shadow-sm active:scale-[0.99]">
              <span className="material-symbols-outlined text-[18px] text-teal-600 transition-transform duration-200 group-hover:scale-110">
                menu_book
              </span>
              知识卡（点点我学更多）
            </summary>
            <div className="mt-3 flex flex-col gap-3">
              {knowledgePointsByLesson.w2l2.map((p) => (
                <KnowledgePointCard key={p.id} point={p} onOpenStandard={(sid) => setActiveStandardId(sid)} />
              ))}
            </div>
          </details>

          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <div className="font-black text-slate-900 mb-2">课堂挑战：18 关节<HexapodGlossaryTerm term="映射表" />（模板）</div>
            <div className="text-sm text-slate-700 mb-3">用这张“最小模板”先完成可沟通的映射（L/R + 前/中/后 + 关节 1/2/3）。</div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 font-mono text-[12px] text-slate-700 whitespace-pre-wrap">
{`L1: J1(髋)  J2(膝)  J3(踝)
L2: J1(髋)  J2(膝)  J3(踝)
L3: J1(髋)  J2(膝)  J3(踝)
R1: J1(髋)  J2(膝)  J3(踝)
R2: J1(髋)  J2(膝)  J3(踝)
R3: J1(髋)  J2(膝)  J3(踝)`}
            </div>
            <div className="text-[11px] text-slate-500 mt-2">教师提示：先把“映射表”做对，再进入“程序控制”。这一步是工程项目的“数据底座”。</div>
          </div>

          <details className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <summary className="cursor-pointer select-none font-black text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-slate-500">collections_bookmark</span>
              推荐资源与教师脚本（可折叠）
            </summary>
            <div className="mt-3 flex flex-col gap-3">
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <div className="font-black text-slate-900 mb-2">推荐资源（视频/图解）</div>
                <ul className="space-y-2 text-sm">
                  {[
                    {
                      title: 'B站：18 自由度六足（布局/装配观察）',
                      url: 'https://www.bilibili.com/video/BV1nVafzhEeM/',
                      note: '重点观察“关节/舵机”在机身周围怎么分布。',
                    },
                    {
                      title: '六足机器人（图片搜索）',
                      url: 'https://image.baidu.com/search/index?tn=baiduimage&word=%E5%85%AD%E8%B6%B3%E6%9C%BA%E5%99%A8%E4%BA%BA%20%E6%9C%BA%E6%A2%B0%E8%85%BF%20%E7%BB%93%E6%9E%84',
                      note: '用于找“腿段/关节”结构图。',
                    },
                    {
                      title: 'B站：六足机器人 机械结构（搜索）',
                      url: 'https://search.bilibili.com/all?keyword=%E5%85%AD%E8%B6%B3%E6%9C%BA%E5%99%A8%E4%BA%BA%20%E6%9C%BA%E6%A2%B0%20%E7%BB%93%E6%9E%84%20%E8%88%B5%E6%9C%BA',
                      note: '用来挑选更适合你这套硬件的视频。',
                    },
                  ].map((l) => (
                    <li key={l.url}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer" className="font-bold text-primary hover:underline">
                        {l.title}
                      </a>
                      <span className="text-slate-500"> · {l.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-slate-900 border border-slate-700 p-4 text-white">
                <div className="font-black mb-2">教师脚本（15 秒）</div>
                <div className="text-sm text-slate-200 leading-relaxed">
                  “我们先不写代码，只做一件事：把每个关节在空间中的位置翻译成可编程的编号。工程里，这叫
                  <span className="text-cyan-300 font-black">可复现</span>。”
                </div>
              </div>
            </div>
          </details>
          </motion.div>
        ) : (
          <div>
            <LockedPlaceholder need={2} />
          </div>
        )}
        <LessonCompleteButton
          locked={!isLessonUnlocked(2)}
          completed={isLessonCompleted(2)}
          canComplete={canCompleteLesson(2)}
          blockReason={getBlockReason(2)}
          onComplete={() => onCompleteLesson(2)}
        />
      </LessonFrame>

      {/* Lesson 3 */}
      <LessonFrame>
        <LessonHeader
          {...lessons[2]}
          locked={!isLessonUnlocked(3)}
        />
        {isLessonUnlocked(3) ? (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-[15px]">
          <ServoTeardownLab />
          <ImageSubmitCard
            id="w2-3-servo-task"
            label="上传舵机拆解记录图片"
            savedValue={getSubmission(3, 'servo_task')}
            onSubmit={(dataUrl) => onSubmitText(3, 'servo_task', dataUrl)}
          />
          <details className="group rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <summary className="cursor-pointer select-none font-black text-slate-800 flex items-center gap-2 rounded-xl px-2 py-2 -mx-2 transition-all duration-200 hover:bg-slate-50 hover:shadow-sm active:scale-[0.99]">
              <span className="material-symbols-outlined text-[18px] text-teal-600 transition-transform duration-200 group-hover:scale-110">
                menu_book
              </span>
              知识卡（点点我学更多）
            </summary>
            <div className="mt-3 flex flex-col gap-3">
              {knowledgePointsByLesson.w2l3.map((p) => (
                <KnowledgePointCard key={p.id} point={p} onOpenStandard={(sid) => setActiveStandardId(sid)} />
              ))}
            </div>
          </details>

          <TorqueCalculator />
            <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
              <div className="font-black text-slate-900 mb-2">安全提醒：舵机最怕“卡死”</div>
            <div className={`rounded-xl p-3 text-sm text-slate-800 leading-relaxed ${HEXAPOD_THEME.surfaces.reflection}`}>
              当结构撞到机械极限、齿轮无法继续转动时，电机可能持续用力（<HexapodGlossaryTerm term="堵转" />），产生热量和齿轮损伤。设计时要留
              “活动余量”，控制时要限制角度范围。
            </div>
          </div>
          </motion.div>
        ) : (
          <div>
            <LockedPlaceholder need={3} />
          </div>
        )}
        <LessonCompleteButton
          locked={!isLessonUnlocked(3)}
          completed={isLessonCompleted(3)}
          canComplete={canCompleteLesson(3)}
          blockReason={getBlockReason(3)}
          onComplete={() => onCompleteLesson(3)}
        />
      </LessonFrame>

      {/* Lesson 4 */}
      <LessonFrame>
        <LessonHeader
          {...lessons[3]}
          locked={!isLessonUnlocked(4)}
        />
        {isLessonUnlocked(4) ? (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-[15px]">
          <details className="group rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <summary className="cursor-pointer select-none font-black text-slate-800 flex items-center gap-2 rounded-xl px-2 py-2 -mx-2 transition-all duration-200 hover:bg-slate-50 hover:shadow-sm active:scale-[0.99]">
              <span className="material-symbols-outlined text-[18px] text-teal-600 transition-transform duration-200 group-hover:scale-110">
                menu_book
              </span>
              知识卡（点点我学更多）
            </summary>
            <div className="mt-3 flex flex-col gap-3">
              {knowledgePointsByLesson.w2l4.map((p) => (
                <KnowledgePointCard key={p.id} point={p} onOpenStandard={(sid) => setActiveStandardId(sid)} />
              ))}
            </div>
          </details>

          <PWMSignalExplorer />
          <SaveableTextArea
            id="w2-4-pwm-task"
            label="为什么“脉冲宽度”变了，舵机角度就会变？"
            placeholder="用一句话解释：为什么“脉冲宽度”变了，舵机角度就会变？（可以用 1ms/1.5ms/2ms 举例）"
            rows={3}
            savedValue={getSubmission(4, 'pwm_task')}
            onSubmit={(v) => onSubmitText(4, 'pwm_task', v)}
          />
          <div className={`rounded-2xl p-4 text-sm text-slate-700 ${HEXAPOD_THEME.surfaces.task}`}>
            工程记录也叫 <HexapodGlossaryTerm term="SOP" />：把步骤按顺序写清楚，别人照着也能完成。
          </div>
          <SaveableTextArea
            id="w2-4-sop-task"
            label="请按顺序写出“拆解→拍照→标注→复原”的 4 步 SOP"
            placeholder={'写一个“拆解→拍照→标注→复原”的 4 步 SOP（每步一句话）。'}
            rows={3}
            savedValue={getSubmission(4, 'sop_task')}
            onSubmit={(v) => onSubmitText(4, 'sop_task', v)}
          />
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <div className="font-black text-slate-900 mb-2">课堂小结：把“神经信号”说成三句话</div>
            <div className="space-y-2 text-sm text-slate-700">
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-black">1</span>
                <span>控制信号是“周期性脉冲”，重复发送，舵机才会保持角度。</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-black">2</span>
                <span>决定角度的关键参数是“高电平脉冲宽度”（例如 1.5ms）。</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-black">3</span>
                <span>工程上必须做“<HexapodGlossaryTerm term="校准" />”，否则左右不对称、步态会漂移。</span>
              </div>
            </div>
          </div>

          <UploadPanel />

          <div className="rounded-2xl bg-slate-900 border border-slate-700 p-5 text-white">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-black">Week 2 完成</div>
                <div className="text-sm text-slate-200 mt-1">准备进入 Week 3：赛博美学与 AI 协作</div>
              </div>
              <button
                type="button"
                onClick={() => (week3Unlocked ? onGoToWeek3?.() : null)}
                className={`rounded-xl px-4 py-3 text-xs font-black flex items-center gap-2 border ${
                  week3Unlocked
                    ? 'bg-white text-slate-900 border-white hover:brightness-95 active:brightness-90'
                    : 'bg-white/10 border-white/10 text-white/70 cursor-not-allowed'
                }`}
                title={week3Unlocked ? '进入 Week 3' : '完成 Week 2 后解锁'}
              >
                <span className="material-symbols-outlined text-[18px]">{week3Unlocked ? 'arrow_forward' : 'lock'}</span>
                进入 Week 3
              </button>
            </div>
          </div>
          </motion.div>
        ) : (
          <div>
            <LockedPlaceholder need={4} />
          </div>
        )}
        <LessonCompleteButton
          locked={!isLessonUnlocked(4)}
          completed={isLessonCompleted(4)}
          canComplete={canCompleteLesson(4)}
          blockReason={getBlockReason(4)}
          onComplete={() => onCompleteLesson(4)}
        />
      </LessonFrame>

      <div className="h-8 flex items-center justify-center text-gray-300 text-xs font-medium uppercase tracking-widest">
        End of Week 2 · 4 课时完成
      </div>

      {import.meta.env.DEV && onExportLocalData && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onExportLocalData}
            className="rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green px-3 py-1.5 text-xs font-black text-white shadow-[0_10px_20px_rgba(15,160,189,0.18)] hover:brightness-105"
                  title="导出本地数据"
          >
            导出本地数据
          </button>
        </div>
      )}
    </div>
    <InPageExternalViewer viewer={viewer} onClose={closeViewer} />
    </>
  );
};
