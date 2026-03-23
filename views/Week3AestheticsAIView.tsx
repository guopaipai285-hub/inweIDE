import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { HexapodGlossaryTerm } from '../components/HexapodGlossary';
import { InPageExternalViewer, useInPageExternalViewer } from '../components/course/InPageExternalViewer';
import { HEXAPOD_THEME } from '../components/hexapodTheme';
import { SaveableTextArea } from '../components/SaveableTextArea';
import { LessonCompleteButton, LessonFrame } from '../components/LessonUI';
import { useLocalStorageState } from '../storage';

type ExternalLink = { title: string; url: string; note?: string };

type StandardRef = {
  id: string;
  title: string;
  publisher: string;
  year: string;
  url: string;
  matchLabel: string;
  course: '信息科技' | '艺术';
};

const STANDARDS: Record<string, StandardRef> = {
  cn_it_2022: {
    id: 'cn_it_2022',
    title: '义务教育信息科技课程标准（2022年版）',
    publisher: '教育部（上海同样执行）',
    year: '2022',
    url: 'https://fgw.sh.gov.cn/cmsres/51/518db1bbd2974a16811b4f51fb7ea614/d3d32c18b09f66dfa3b4c0acfb5277d7.pdf',
    matchLabel: '系统思维 / 过程与控制 / 数字化表达',
    course: '信息科技',
  },
  cn_art_2022: {
    id: 'cn_art_2022',
    title: '义务教育艺术课程标准（2022年版）',
    publisher: '教育部（上海同样执行）',
    year: '2022',
    url: 'https://fgw.sh.gov.cn/cmsres/11/112b617cd1c14be1bc510c027c0e238c/1ac499794905a175f05f8d98439e0ee0.pdf',
    matchLabel: '设计意识 / 审美判断 / 表达与交流',
    course: '艺术',
  },
};

const CN_LINKS: ExternalLink[] = [
  {
    title: 'B站：赛博朋克风格 机器人设计（搜索）',
    url: 'https://search.bilibili.com/all?keyword=%E8%B5%9B%E5%8D%9A%E6%9C%BA%E5%99%A8%E4%BA%BA%20%E8%AE%BE%E8%AE%A1%20%E6%A6%82%E5%BF%B5',
    note: '课堂投屏建议挑“结构/功能讲解”类，而不是纯炫酷剪辑。',
  },
  {
    title: 'B站：工业设计 情绪板 / Mood Board（搜索）',
    url: 'https://search.bilibili.com/all?keyword=%E6%83%85%E7%BB%AA%E6%9D%BF%20mood%20board%20%E5%B7%A5%E4%B8%9A%E8%AE%BE%E8%AE%A1',
    note: '用于理解“把感觉变成可视化素材”的方法。',
  },
];

const Chip: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}> = ({ children, className, onClick }) => {
  const clickable = Boolean(onClick);
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black transition-colors ${
        clickable ? 'cursor-pointer hover:brightness-95 active:brightness-90' : 'cursor-default'
      } ${className ?? ''}`}
    >
      {children}
      {clickable && <span className="material-symbols-outlined text-[14px]">open_in_new</span>}
    </button>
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

const HollowVsSolidViz: React.FC<{
  mode: 'solid' | 'hollow';
  setMode: (m: 'solid' | 'hollow') => void;
}> = ({ mode, setMode }) => {
  const solid = mode === 'solid';
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-black text-slate-900">美学赏析：赛博“镂空” vs 自然“肌肉感”</div>
          <div className="text-sm text-slate-600 mt-1">钩子：为什么工程师会追求“镂空”？</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('solid')}
            className={`rounded-xl px-3 py-2 text-xs font-black border ${
              solid ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            实心
          </button>
          <button
            type="button"
            onClick={() => setMode('hollow')}
            className={`rounded-xl px-3 py-2 text-xs font-black border ${
              !solid ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            镂空
          </button>
        </div>
      </div>

      <div className="mt-3 grid md:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-900 p-4 text-white border border-slate-800">
          <div className="text-xs font-black text-white/70">对照 A</div>
          <div className="text-sm font-black mt-1">自然风格（像“肌肉/外壳”）</div>
          <div className="mt-3 rounded-xl bg-white/5 border border-white/10 p-3">
            <svg viewBox="0 0 320 140" className="w-full h-auto block">
              <defs>
                <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#22c55e" stopOpacity="0.9" />
                  <stop offset="1" stopColor="#0ea5e9" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              <path d="M40,90 C70,40 120,35 150,70 C175,100 210,110 250,85 C280,65 305,70 305,70" fill="none" stroke="url(#skin)" strokeWidth="18" strokeLinecap="round"/>
              <circle cx="70" cy="62" r="10" fill="#a7f3d0" opacity="0.9"/>
              <circle cx="150" cy="72" r="10" fill="#a7f3d0" opacity="0.9"/>
              <circle cx="250" cy="85" r="10" fill="#a7f3d0" opacity="0.9"/>
              <text x="18" y="28" fill="white" fontSize="12" fontWeight="800">关节像“鼓包”</text>
            </svg>
            <div className="text-[11px] text-white/70 mt-2">记忆点：看起来“厚实”，像保护壳。</div>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900 p-4 text-white border border-slate-800">
          <div className="text-xs font-black text-white/70">对照 B</div>
          <div className="text-sm font-black mt-1">赛博风格（像“骨架/框架”）</div>
          <div className="mt-3 rounded-xl bg-white/5 border border-white/10 p-3">
            <svg viewBox="0 0 320 140" className="w-full h-auto block">
              <defs>
                <linearGradient id="neon" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#00F2FF" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#A855F7" stopOpacity="0.85" />
                </linearGradient>
              </defs>
              <rect x="30" y="44" width="250" height="52" rx="22" ry="22" fill="none" stroke="url(#neon)" strokeWidth="10" />
              {(solid ? [] : [70, 120, 170, 220]).map((x) => (
                <circle key={x} cx={x} cy={70} r="11" fill="#0b1220" stroke="url(#neon)" strokeWidth="3" opacity="0.95" />
              ))}
              <text x="18" y="28" fill="white" fontSize="12" fontWeight="800">
                {solid ? '实心：更重' : '镂空：更轻'}
              </text>
            </svg>
            <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg bg-white/5 border border-white/10 p-2">
                <div className="text-white/70">重量感</div>
                <div className="font-black">{solid ? '偏重' : '更轻'}</div>
              </div>
              <div className="rounded-lg bg-white/5 border border-white/10 p-2">
                <div className="text-white/70">“工程味”</div>
                <div className="font-black">{solid ? '一般' : '更强'}</div>
              </div>
            </div>
          </div>
          <div className="text-[11px] text-white/70 mt-2">
            记忆点：看起来“像骨架”，孔洞常常和散热/减重/走线有关。
          </div>
        </div>
      </div>
    </div>
  );
};

const QuickSingleChoice: React.FC<{
  question: string;
  options: { k: string; t: string; ok?: boolean; tip: string }[];
}> = ({ question, options }) => {
  const [sel, setSel] = useState<string | null>(null);
  const picked = options.find((o) => o.k === sel) ?? null;
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4">
      <div className="font-black text-slate-900">快速小测</div>
      <div className="text-sm text-slate-700 mt-2">{question}</div>
      <div className="grid md:grid-cols-2 gap-2 mt-3">
        {options.map((o) => (
          <button
            key={o.k}
            type="button"
            onClick={() => setSel(o.k)}
            className={`rounded-xl border p-3 text-left transition-colors ${
              sel === o.k ? 'border-primary bg-primary/5' : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-xs font-black text-slate-500">{o.k}</div>
            <div className="text-sm font-bold text-slate-900">{o.t}</div>
          </button>
        ))}
      </div>
      {picked && (
        <div
          className={`mt-3 rounded-xl p-3 text-sm border ${
            picked.ok ? `${HEXAPOD_THEME.surfaces.focus} text-slate-800` : `${HEXAPOD_THEME.surfaces.reflection} text-slate-800`
          }`}
        >
          {picked.tip}
        </div>
      )}
    </div>
  );
};

const PromptSpellLab: React.FC<{
  initialPrompt?: string;
  onCopy?: (text: string) => void;
}> = ({ initialPrompt, onCopy }) => {
  const SUBJECTS = ['六足机器人', '蜘蛛机器人', '仿生巡检机器人', '救援六足机器人'] as const;
  const STYLES = ['赛博', '镂空骨架', '工业机能', '极简未来'] as const;
  const MATERIALS = ['碳纤维', '金属', '铝合金', '磨砂塑料'] as const;
  const LIGHTS = ['荧光线条', '蓝光', '电光青', '无光效'] as const;

  const [subject, setSubject] = useState<(typeof SUBJECTS)[number]>(SUBJECTS[0]);
  const [style, setStyle] = useState<(typeof STYLES)[number]>(STYLES[0]);
  const [material, setMaterial] = useState<(typeof MATERIALS)[number]>(MATERIALS[0]);
  const [light, setLight] = useState<(typeof LIGHTS)[number]>(LIGHTS[1]);
  const [extra, setExtra] = useState('清晰结构，展示关节与散热孔');
  const [copied, setCopied] = useState(false);

  const prompt = useMemo(() => {
    const base = `[核心主体：${subject}] + [风格：${style}] + [材质：${material}] + [光效：${light}]`;
    const tail = extra.trim() ? ` + [补充：${extra.trim()}]` : '';
    return `${base}${tail}`;
  }, [extra, light, material, style, subject]);

  const copy = async () => {
    const text = initialPrompt?.trim() ? `${initialPrompt.trim()}\n${prompt}` : prompt;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopy?.(text);
      window.setTimeout(() => setCopied(false), 1000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-black text-slate-900">AI 教学：<HexapodGlossaryTerm term="Prompt">Prompts</HexapodGlossaryTerm> “咒语公式”</div>
          <div className="text-sm text-slate-600 mt-1">目标：让 AI 知道“画什么 + 怎么画 + 用什么材质 + 什么光效”。</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copy}
            className="rounded-xl px-3 py-2 text-xs font-black bg-primary text-white hover:bg-primary-dark flex items-center gap-2"
            title="复制到剪贴板"
          >
            <span className="material-symbols-outlined text-[18px]">content_copy</span>
            {copied ? '已复制' : '一键复制'}
          </button>
        </div>
      </div>

      <div className="mt-3 grid lg:grid-cols-2 gap-3">
        <div className={`rounded-xl p-3 ${HEXAPOD_THEME.surfaces.task}`}>
          <div className="text-xs font-black text-slate-600">点选关键词</div>
          <div className="mt-2 space-y-3">
            <div>
              <div className="text-[11px] font-black text-slate-500 mb-1">核心主体</div>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((s) => (
                  <Chip
                    key={s}
                    className={s === subject ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-white text-slate-700 border border-slate-200'}
                    onClick={() => setSubject(s)}
                  >
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-black text-slate-500 mb-1">风格</div>
              <div className="flex flex-wrap gap-2">
                {STYLES.map((s) => (
                  <Chip
                    key={s}
                    className={s === style ? 'bg-violet-50 text-slate-800 border border-violet-200' : 'bg-white text-slate-700 border border-slate-200'}
                    onClick={() => setStyle(s)}
                  >
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-black text-slate-500 mb-1">材质</div>
              <div className="flex flex-wrap gap-2">
                {MATERIALS.map((m) => (
                  <Chip
                    key={m}
                    className={m === material ? 'bg-teal-50 text-slate-800 border border-teal-200' : 'bg-white text-slate-700 border border-slate-200'}
                    onClick={() => setMaterial(m)}
                  >
                    {m}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-black text-slate-500 mb-1">光效</div>
              <div className="flex flex-wrap gap-2">
                {LIGHTS.map((l) => (
                  <Chip
                    key={l}
                    className={l === light ? 'bg-sky-50 text-slate-800 border border-sky-200' : 'bg-white text-slate-700 border border-slate-200'}
                    onClick={() => setLight(l)}
                  >
                    {l}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-black text-slate-500 mb-1">补充（可改）</div>
              <input
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="例如：结构清晰、三段式腿、散热孔、可见螺丝…"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 text-white">
          <div className="text-xs font-black text-white/70">生成用咒语（可直接粘贴到 IDE / AI 对话）</div>
          <pre className="mt-2 whitespace-pre-wrap text-[12px] leading-relaxed bg-black/30 border border-white/10 rounded-xl p-3">
            {prompt}
          </pre>
          <details className="mt-3 rounded-xl bg-white/5 border border-white/10 p-3">
            <summary className="cursor-pointer select-none text-xs font-black text-white/80">
              课本对照与课程标准
            </summary>
            <div className="mt-2 text-[12px] leading-relaxed text-white/85 space-y-2">
              <div className="rounded-lg bg-black/25 border border-white/10 p-2">
                <div className="text-[11px] font-black text-white/70 mb-1">课本对照（常见说法）</div>
                <div>
                  在信息科技课本里，“把任务说清楚 + 写出约束 + 看结果再改”常被称为 <span className="font-black">“描述问题—设计算法/步骤—评价与改进”</span>。
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['cn_it_2022'] as const).map((sid) => (
                  <a
                    key={sid}
                    href={STANDARDS[sid].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-black bg-white/10 hover:bg-white/15 border border-white/15 rounded-full px-3 py-1.5"
                    title={STANDARDS[sid].title}
                  >
                    <span className="material-symbols-outlined text-[16px]">bookmark</span>
                    {STANDARDS[sid].course}标准：{STANDARDS[sid].matchLabel}
                  </a>
                ))}
              </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
};

const ImageFourUpPicker: React.FC<{
  storageKey: string;
  onPick: (idx: number | null) => void;
  picked: number | null;
  onOpenIDE: () => void;
}> = ({ storageKey, onPick, picked, onOpenIDE }) => {
  type Slot = { src: string; name: string; updatedAt: number };
  const [slots, setSlots] = useLocalStorageState<Slot[]>(`${storageKey}_slots`, [
    { src: '', name: '', updatedAt: 0 },
    { src: '', name: '', updatedAt: 0 },
    { src: '', name: '', updatedAt: 0 },
    { src: '', name: '', updatedAt: 0 },
  ]);

  const pickFile = async (i: number, f: File) => {
    try {
      const { compressImage } = await import('../utils/imageCompression');
      const compressedDataUrl = await compressImage(f);
      setSlots((prev) => {
        const next = prev.slice();
        next[i] = { src: compressedDataUrl, name: f.name, updatedAt: Date.now() };
        return next;
      });
    } catch (error) {
      alert(error instanceof Error ? error.message : '图片压缩失败');
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-black text-slate-900">挑战：建立视觉看板（Brainstorm）</div>
          <div className="text-sm text-slate-600 mt-1">
            动作：用 AI 生成 4 张不同风格草图，上传到这里，再选出 1 张作为“终极目标图”。
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenIDE}
            className="rounded-xl px-3 py-2 text-xs font-black bg-primary text-white hover:bg-primary-dark inline-flex items-center gap-2"
            title="打开 IDE（Brainstorm 阶段生成草图）"
          >
            <span className="material-symbols-outlined text-[18px]">code</span>
            打开 IDE
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
        {slots.map((s, i) => {
          const inputId = `${storageKey}_slot_${i}`;
          const has = Boolean(s.src);
          return (
            <div key={i} className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
              <button
                type="button"
                className="w-full text-left"
                onClick={() => document.getElementById(inputId)?.click()}
                title="点击上传图片"
              >
                <div className="relative aspect-square bg-slate-100">
                  {has ? (
                    <img src={s.src} alt={s.name || `草图${i + 1}`} className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                      <span className="material-symbols-outlined text-4xl">image</span>
                      <div className="text-[11px] font-bold mt-1">上传草图 {i + 1}</div>
                    </div>
                  )}
                  <div className="absolute top-2 left-2 rounded-full bg-black/45 text-white text-[11px] font-black px-2 py-1">
                    {`#${i + 1}`}
                  </div>
                  {picked === i ? (
                    <div className="absolute inset-0 ring-4 ring-primary/80" />
                  ) : null}
                </div>
              </button>

              <div className="p-2 bg-white border-t border-slate-200 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onPick(i)}
                  disabled={!has}
                  className={`rounded-lg px-2 py-1 text-[11px] font-black border ${
                    !has
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                      : picked === i
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {picked === i ? '已选中' : '选这张'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlots((prev) => {
                      const next = prev.slice();
                      next[i] = { src: '', name: '', updatedAt: Date.now() };
                      return next;
                    });
                    if (picked === i) onPick(null);
                  }}
                  className="rounded-lg px-2 py-1 text-[11px] font-black border bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  title="清空该格"
                >
                  清空
                </button>
              </div>

              <input
                id={inputId}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  pickFile(i, f);
                  e.target.value = '';
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="text-[11px] text-slate-500 mt-2">
        小提示：不用纠结“画得像不像”，重点是 <span className="font-black">风格一致</span> + <span className="font-black">结构清晰</span>。
      </div>
    </div>
  );
};

const ColorLab: React.FC<{
  color: string;
  setColor: (c: string) => void;
}> = ({ color, setColor }) => {
  const valid = /^#([0-9a-fA-F]{6})$/.test(color.trim());
  const safeColor = valid ? color.trim() : '#00F2FF';
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-black text-slate-900">配色实验：确定核心色值（主色）</div>
          <div className="text-sm text-slate-600 mt-1">目标：让团队的 UI、海报、机器人视觉“同一种气质”。</div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={safeColor}
            onChange={(e) => setColor(e.target.value)}
            className="h-10 w-12 rounded-lg border border-slate-200 bg-white"
            title="选择颜色"
          />
          <input
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-28 rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30"
            placeholder="#00F2FF"
          />
        </div>
      </div>

      <div className="mt-3 grid md:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-900 text-white">
            <div className="text-xs font-black text-white/70">预览（投屏看得清）</div>
            <div className="mt-3 rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-black">六足机器人 · 视觉识别</div>
                  <div className="text-[12px] text-white/70 mt-1">主色只选 1 个，其他都是配角。</div>
                </div>
                <div className="size-10 rounded-2xl" style={{ background: safeColor }} />
              </div>
              <div className="mt-4 flex items-center gap-2">
                <button type="button" className="rounded-xl px-3 py-2 text-xs font-black text-slate-900 bg-white">
                  主按钮
                </button>
                <button
                  type="button"
                  className="rounded-xl px-3 py-2 text-xs font-black border"
                  style={{ borderColor: safeColor, color: safeColor }}
                >
                  次按钮
                </button>
                <span className="ml-auto text-[11px] font-black px-2 py-1 rounded-lg" style={{ background: safeColor, color: '#0b1220' }}>
                  强调色
                </span>
              </div>
            </div>
          </div>
          <div className="p-3 bg-white border-t border-slate-200">
            <div className="text-xs font-black text-slate-700">给 IDE 的 CSS 变量（复制到你的主题变量里）</div>
            <pre className="mt-2 text-[12px] bg-slate-50 border border-slate-200 rounded-xl p-3 overflow-auto">{`:root {\n  --team-accent: ${safeColor};\n}\n`}</pre>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
          <div className="text-xs font-black text-slate-700 mb-2">重点知识点：<HexapodGlossaryTerm term="视觉识别系统（VIS）" /></div>
          <div className="text-sm text-slate-700 leading-relaxed">
            VIS 就像“校服/队服”：大家一眼就知道你是谁。最简单的一步就是选一个 <span className="font-black">主色</span>，并在所有页面/海报/作品里重复使用。
          </div>
          <details className="mt-3 rounded-xl bg-white border border-slate-200 p-3">
            <summary className="cursor-pointer select-none text-xs font-black text-slate-800">课本对照与课程标准</summary>
            <div className="mt-2 text-[12px] text-slate-700 leading-relaxed space-y-2">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                <div className="text-[11px] font-black text-slate-500 mb-1">课本对照（常见说法）</div>
                <div>
                  在美术/艺术课本里，这类内容常出现为 <span className="font-black">“色彩的对比与统一”</span>、<span className="font-black">“设计与生活”</span>、或“标志/海报的统一风格”。
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['cn_art_2022'] as const).map((sid) => (
                  <a
                    key={sid}
                    href={STANDARDS[sid].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-black bg-white hover:bg-slate-50 border border-slate-200 rounded-full px-3 py-1.5"
                    title={STANDARDS[sid].title}
                  >
                    <span className="material-symbols-outlined text-[16px]">bookmark</span>
                    {STANDARDS[sid].course}标准：{STANDARDS[sid].matchLabel}
                  </a>
                ))}
              </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
};

export const Week3AestheticsAIView: React.FC<{
  storageKeyPrefix: string;
  onBackToWeek2: () => void;
  onOpenIDE: () => void;
  onGoToWeek4?: () => void;
  onExportLocalData?: () => void;
  week4Unlocked?: boolean;
  lessonsCompleted: number[];
  onCompleteLesson: (lesson: 1 | 2 | 3 | 4) => void;
  getSubmission: (lesson: 1 | 2 | 3 | 4, fieldId: string) => string;
  onSubmitText: (lesson: 1 | 2 | 3 | 4, fieldId: string, value: string) => void;
  canCompleteLesson: (lesson: 1 | 2 | 3 | 4) => boolean;
  getBlockReason: (lesson: 1 | 2 | 3 | 4) => string;
}> = ({
  storageKeyPrefix,
  onBackToWeek2,
  onOpenIDE,
  onGoToWeek4,
  onExportLocalData,
  week4Unlocked,
  lessonsCompleted,
  onCompleteLesson,
  getSubmission,
  onSubmitText,
  canCompleteLesson,
  getBlockReason,
}) => {
  const { viewer, closeViewer, handleExternalLinkCapture } = useInPageExternalViewer();
  const isLessonCompleted = (lesson: 1 | 2 | 3 | 4) => lessonsCompleted.includes(lesson);
  const isLessonUnlocked = (lesson: 1 | 2 | 3 | 4) => (lesson === 1 ? true : isLessonCompleted((lesson - 1) as any));

  const [aestheticMode, setAestheticMode] = useState<'solid' | 'hollow'>('hollow');
  const [picked, setPicked] = useLocalStorageState<number | null>(`${storageKeyPrefix}_picked_v1`, null);
  const [primaryColor, setPrimaryColor] = useLocalStorageState<string>(`${storageKeyPrefix}_primary_color_v1`, '#00F2FF');

  const lessons = useMemo(
    () => [
      { id: 'w3l1', label: '第一课时', title: "0-45' 美学赏析：赛博 vs 自然", subtitle: '看懂“镂空”为何好看', gradient: 'bg-gradient-to-r from-slate-900 to-slate-800' },
      { id: 'w3l2', label: '第二课时', title: "45-90' AI 协作：Prompts 咒语", subtitle: '关键词公式 + 迭代', gradient: 'bg-gradient-to-r from-indigo-600 to-purple-700' },
      { id: 'w3l3', label: '第三课时', title: "90-135' Brainstorm：视觉看板", subtitle: '4 张草图 → 终极目标图', gradient: 'bg-gradient-to-r from-cyan-600 to-blue-700' },
      { id: 'w3l4', label: '第四课时', title: "135-180' 配色实验 + 反馈路演", subtitle: '主色变量 + 功能美学解释', gradient: 'bg-gradient-to-r from-emerald-600 to-teal-700' },
    ],
    [],
  );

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

  return (
    <>
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-[15px]" onClickCapture={handleExternalLinkCapture}>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-gray-900 mb-2">第 3 周：赛博美学与 AI 协作</h1>
            <p className="text-gray-500 text-sm mb-3">
              核心目标：学会与 AI 沟通（Prompt 工程），确立项目的视觉识别系统（VIS）。
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToWeek2}
            className="shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-sm font-black text-slate-800 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            返回 Week2
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm mt-1">
          <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.neutral}`}>
            <span className="material-symbols-outlined text-slate-500 text-base">schedule</span>
            <span className="text-slate-700 font-bold">4 课时 / 180分钟</span>
          </span>
          <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.team}`}>
            <span className="material-symbols-outlined text-violet-600 text-base">palette</span>
            <span className="text-violet-700 font-bold">赛博美学</span>
          </span>
          <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.focus}`}>
            <span className="material-symbols-outlined text-teal-600 text-base">smart_toy</span>
            <span className="text-teal-700 font-bold">AI 协作</span>
          </span>
        </div>
      </motion.div>

      {/* Lesson 1 */}
      <LessonFrame>
        <LessonHeader
          {...lessons[0]}
          locked={!isLessonUnlocked(1)}
        />
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-[15px]">
          <HollowVsSolidViz mode={aestheticMode} setMode={setAestheticMode} />
          <QuickSingleChoice
            question="工程师追求“镂空”的一个最常见原因是？"
            options={[
              { k: 'A', t: '让机器人更贵', tip: '不对。贵不贵不是目的。', ok: false },
              { k: 'B', t: '减重/散热/走线，让结构更“合理”', tip: '对！镂空经常和“功能”有关：更轻、更散热、更好装线。', ok: true },
              { k: 'C', t: '让舵机转得更快', tip: '不直接相关。速度更多和电机/电压/控制有关。', ok: false },
              { k: 'D', t: '让电池容量变大', tip: '不一定。镂空可能腾空间，但不是“容量必变大”。', ok: false },
            ]}
          />
          <SaveableTextArea
            id="w3-1-hollow-reason"
            label="为什么“镂空”会让结构更合理？"
            placeholder="例：镂空可以减重，还能散热/走线，让结构更像“骨架”，看起来也更科技。"
            rows={3}
            savedValue={getSubmission(1, 'hollow_reason')}
            onSubmit={(v) => onSubmitText(1, 'hollow_reason', v)}
          />
        </motion.div>
        <LessonCompleteButton
          locked={!isLessonUnlocked(1)}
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
            <PromptSpellLab />
            <QuickSingleChoice
              question="下面哪条“咒语”更容易让 AI 画出结构清晰的机器人？"
              options={[
                { k: 'A', t: '画一个很酷的机器人', tip: '太笼统了：主体/风格/材质/光效都不明确。', ok: false },
                { k: 'B', t: '六足机器人，赛博，金属，蓝光，结构清晰，关节可见', tip: '对！关键词越清楚，结果越可控。', ok: true },
                { k: 'C', t: '机器人，随便画', tip: '不对：你把选择权都交给 AI 了。', ok: false },
                { k: 'D', t: '不要太好看', tip: '不清楚：否定句难执行，也没有正向目标。', ok: false },
              ]}
            />
            <SaveableTextArea
              id="w3-2-prompt-spell"
              label="把你们这组的 Prompt 咒语写下来"
              placeholder="把你们“主体/风格/材质/光效/补充”写成一条可复制的咒语。"
              rows={3}
              savedValue={getSubmission(2, 'prompt_spell')}
              onSubmit={(v) => onSubmitText(2, 'prompt_spell', v)}
            />
            <div className={`rounded-2xl p-4 text-sm text-slate-700 ${HEXAPOD_THEME.surfaces.team}`}>
              小技巧：每次只改一个关键词（比如只改材质），更容易看出“哪个词产生了什么变化”。
            </div>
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
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <div className="font-black text-slate-900">先做 <HexapodGlossaryTerm term="情绪板" /></div>
              <div className="mt-2 text-sm leading-relaxed text-slate-700">
                把喜欢的颜色、材质、造型和参考图片先放在一起，团队会更快达成一致，再去挑终极目标图。
              </div>
            </div>
            <ImageFourUpPicker
              storageKey={`${storageKeyPrefix}_brainstorm_v1`}
              picked={picked}
              onPick={setPicked}
              onOpenIDE={onOpenIDE}
            />
            <SaveableTextArea
              id="w3-3-target-choice"
              label="你选了哪张终极目标图？为什么？"
              placeholder="例：我选 #2。理由：骨架更清晰，关节更像三段式，散热孔也更合理。"
              rows={3}
              savedValue={getSubmission(3, 'target_choice')}
              onSubmit={(v) => onSubmitText(3, 'target_choice', v)}
            />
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
            <ColorLab color={primaryColor} setColor={setPrimaryColor} />
            <SaveableTextArea
              id="w3-4-core-color"
              label="你们的核心色值是什么？"
              placeholder="例：#00F2FF（电光青）"
              rows={3}
              savedValue={getSubmission(4, 'core_color')}
              onSubmit={(v) => onSubmitText(4, 'core_color', v)}
            />
            <SaveableTextArea
              id="w3-4-functional-aesthetic"
              label="看着终极目标图，说清楚哪里像散热、哪里放电池、传感器在哪里、为什么这么设计"
              placeholder="提示：看着你们的终极目标图，说清楚：哪里像散热？哪里放电池？传感器在哪里？为什么这么设计？"
              rows={3}
              savedValue={getSubmission(4, 'functional_aesthetics')}
              onSubmit={(v) => onSubmitText(4, 'functional_aesthetics', v)}
            />
            <details className="rounded-2xl bg-white border border-slate-200 p-4">
              <summary className="cursor-pointer select-none font-black text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-slate-500">campaign</span>
                下课钩子（竞赛动员）
              </summary>
              <div className="mt-2 text-sm text-slate-700 leading-relaxed">
                “下周我们将把这些美妙的想法写成正式的比赛宣言，我们要去拿奖了！”
              </div>
              <div className="mt-3 text-[12px] text-slate-600">
                课后挑战：把你的 Prompt + 主色 + 终极目标图，整理成 1 页“视觉识别卡”（同学一看就懂你们的风格）。
              </div>
            </details>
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

      <div className="mt-6 rounded-2xl bg-slate-900 border border-slate-700 p-5 text-white">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-black">Week 3 完成</div>
            <div className="text-sm text-slate-200 mt-1">准备进入 Week 4：开题汇报与竞赛对接</div>
          </div>
          <button
            type="button"
            onClick={() => (week4Unlocked ? onGoToWeek4?.() : null)}
            className={`rounded-xl px-4 py-3 text-xs font-black flex items-center gap-2 border ${
              week4Unlocked
                ? 'bg-white text-slate-900 border-white hover:brightness-95 active:brightness-90'
                : 'bg-white/10 border-white/10 text-white/70 cursor-not-allowed'
            }`}
            title={week4Unlocked ? '进入 Week 4' : '完成 Week 3 后解锁'}
          >
            <span className="material-symbols-outlined text-[18px]">{week4Unlocked ? 'arrow_forward' : 'lock'}</span>
            进入 Week 4
          </button>
        </div>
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
