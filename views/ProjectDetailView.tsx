
import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { LearningProgressStore, LessonNumber, Project, SubmissionsStore, ViewState, WeekNumber } from '../types';

// 动态导入 Week 视图
const Week2MechanicalView = lazy(() =>
  import('./Week2MechanicalView').then(m => ({ default: m.Week2MechanicalView }))
);
const Week3AestheticsAIView = lazy(() =>
  import('./Week3AestheticsAIView').then(m => ({ default: m.Week3AestheticsAIView }))
);
const Week4PitchCompetitionView = lazy(() =>
  import('./Week4PitchCompetitionView').then(m => ({ default: m.Week4PitchCompetitionView }))
);

import { ConfettiBurst } from '../components/ConfettiBurst';
import { HexapodGlossaryPanel, HexapodGlossaryTerm } from '../components/HexapodGlossary';
import { LessonCompleteButton, LessonFrame } from '../components/LessonUI';
import { LessonTimelineNav } from '../components/LessonTimelineNav';
import { useLocalStorageState } from '../storage';
import { SaveableTextArea } from '../components/SaveableTextArea';
import { StudentAIAssistantDock, StudentAIAssistantProvider } from '../components/StudentAIAssistant';
import type { SyncStatus } from '../components/SyncStatusBadge';
import { InPageExternalViewer, useInPageExternalViewer } from '../components/course/InPageExternalViewer';
import { HEXAPOD_THEME } from '../components/hexapodTheme';
import {
  fetchProjectProgress,
  fetchProjectSubmissions,
  saveProjectProgress,
  saveProjectSubmissions,
} from '../api';
import { AbilityScoreCard } from '../components/AbilityScoreCard';
import { AbilityScoreRadar } from '../components/AbilityScoreRadar';
import { fetchAbilityScore } from '../apiClient';
import tenTonCover from '../十吨级.png';
import hexapodCaseImage from '../六足机器人案例.png';
import week2OutlineImage from '../2W.png';
import week3OutlineImage from '../3W.png';
import _servoSpec1 from '../35kg舵机参数1.jpg';
import _servoSpec2 from '../35kg舵机参数2.jpg';
import moodFormImg from '../6-1.jpg';
import moodDetailsGif from '../6-2.gif';
import moodExtra3 from '../6-3.webp';
import moodExtra4 from '../6-4.webp';
import moodExtra5 from '../6-5.jpg';
import moodExtra6 from '../6-6.jpeg';
import moodMoodImg from '../6-7.jpg';
import moodStructureImg from '../6-8.png';
import moodMaterial2 from '../材质.jpg';
import moodMaterial3 from '../材质3.webp';
import moodMaterialImg from '../材质1.png';
import moodColorImg from '../配色.jpg';

interface ProjectDetailViewProps {
  project: Project;
  userId: string;
  onBack: () => void;
  setView: (view: ViewState) => void;
  progressStore: LearningProgressStore;
  setProgressStore: React.Dispatch<React.SetStateAction<LearningProgressStore>>;
  submissionsStore: SubmissionsStore;
  setSubmissionsStore: React.Dispatch<React.SetStateAction<SubmissionsStore>>;
  onExportLocalData: () => void;
}

const shuffle = <T,>(arr: T[]) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const HEXAPOD_WEEK_META: Record<
  WeekNumber,
  {
    eyebrow: string;
    title: string;
    summary: string;
    badge: string;
    badgeClass: string;
    gradient: string;
    keywords: string[];
  }
> = {
  1: {
    eyebrow: '认知启蒙',
    title: '未来工程师启航',
    summary: '先建立仿生机器人认知，打破“高科技很遥远”的距离感，进入造物心流。',
    badge: '职业唤醒',
    badgeClass: 'bg-blue-50 text-blue-700',
    gradient: 'from-sky-500 via-cyan-500 to-blue-600',
    keywords: ['仿生机器人', '职业认知', '工程启蒙'],
  },
  2: {
    eyebrow: '机械结构解析',
    title: '从腿部到整机',
    summary: '拆分六足机器人核心结构，理解关节、舵机、自由度和整机映射关系。',
    badge: '结构工程',
    badgeClass: 'bg-cyan-50 text-cyan-700',
    gradient: 'from-cyan-500 via-sky-500 to-blue-500',
    keywords: ['18自由度', '舵机映射', '拆解复原'],
  },
  3: {
    eyebrow: '赛博美学与 AI 协作',
    title: '让功能长出美感',
    summary: '把结构理解带入外观设计，用 AI 协作完成赛博风格的造型探索与表达。',
    badge: 'AI 协作',
    badgeClass: 'bg-violet-50 text-violet-700',
    gradient: 'from-indigo-500 via-violet-500 to-fuchsia-500',
    keywords: ['情绪板', '提示词', '视觉方案'],
  },
  4: {
    eyebrow: '开题汇报与竞赛对接',
    title: '把项目讲清楚',
    summary: '对标赛事标准整理方案、证据与表达，形成可展示、可答辩的项目故事。',
    badge: '成果发布',
    badgeClass: 'bg-amber-50 text-amber-700',
    gradient: 'from-amber-400 via-orange-400 to-rose-500',
    keywords: ['申报书', 'Pitch', '竞赛表达'],
  },
};

type LivePreviewState =
  | { type: 'movement'; position: { x: number; y: number } }
  | { type: 'color'; bgColor: string }
  | { type: 'size'; fontSize: number }
  | { type: 'pixel'; pixelSize: number };

const HexapodOverviewLanding: React.FC<{
  projectTitle: string;
  overallProgress: number;
  weeks: Array<{
    week: WeekNumber;
    unlocked: boolean;
    completed: boolean;
    completedLessons: number;
    totalLessons: number;
  }>;
  onOpenWeek: (week: WeekNumber) => void;
  onViewLearningPath: () => void;
}> = ({ projectTitle, overallProgress, weeks, onOpenWeek, onViewLearningPath }) => {
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);

  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm md:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(56,189,248,0.16),_transparent_35%),radial-gradient(circle_at_bottom_left,_rgba(14,165,233,0.10),_transparent_35%)]" />
        <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center">
          <div className="flex min-h-[320px] flex-col justify-center md:min-h-[420px] lg:h-[500px]">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-sm font-black text-sky-700">
                <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                当前挑战：六足机器人实战营
              </div>

              <div className="space-y-5">
                <h1 className="text-4xl font-black leading-[1.3] text-slate-900 md:text-5xl md:leading-[1.35]">
                  仿生机器人
                  <br />
                  <span className="bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green bg-clip-text text-transparent">
                    + 工程实战
                  </span>
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-slate-600">
                  这是一条从认知启蒙到竞赛表达的四周学习路线。我们会先看懂机器人为什么“像生物”，再拆结构、做审美、
                  用 AI 协作，最后把项目整理成可以展示和答辩的成果。
                </p>
              </div>
            </div>

            <div className="space-y-6 pt-8">
              <div className="flex flex-wrap gap-3 text-sm">
                <span className="rounded-full bg-slate-100 px-3 py-1 font-black text-slate-700">4 周 / 16 课时</span>
                <span className="rounded-full bg-blue-50 px-3 py-1 font-black text-blue-700">仿生启蒙</span>
                <span className="rounded-full bg-cyan-50 px-3 py-1 font-black text-cyan-700">结构工程</span>
                <span className="rounded-full bg-violet-50 px-3 py-1 font-black text-violet-700">AI 协作</span>
                <span className="rounded-full bg-amber-50 px-3 py-1 font-black text-amber-700">竞赛表达</span>
              </div>

              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={onViewLearningPath}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-900 bg-slate-900 px-6 py-3 text-sm font-black text-white shadow-[0_12px_28px_rgba(15,23,42,0.16)] transition-all hover:-translate-y-0.5 hover:brightness-105"
                >
                  <span className="material-symbols-outlined text-[18px]">timeline</span>
                  查看四周路线
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWeek(1)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-primary/20 bg-primary/5 px-6 py-3 text-sm font-black text-primary transition-colors hover:bg-primary/10"
                >
                  <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                  进入 Week 1
                </button>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <div className="text-xs font-black text-slate-500">总进度</div>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green transition-all"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
                <div className="text-sm font-black text-slate-900">{overallProgress}%</div>
              </div>
            </div>
          </div>

          <div className="relative flex min-h-[280px] items-stretch self-center md:min-h-[360px] lg:h-[460px]">
            <div className="w-full overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-950 p-3 shadow-[0_20px_50px_rgba(15,23,42,0.18)]">
              <div className="relative h-full min-h-[256px] overflow-hidden rounded-[1.5rem] lg:h-[436px]">
                <img src={hexapodCaseImage} alt={`${projectTitle} 总览视觉`} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-black text-slate-900">
                  六足机器人项目总览
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-cyan-400/90 px-3 py-1 text-xs font-black text-slate-950">仿生结构</span>
                  <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-black text-slate-950">工程拆解</span>
                  <span className="rounded-full bg-amber-300/90 px-3 py-1 text-xs font-black text-slate-950">竞赛表达</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setIsOverviewOpen((prev) => !prev)}
          className="flex w-full items-center justify-between px-6 py-5 text-left transition-colors hover:bg-slate-50"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <span className="material-symbols-outlined text-[24px]">menu_book</span>
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">课程综述与学习地图</h2>
              <p className="mt-1 text-sm font-medium text-slate-500">4 周路线 · 工程认知 · 仿生结构 · AI 协作 · 竞赛表达</p>
            </div>
          </div>
          <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 transition-all ${isOverviewOpen ? 'rotate-180 text-primary' : 'text-slate-400'}`}>
            <span className="material-symbols-outlined text-[22px]">expand_more</span>
          </div>
        </button>

        <div className={`overflow-hidden transition-all duration-500 ${isOverviewOpen ? 'max-h-[1600px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="space-y-6 border-t border-slate-100 bg-slate-50/80 p-6">
            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                  <span className="material-symbols-outlined text-[18px] text-primary">info</span>
                  课程基本信息
                </div>
                <div className="mt-4 space-y-2 text-sm leading-relaxed text-slate-600">
                  <p><span className="font-black text-slate-900">课程时长：</span>4 周 16 课时（每课时 45 分钟）</p>
                  <p><span className="font-black text-slate-900">核心主题：</span>六足机器人认知、结构、外观与竞赛表达</p>
                  <p><span className="font-black text-slate-900">学习方式：</span>看案例、做拆解、搭逻辑、用 AI、做展示</p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                  <span className="material-symbols-outlined text-[18px] text-cyan-600">hub</span>
                  能力主线
                </div>
                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <p><span className="font-black text-slate-900">认知能力：</span>看懂仿生机器人与真实生物的相似和差异。</p>
                  <p><span className="font-black text-slate-900">工程能力：</span>理解舵机、自由度、结构拆解与映射关系。</p>
                  <p><span className="font-black text-slate-900">表达能力：</span>把方案整理成可评审、可汇报的成果。</p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-black text-slate-900">
                  <span className="material-symbols-outlined text-[18px] text-amber-600">workspace_premium</span>
                  阶段成果
                </div>
                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <p><span className="font-black text-slate-900">Week 1：</span>形成认知记录与团队初始工程视角。</p>
                  <p><span className="font-black text-slate-900">Week 2：</span>完成结构拆解、通道映射与 SOP 记录。</p>
                  <p><span className="font-black text-slate-900">Week 3-4：</span>生成外观方案、申报书与 Pitch 表达。</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-base font-black text-slate-900">
                <span className="material-symbols-outlined text-[20px] text-primary">verified</span>
                上海市课程标准对标
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-black text-slate-900">信息科技（2022 版）</div>
                  <div className="mt-1 text-xs font-bold text-slate-500">计算思维 · 数字化学习与创新</div>
                  <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
                    <p>通过六足机器人案例理解“结构、控制、反馈”的系统关系，建立过程与控制的基础认知。</p>
                    <p>在拆解、映射、AI 协作和项目表达中，完成“观察问题 → 组织信息 → 形成方案 → 展示改进”的完整学习闭环。</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-black text-slate-900">劳动技术 / 综合实践</div>
                  <div className="mt-1 text-xs font-bold text-slate-500">技术体验 · 工程思维 · 项目实践</div>
                  <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
                    <p>通过结构拆解、SOP 记录和竞赛表达，培养学生把抽象想法落成可执行步骤的能力。</p>
                    <p>在团队协作、材料观察、外观方案与路演展示中，形成“分析问题、分工协作、迭代完善”的工程实践意识。</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="hexapod-learning-roadmap" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">学习路线</div>
            <h2 className="mt-1 text-2xl font-black text-slate-900">学习瀑布流入口</h2>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {weeks.map(({ week, unlocked, completed, completedLessons, totalLessons }) => {
            const meta = HEXAPOD_WEEK_META[week];
            return (
              <button
                key={week}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onOpenWeek(week)}
                className={`group overflow-hidden rounded-[1.75rem] border text-left transition-all ${
                  unlocked
                    ? 'border-slate-200 bg-white shadow-sm hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(15,23,42,0.12)]'
                    : 'cursor-not-allowed border-slate-200 bg-slate-100/80 opacity-70'
                }`}
              >
                <div className={`h-2 bg-gradient-to-r ${meta.gradient}`} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Week {week}</div>
                      <div className="mt-2 text-xl font-black text-slate-900">{meta.title}</div>
                      <div className="mt-1 text-sm font-bold text-slate-500">{meta.eyebrow}</div>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${meta.badgeClass}`}>
                      {completed ? '已完成' : meta.badge}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-600">{meta.summary}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {meta.keywords.map((keyword) => (
                      <span key={keyword} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">
                        {keyword}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div className="text-sm font-black text-slate-900">
                      已完成 {completedLessons}/{totalLessons} 课时
                    </div>
                    <div className="flex items-center gap-2 text-sm font-black text-primary">
                      <span>{unlocked ? '进入本周' : '完成上一周后解锁'}</span>
                      <span className="material-symbols-outlined text-[18px]">
                        {completed ? 'verified' : unlocked ? 'arrow_forward' : 'lock'}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <HexapodGlossaryPanel />
    </>
  );
};

// 实时代码预览组件
const LiveCodePreview: React.FC<{
  type: 'movement' | 'color' | 'size' | 'pixel';
  title: string;
  description: string;
  onStateChange?: (state: LivePreviewState) => void;
}> = ({ type, title, description, onStateChange }) => {
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [bgColor, setBgColor] = useState('#3b82f6');
  const [fontSize, setFontSize] = useState(16);
  const [pixelSize, setPixelSize] = useState(4);

  useEffect(() => {
    if (!onStateChange) return;
    if (type === 'movement') onStateChange({ type: 'movement', position });
    if (type === 'color') onStateChange({ type: 'color', bgColor });
    if (type === 'size') onStateChange({ type: 'size', fontSize });
    if (type === 'pixel') onStateChange({ type: 'pixel', pixelSize });
  }, [bgColor, fontSize, onStateChange, pixelSize, position, type]);

  if (type === 'movement') {
    return (
      <div className="bg-slate-900 rounded-xl p-4 border border-slate-700">
        <div className="text-xs text-gray-400 mb-2">{title}</div>
        <div className="relative h-32 bg-slate-800 rounded-lg overflow-hidden mb-3">
          <div 
            className="absolute w-6 h-6 bg-cyan-500 rounded transition-all duration-200 flex items-center justify-center text-xs"
            style={{ left: `${position.x}%`, top: `${position.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            🤖
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1">
          <div></div>
          <button onClick={() => setPosition(p => ({...p, y: Math.max(10, p.y - 20)}))} className="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded">↑</button>
          <div></div>
          <button onClick={() => setPosition(p => ({...p, x: Math.max(10, p.x - 20)}))} className="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded">←</button>
          <button onClick={() => setPosition({ x: 50, y: 50 })} className="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded">○</button>
          <button onClick={() => setPosition(p => ({...p, x: Math.min(90, p.x + 20)}))} className="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded">→</button>
          <div></div>
          <button onClick={() => setPosition(p => ({...p, y: Math.min(90, p.y + 20)}))} className="bg-slate-700 hover:bg-slate-600 text-white text-xs py-1 rounded">↓</button>
          <div></div>
        </div>
        <p className="text-[10px] text-gray-500 mt-2">{description}</p>
      </div>
    );
  }

  if (type === 'color') {
    const colors = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#ec4899'];
    return (
      <div className="bg-slate-900 rounded-xl p-4 border border-slate-700">
        <div className="text-xs text-gray-400 mb-2">{title}</div>
        <div className="h-20 rounded-lg mb-3 transition-colors duration-300 flex items-center justify-center" style={{ backgroundColor: bgColor }}>
          <span className="text-white font-bold text-sm">{bgColor}</span>
        </div>
        <div className="flex gap-1 flex-wrap">
          {colors.map(c => (
            <button key={c} onClick={() => setBgColor(c)} className="w-6 h-6 rounded border-2 border-white/20 hover:scale-110 transition-transform" style={{ backgroundColor: c }} />
          ))}
        </div>
        <p className="text-[10px] text-gray-500 mt-2">{description}</p>
      </div>
    );
  }

  if (type === 'size') {
    return (
      <div className="bg-slate-900 rounded-xl p-4 border border-slate-700">
        <div className="text-xs text-gray-400 mb-2">{title}</div>
        <div className="h-20 bg-slate-800 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
          <span className="text-white font-bold transition-all duration-200" style={{ fontSize: `${fontSize}px` }}>Hello!</span>
        </div>
        <input 
          type="range" min="12" max="32" value={fontSize} 
          onChange={(e) => setFontSize(Number(e.target.value))}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-gray-500 mt-1">
          <span>12px</span>
          <span>{fontSize}px</span>
          <span>32px</span>
        </div>
        <p className="text-[10px] text-gray-500 mt-2">{description}</p>
      </div>
    );
  }

  if (type === 'pixel') {
    return (
      <div className="bg-slate-900 rounded-xl p-4 border border-slate-700">
        <div className="text-xs text-gray-400 mb-2">{title}</div>
        <div className="h-20 bg-slate-800 rounded-lg mb-3 flex items-center justify-center">
          <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(8, ${pixelSize * 2}px)` }}>
            {[...Array(64)].map((_, i) => (
              <div key={i} className="aspect-square rounded-sm" style={{ 
                width: `${pixelSize * 2}px`,
                backgroundColor: [10,11,12,13,18,21,26,29,34,37,42,45,50,51,52,53].includes(i) ? '#22c55e' : '#1e293b'
              }} />
            ))}
          </div>
        </div>
        <input 
          type="range" min="2" max="6" value={pixelSize}
          onChange={(e) => setPixelSize(Number(e.target.value))}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
        />
        <p className="text-[10px] text-gray-500 mt-2">{description}</p>
      </div>
    );
  }

  return null;
};

// 搜索看板组件
const SearchMoodboard: React.FC<{ storageKey: string }> = ({ storageKey }) => {
  const [nonce, setNonce] = useState(0);
  const [showMindmap, setShowMindmap] = useState(false);
  const [sixBoard, setSixBoard] = useLocalStorageState<
    Record<string, { src: string; title: string; updatedAt: number }>
  >(`${storageKey}_six_board_v1`, {});

  const LIB: Record<string, { title: string; src: string }[]> = {
    form: [
      { title: '形态参考 1', src: moodFormImg },
      { title: '形态参考 2', src: moodExtra3 },
      { title: '形态参考 3', src: tenTonCover },
      { title: '形态参考 4', src: hexapodCaseImage },
    ],
    structure: [
      { title: '结构参考 1', src: moodStructureImg },
      { title: '结构参考 2', src: '/hexapod/hexapod_overview.svg' },
      { title: '结构参考 3', src: '/hexapod/hexapod_leg_exploded.svg' },
      { title: '结构参考 4', src: week2OutlineImage },
    ],
    details: [
      { title: '细节参考 1', src: moodDetailsGif },
      { title: '细节参考 2', src: '/servo-teardown/servo_external.png' },
      { title: '细节参考 3', src: '/servo-teardown/servo_exploded.png' },
      { title: '细节参考 4', src: moodExtra4 },
    ],
    material: [
      { title: '材质参考 1', src: moodMaterialImg },
      { title: '材质参考 2', src: moodMaterial2 },
      { title: '材质参考 3', src: moodMaterial3 },
      { title: '材质参考 4', src: moodExtra5 },
    ],
    color: [
      { title: '配色参考 1', src: moodColorImg },
      { title: '配色参考 2', src: moodExtra6 },
      { title: '配色参考 3', src: week3OutlineImage },
    ],
    mood: [
      { title: '氛围词参考 1', src: moodMoodImg },
      { title: '氛围词参考 2', src: tenTonCover },
      { title: '氛围词参考 3', src: moodExtra5 },
    ],
  };

  const pickSuggestion = (key: keyof typeof LIB) => {
    const list = LIB[key] ?? [];
    if (!list.length) return { title: '建议', src: '' };
    return list[nonce % list.length];
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-indigo-100">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h4 className="font-bold text-indigo-800 flex items-center gap-2">
          <span className="material-symbols-outlined">image_search</span>
          灵感看板
        </h4>
        <div className="flex items-center gap-2">
          <a
            href="https://cn.bing.com/images/search?q=%E5%85%AD%E8%B6%B3%20%E6%9C%BA%E5%99%A8%E4%BA%BA%20%E6%83%85%E7%BB%AA%E6%9D%BF%20%E5%B7%A5%E4%B8%9A%E8%AE%BE%E8%AE%A1"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg inline-flex items-center gap-1"
            title="打开必应图片搜索（新标签页）"
          >
            <span className="material-symbols-outlined text-[16px]">travel_explore</span>
            必应搜图
          </a>
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 mb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-black text-slate-800">工业设计情绪板（Mood Board）示例</div>
          <div className="text-xs text-slate-600 font-bold">一句话：把“想要的感觉”变成可视化素材</div>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3">
          {[
            { label: '形态', src: moodFormImg },
            { label: '结构', src: moodStructureImg },
            { label: '细节', src: moodDetailsGif },
            { label: '材质', src: moodMaterialImg },
            { label: '配色', src: moodColorImg },
            { label: '氛围词', src: moodMoodImg },
          ].map((x) => (
            <div key={x.label} className="rounded-lg overflow-hidden border border-slate-200 bg-white">
              <div className="aspect-square bg-slate-100">
                <img src={x.src} alt={x.label} className="w-full h-full object-cover" />
              </div>
              <div className="px-2 py-1 text-[11px] font-black text-slate-700">{x.label}</div>
            </div>
          ))}
        </div>
        <div className="text-[11px] text-slate-600 mt-2">
          举一反三：你可以把“你想要的机器人风格”拆成：形态/结构/细节/材质/配色/氛围词，然后再开始设计。
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="text-xs font-bold text-slate-700">
            思维导图框架（可打印/可投屏）
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`/moodboard/robot_moodboard_framework.svg?v=${nonce}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg inline-flex items-center gap-1"
              title="在新标签页打开 SVG"
            >
              <span className="material-symbols-outlined text-[16px]">open_in_new</span>
              打开 SVG
            </a>
            <button
              type="button"
              onClick={() => setShowMindmap((v) => !v)}
              className="text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">{showMindmap ? 'expand_less' : 'expand_more'}</span>
              {showMindmap ? '收起' : '展开'}
            </button>
          </div>
        </div>
        {showMindmap ? (
          <div className="mt-3 rounded-xl bg-white border border-slate-200 overflow-hidden">
            <img
              src={`/moodboard/robot_moodboard_framework.svg?v=${nonce}`}
              alt="机器人设计风格情绪板 · 六维拆解框架（思维导图）"
              className="w-full h-auto block"
            />
          </div>
        ) : null}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="text-sm font-black text-slate-800">我的灵感库：</div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setNonce((n) => n + 1)}
              className="text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg inline-flex items-center gap-1"
              title="刷新本地参考建议（不会覆盖你已上传的图片）"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span>
              换一换
            </button>
            <div className="text-[11px] text-slate-500">点击卡片上传图片（会保存在本地）</div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {(
            [
              { key: 'form', label: '形态', hint: '外轮廓/比例/姿态' },
              { key: 'structure', label: '结构', hint: '骨架/关节/装配' },
              { key: 'details', label: '细节', hint: '螺丝/灯/接口' },
              { key: 'material', label: '材质', hint: '金属/塑料/纹理' },
              { key: 'color', label: '配色', hint: '主色/点缀/对比' },
              { key: 'mood', label: '氛围词', hint: '感觉/气质/故事' },
            ] as const
          ).map((d) => {
            const saved = sixBoard[d.key];
            const suggested = pickSuggestion(d.key as any);
            const shownSrc = saved?.src ?? suggested.src;
            const shownTitle = saved?.title ?? suggested.title;
            const inputId = `mood_upload_${d.key}`;
            return (
              <div key={d.key} className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
                <button
                  type="button"
                  onClick={() => document.getElementById(inputId)?.click()}
                  className="w-full text-left"
                  title="点击上传图片"
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    {shownSrc ? (
                      <img src={shownSrc} alt={shownTitle} className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                        <span className="material-symbols-outlined text-5xl">image</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between gap-2">
                      <div>
                        <div className="text-white text-sm font-black">{d.label}</div>
                        <div className="text-white/80 text-[11px] font-semibold">{d.hint}</div>
                      </div>
                      <div className="text-white/90 text-[11px] font-bold bg-white/10 border border-white/20 px-2 py-1 rounded-lg">
                        {saved ? '已上传' : '建议'}
                      </div>
                    </div>
                    {saved ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSixBoard((prev) => {
                            const next = { ...prev };
                            delete next[d.key];
                            return next;
                          });
                        }}
                        className="absolute top-2 right-2 size-9 rounded-full bg-black/40 hover:bg-black/55 flex items-center justify-center"
                        title="清除该卡片图片"
                      >
                        <span className="material-symbols-outlined text-white text-[18px]">close</span>
                      </button>
                    ) : null}
                  </div>
                  <div className="p-3 bg-white">
                    <div className="text-xs font-black text-slate-800 line-clamp-1">{shownTitle}</div>
                    <div className="text-[11px] text-slate-500 mt-1">点击上传，或点“换一换”看更多本地参考</div>
                  </div>
                </button>
                <input
                  id={inputId}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const { compressImage } = await import('../utils/imageCompression');
                      const compressedDataUrl = await compressImage(f);
                      setSixBoard((prev) => ({
                        ...prev,
                        [d.key]: { src: compressedDataUrl, title: f.name, updatedAt: Date.now() },
                      }));
                    } catch (error) {
                      alert(error instanceof Error ? error.message : '图片压缩失败');
                    }
                    e.target.value = '';
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// 团队成员组件
const TeamMemberInput: React.FC<{
  members: string[];
  setMembers: (members: string[]) => void;
}> = ({ members, setMembers }) => {
  const addMember = () => {
    if (members.length < 5) {
      setMembers([...members, '']);
    }
  };

  const updateMember = (index: number, value: string) => {
    const newMembers = [...members];
    newMembers[index] = value;
    setMembers(newMembers);
  };

  const removeMember = (index: number) => {
    if (members.length > 1) {
      setMembers(members.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="space-y-2">
      {members.map((member, index) => (
        <div key={index} className="flex gap-2">
          <input 
            type="text" 
            value={member}
            onChange={(e) => updateMember(index, e.target.value)}
            className="flex-1 rounded-lg border-pink-200 p-2 text-sm" 
            placeholder={`成员${index + 1}：姓名 - 负责...`} 
          />
          {members.length > 1 && (
            <button 
              onClick={() => removeMember(index)}
              className="w-8 h-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-sm">remove</span>
            </button>
          )}
        </div>
      ))}
      {members.length < 5 && (
        <button 
          onClick={addMember}
          className="w-full py-2 border-2 border-dashed border-pink-200 rounded-lg text-pink-500 text-sm font-medium hover:border-pink-400 hover:bg-pink-50 transition-colors flex items-center justify-center gap-1"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          添加成员
        </button>
      )}
    </div>
  );
};

// Logo上传组件
const LogoUploader: React.FC<{
  logo: string | null;
  setLogo: (logo: string | null) => void;
}> = ({ logo, setLogo }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const { compressImage } = await import('../utils/imageCompression');
        const compressedDataUrl = await compressImage(file);
        setLogo(compressedDataUrl);
      } catch (error) {
        alert(error instanceof Error ? error.message : '图片压缩失败');
      }
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLogo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {logo ? (
        <div 
          onClick={handleClick}
          className="relative rounded-lg overflow-hidden cursor-pointer group aspect-square w-full max-w-[140px] border border-pink-200 bg-slate-100"
        >
          <img src={logo} alt="Team Logo" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <span className="text-white text-xs">更换</span>
            <button 
              onClick={handleRemove}
              className="bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs"
            >
              ×
            </button>
          </div>
        </div>
      ) : (
        <div 
          onClick={handleClick}
          className="border-2 border-dashed border-pink-200 rounded-lg p-2 flex flex-col items-center justify-center text-gray-400 hover:border-pink-400 hover:bg-pink-50 cursor-pointer transition-all aspect-square w-full max-w-[140px]"
        >
          <span className="material-symbols-outlined text-base">upload</span>
          <span className="text-sm mt-1">上传 Logo</span>
          <span className="text-[10px] text-gray-400 mt-1">建议方形</span>
        </div>
      )}
    </div>
  );
};

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  userId,
  onBack,
  setView,
  progressStore,
  setProgressStore,
  submissionsStore,
  setSubmissionsStore,
  onExportLocalData,
}) => {
  const { viewer, closeViewer, handleExternalLinkCapture } = useInPageExternalViewer();
  const LESSONS_PER_WEEK: Record<WeekNumber, number> = { 1: 4, 2: 4, 3: 4, 4: 4 };
  const lessonsPerWeek = (week: WeekNumber) => LESSONS_PER_WEEK[week] ?? 5;

  // 本地状态
  const [teamMembers, setTeamMembers] = useLocalStorageState<string[]>(`futureide_${project.id}_team_members_v1`, ['', '']);
  const [teamLogo, setTeamLogo] = useLocalStorageState<string | null>(`futureide_${project.id}_team_logo_v1`, null);
  const [bionicTraits, setBionicTraits] = useLocalStorageState<string[]>(`futureide_${project.id}_w1l1_bionic_traits_v1`, []);
  const [activeWeek, setActiveWeek] = useState<WeekNumber>(1);
  const [showOverview, setShowOverview] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [toolTourState, setToolTourState] = useState({
    movement: { x: 50, y: 50 },
    color: '#3b82f6',
    fontSize: 16,
    pixelSize: 4,
  });
  const bionicOptionList = useRef<string[]>(
    shuffle(['外形结构', '运动方式', '感知能力', '行为模式', '电池容量', '售价', '外壳颜色']),
  );

  // 能力评分状态
  const [abilityScore, setAbilityScore] = useState<any>(null);
  const [scoreLoading, setScoreLoading] = useState(false);

  // 使用自定义 hooks（注意：暂时保留原有同步逻辑以确保兼容性）
  const syncReadyRef = useRef(false);
  const lastProgressSyncHashRef = useRef('');
  const lastSubmissionsSyncHashRef = useRef('');
  const [, setProjectSyncStatus] = useState<SyncStatus>('idle');

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeWeek, showOverview]);

  // Migration: remove old "(干扰项)" suffix if present
  useEffect(() => {
    const mapping: Record<string, string> = {
      '电池容量（干扰项）': '电池容量',
      '售价（干扰项）': '售价',
      '外壳颜色（干扰项）': '外壳颜色',
    };
    if (!bionicTraits.some((x) => mapping[x])) return;
    setBionicTraits((prev) => prev.map((x) => mapping[x] ?? x));
  }, [bionicTraits, setBionicTraits]);

  // Migration: Week2 lesson count changed from 5 -> 4 (remove legacy "5" completion)
  useEffect(() => {
    const pid = project.id;
    const weekKey = '2';
    const current = progressStore.projects[pid]?.weeks?.[weekKey]?.lessonsCompleted ?? [];
    if (!current.includes(5 as any)) return;
    const next = current.filter((x) => x !== (5 as any));
    if (next.length === current.length) return;
    setProgressStore((prev) => {
      const proj = prev.projects[pid] ?? { weeks: {} };
      const weeks = proj.weeks ?? {};
      const existingWeek = weeks[weekKey] ?? { lessonsCompleted: [] };
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [pid]: {
            ...proj,
            weeks: {
              ...weeks,
              [weekKey]: { ...existingWeek, lessonsCompleted: next as any },
            },
          },
        },
      };
    });
  }, [project.id, progressStore.projects, setProgressStore]);

  // Migration: Week2 SOP moved from Lesson 5 -> Lesson 4
  useEffect(() => {
    const pid = project.id;
    const oldKey = submissionKey(2, 5, 'sop_task');
    const newKey = submissionKey(2, 4, 'sop_task');
    const oldVal = submissionsStore.projects[pid]?.[oldKey] ?? '';
    const newVal = submissionsStore.projects[pid]?.[newKey] ?? '';
    if (!String(oldVal).trim() || String(newVal).trim()) return;
    setSubmissionsStore((prev) => {
      const existing = prev.projects[pid] ?? {};
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [pid]: {
            ...existing,
            [newKey]: String(oldVal),
          },
        },
      };
    });
  }, [project.id, submissionsStore.projects, setSubmissionsStore]);

  const handleToolTourPreviewState = (s: LivePreviewState) => {
    setToolTourState((prev) => {
      if (s.type === 'movement') return { ...prev, movement: s.position };
      if (s.type === 'color') return { ...prev, color: s.bgColor };
      if (s.type === 'size') return { ...prev, fontSize: s.fontSize };
      return { ...prev, pixelSize: s.pixelSize };
    });
  };

  const submissionKey = (week: WeekNumber, lesson: LessonNumber, fieldId: string) => `${week}.${lesson}.${fieldId}`;

  // 加载能力评分
  useEffect(() => {
    const loadScore = async () => {
      try {
        setScoreLoading(true);
        const score = await fetchAbilityScore(project.id);
        setAbilityScore(score);
      } catch {
        // 如果没有评分记录，不显示错误
      } finally {
        setScoreLoading(false);
      }
    };

    loadScore();
  }, [project.id]);

  useEffect(() => {
    let cancelled = false;
    syncReadyRef.current = false;
    setProjectSyncStatus('syncing');

    const bootSync = async () => {
      let failed = false;

      try {
        const remoteProgress = await fetchProjectProgress(userId, project.id);
        if (cancelled) return;
        const remoteWeeks = (remoteProgress?.weeks ?? {}) as Record<string, unknown>;
        if (Object.keys(remoteWeeks).length > 0) {
          setProgressStore((prev) => ({
            ...prev,
            projects: {
              ...prev.projects,
              [project.id]: remoteProgress as unknown as LearningProgressStore['projects'][string],
            },
          }));
        }
      } catch {
        failed = true;
      }

      try {
        const remoteSubmissions = await fetchProjectSubmissions(userId, project.id);
        if (cancelled) return;
        if (Object.keys(remoteSubmissions).length > 0) {
          setSubmissionsStore((prev) => {
            const existing = prev.projects[project.id] ?? {};
            return {
              ...prev,
              projects: {
                ...prev.projects,
                [project.id]: {
                  ...existing,
                  ...remoteSubmissions,
                },
              },
            };
          });
        }
      } catch {
        failed = true;
      }

      if (!cancelled) {
        syncReadyRef.current = true;
        setProjectSyncStatus(failed ? 'offline' : 'synced');
      }
    };

    void bootSync();

    return () => {
      cancelled = true;
    };
  }, [project.id, setProgressStore, setSubmissionsStore, userId]);

  useEffect(() => {
    if (!syncReadyRef.current) return;

    const data = progressStore.projects[project.id];
    if (!data) return;

    const hash = JSON.stringify(data);
    if (hash === lastProgressSyncHashRef.current) return;
    lastProgressSyncHashRef.current = hash;

    const timer = window.setTimeout(() => {
      void (async () => {
        setProjectSyncStatus('syncing');
        try {
          await saveProjectProgress(userId, project.id, data as unknown as Record<string, unknown>);
          setProjectSyncStatus('synced');
        } catch {
          setProjectSyncStatus('offline');
        }
      })();
    }, 500);

    return () => window.clearTimeout(timer);
  }, [project.id, progressStore.projects, userId]);

  useEffect(() => {
    if (!syncReadyRef.current) return;

    const data = submissionsStore.projects[project.id] ?? {};
    const hash = JSON.stringify(data);
    if (hash === lastSubmissionsSyncHashRef.current) return;
    lastSubmissionsSyncHashRef.current = hash;

    const timer = window.setTimeout(() => {
      void (async () => {
        setProjectSyncStatus('syncing');
        try {
          await saveProjectSubmissions(userId, project.id, data);
          setProjectSyncStatus('synced');
        } catch {
          setProjectSyncStatus('offline');
        }
      })();
    }, 500);

    return () => window.clearTimeout(timer);
  }, [project.id, submissionsStore.projects, userId]);

  const getSubmission = (week: WeekNumber, lesson: LessonNumber, fieldId: string) =>
    submissionsStore.projects[project.id]?.[submissionKey(week, lesson, fieldId)] ?? '';
  const submitText = (week: WeekNumber, lesson: LessonNumber, fieldId: string, value: string) => {
    setSubmissionsStore((prev) => {
      const existing = prev.projects[project.id] ?? {};
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [project.id]: {
            ...existing,
            [submissionKey(week, lesson, fieldId)]: value,
          },
        },
      };
    });
  };

  const REQUIRED: Record<string, { id: string; label: string }[]> = {
    '1.1': [{ id: 'impression', label: '第一印象' }],
    '1.2': [{ id: 'tool_tour_note', label: '工具漫游记录' }],
    '1.3': [{ id: 'idea_list', label: '灵感清单' }],
    '1.4': [{ id: 'team_name', label: '战队名称' }],
    '2.1': [{ id: 'dof_task', label: 'DOF 小任务' }],
    '2.2': [{ id: 'parts_task', label: '结构命名小任务' }],
    '2.3': [{ id: 'servo_task', label: '舵机拆解记录' }],
    '2.4': [
      { id: 'pwm_task', label: 'PWM 记录' },
      { id: 'sop_task', label: '工程记录（SOP）' },
    ],
    '3.1': [{ id: 'hollow_reason', label: '镂空解释' }],
    '3.2': [{ id: 'prompt_spell', label: 'Prompt 咒语' }],
    '3.3': [{ id: 'target_choice', label: '终极目标图选择' }],
    '3.4': [
      { id: 'core_color', label: '核心色值' },
      { id: 'functional_aesthetics', label: '功能美学解读' },
    ],
    '4.1': [{ id: 'goal', label: '参赛目标' }],
    '4.2': [{ id: 'three', label: '项目三要素' }],
    '4.3': [{ id: 'application', label: '申报书草稿' }],
    '4.4': [{ id: 'pitch', label: '3分钟 Pitch 脚本' }],
  };

  const missingRequired = (week: WeekNumber, lesson: LessonNumber) => {
    const req = REQUIRED[`${week}.${lesson}`] ?? [];
    return req.filter((r) => !getSubmission(week, lesson, r.id).trim());
  };

  const canCompleteLesson = (week: WeekNumber, lesson: LessonNumber) => missingRequired(week, lesson).length === 0;

  const getWeekLessons = (week: WeekNumber): LessonNumber[] => {
    const p = progressStore.projects[project.id];
    const lessons = p?.weeks?.[String(week)]?.lessonsCompleted ?? [];
    return lessons as LessonNumber[];
  };

  const isLessonCompleted = (week: WeekNumber, lesson: LessonNumber) => getWeekLessons(week).includes(lesson);
  const isLessonUnlocked = (week: WeekNumber, lesson: LessonNumber) => {
    if (lesson === 1) return true;
    const previous = (lesson - 1) as LessonNumber;
    return isLessonCompleted(week, previous);
  };

  const isWeekCompleted = (week: WeekNumber) => getWeekLessons(week).length >= lessonsPerWeek(week);
  const isWeekUnlocked = (week: WeekNumber) => {
    if (week === 1) return true;
    const prev = (week - 1) as WeekNumber;
    return isWeekCompleted(prev);
  };

  const completeLesson = (week: WeekNumber, lesson: LessonNumber) => {
    if (!isLessonUnlocked(week, lesson) || isLessonCompleted(week, lesson)) return;
    if (!canCompleteLesson(week, lesson)) return;
    setProgressStore({
      ...progressStore,
      projects: {
        ...progressStore.projects,
        [project.id]: {
          weeks: {
            '1': { lessonsCompleted: [] },
            '2': { lessonsCompleted: [] },
            '3': { lessonsCompleted: [] },
            '4': { lessonsCompleted: [] },
            ...(progressStore.projects[project.id]?.weeks ?? {}),
            [String(week)]: {
              lessonsCompleted: Array.from(new Set([...(getWeekLessons(week) as number[]), lesson])).sort(
                (a, b) => a - b,
              ) as LessonNumber[],
            },
          },
        },
      },
    });
    setShowConfetti(true);
  };

  const weekLessonCount = (week: WeekNumber) => Math.min(getWeekLessons(week).length, lessonsPerWeek(week));

  const overallProgress = (() => {
    const totalLessons = ([1, 2, 3, 4] as WeekNumber[]).reduce((sum, w) => sum + lessonsPerWeek(w), 0);
    const completed = ([1, 2, 3, 4] as WeekNumber[]).reduce((sum, w) => sum + weekLessonCount(w), 0);
    return Math.max(0, Math.min(100, Math.round((completed / totalLessons) * 100)));
  })();

  const lessonTimelineByWeek: Record<WeekNumber, { id: string; label: string }[]> = {
    1: [
      { id: 'w1l1', label: '第一课时' },
      { id: 'w1l2', label: '第二课时' },
      { id: 'w1l3', label: '第三课时' },
      { id: 'w1l4', label: '第四课时' },
    ],
    2: [
      { id: 'w2l1', label: '第一课时' },
      { id: 'w2l2', label: '第二课时' },
      { id: 'w2l3', label: '第三课时' },
      { id: 'w2l4', label: '第四课时' },
    ],
    3: [
      { id: 'w3l1', label: '第一课时' },
      { id: 'w3l2', label: '第二课时' },
      { id: 'w3l3', label: '第三课时' },
      { id: 'w3l4', label: '第四课时' },
    ],
    4: [
      { id: 'w4l1', label: '第一课时' },
      { id: 'w4l2', label: '第二课时' },
      { id: 'w4l3', label: '第三课时' },
      { id: 'w4l4', label: '第四课时' },
    ],
  };
  const activeTimelineTheme = activeWeek === 1 ? 'blue' : activeWeek === 2 ? 'cyan' : activeWeek === 3 ? 'purple' : 'amber';
  const closeAIAssistant = () => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new Event('student-ai-close'));
  };
  const openWeek = (week: WeekNumber) => {
    closeAIAssistant();
    setActiveWeek(week);
    setShowOverview(false);
  };
  const openOverview = () => {
    closeAIAssistant();
    setShowOverview(true);
  };
  const handleScrollToLearningPath = () => {
    if (typeof document === 'undefined') return;
    document.getElementById('hexapod-learning-roadmap')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const overviewWeeks = ([1, 2, 3, 4] as WeekNumber[]).map((week) => ({
    week,
    unlocked: isWeekUnlocked(week),
    completed: isWeekCompleted(week),
    completedLessons: weekLessonCount(week),
    totalLessons: lessonsPerWeek(week),
  }));

  const LockedLessonCard: React.FC<{ week: WeekNumber; lesson: LessonNumber }> = ({ week: _week, lesson }) => (
    <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="size-12 rounded-2xl bg-slate-100 flex items-center justify-center">
          <span className="material-symbols-outlined text-slate-500 text-2xl">lock</span>
        </div>
        <div className="flex-1">
          <div className="font-black text-slate-900">本课时未解锁</div>
          <div className="text-sm text-slate-600 mt-1">
            先完成 <span className="font-black">第 {lesson - 1} 课时</span>，后面的内容才会点亮。
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
    <div className="flex h-full flex-col bg-[#eff6ff]" onClickCapture={handleExternalLinkCapture}>
      <div ref={scrollRef} className="flex-1 overflow-y-auto bg-[#eff6ff] scroll-smooth relative">
        <ConfettiBurst show={showConfetti} onDone={() => setShowConfetti(false)} />
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={showOverview ? onBack : openOverview}
            title={showOverview ? '返回我的课程' : '返回项目首页'}
            className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
          >
            <span className="material-symbols-outlined text-gray-600 text-lg">arrow_back</span>
          </button>
          <div className="flex items-center gap-2">
             <div className="bg-primary text-white p-1.5 rounded-lg flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">smart_toy</span>
             </div>
             <div className="font-display font-bold text-corporate-blue text-lg tracking-tight">
                 {project.title} <span className="text-primary">实战营</span>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
           {!showOverview && (
             <button
               type="button"
               onClick={openOverview}
               className="hidden rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-black text-slate-700 transition-colors hover:bg-slate-50 sm:inline-flex sm:items-center sm:gap-1.5"
             >
               <span className="material-symbols-outlined text-[16px]">grid_view</span>
               返回总览
             </button>
           )}
           <div className="text-right hidden sm:block">
               <div className="text-xs text-gray-400 font-bold">当前阶段</div>
               <div className="text-sm font-black text-blue-900">
                 {showOverview
                   ? '课程总览'
                   : activeWeek === 1
                     ? 'W1. 认知启蒙'
                     : activeWeek === 2
                       ? 'W2. 机械结构解析'
                       : activeWeek === 3
                         ? 'W3. 赛博美学与AI协作'
                         : 'W4. 开题汇报与竞赛对接'}
               </div>
           </div>
           <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
               <div
                 className="h-full bg-blue-500 rounded-full transition-all"
                 style={{ width: `${overallProgress}%` }}
               ></div>
           </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="hexapod-learning-layout mx-auto flex items-start gap-8 p-4 md:p-8 relative">
        {!showOverview && (
          <LessonTimelineNav
            weekLabel={`W${activeWeek}`}
            lessons={lessonTimelineByWeek[activeWeek]}
            theme={activeTimelineTheme}
            scrollContainerRef={scrollRef}
          />
        )}

        <StudentAIAssistantProvider enabled={!showOverview}>
        <div className={`hexapod-learning-stage flex min-w-0 flex-1 ${showOverview ? '' : 'items-start gap-8'}`}>
        {/* Content Feed */}
        <div className={`hexapod-learning-feed min-w-0 shrink-0 flex flex-col gap-[15px] pb-8 ${showOverview ? 'hexapod-learning-feed--overview' : ''}`}>
          {showOverview ? (
            <>
              <HexapodOverviewLanding
                projectTitle={project.title}
                overallProgress={overallProgress}
                weeks={overviewWeeks}
                onOpenWeek={openWeek}
                onViewLearningPath={handleScrollToLearningPath}
              />

              {!scoreLoading && abilityScore && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <AbilityScoreCard score={abilityScore} courseName={project.title} />
                  <AbilityScoreRadar score={abilityScore} />
                </div>
              )}
            </>
          ) : (
            <>
          {/* Week Selector */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="font-black text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">timeline</span>
                选择周任务（完成前置才点亮）
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openOverview}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-600 transition-colors hover:bg-slate-200"
                >
                  <span className="material-symbols-outlined text-[16px]">grid_view</span>
                  总览
                </button>
                <div className="text-xs font-bold text-slate-400">总进度：{overallProgress}%</div>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {([1, 2, 3, 4] as WeekNumber[]).map((w) => {
                const unlocked = isWeekUnlocked(w);
                const completed = isWeekCompleted(w);
                return (
                  <button
                    key={w}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => unlocked && openWeek(w)}
                    className={`rounded-2xl border p-4 text-left transition-colors ${
                      activeWeek === w
                        ? 'bg-primary/5 border-primary/20'
                        : unlocked
                          ? 'bg-white border-slate-200 hover:bg-slate-50'
                          : 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                    }`}
                    title={!unlocked ? '完成上一周后解锁' : completed ? '已完成' : '未完成'}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-black text-slate-500">Week {w}</div>
                      <span className="material-symbols-outlined text-[18px] text-slate-500">
                        {completed ? 'verified' : unlocked ? 'lock_open' : 'lock'}
                      </span>
                    </div>
                    <div className="text-sm font-black text-slate-900 mt-1">
                      {w === 1 ? '认知启蒙' : w === 2 ? '机械结构解析' : w === 3 ? '赛博美学与AI协作' : '开题汇报与竞赛对接'}
                    </div>
                    <div className="text-xs text-slate-500 mt-2">
                      已完成 {weekLessonCount(w)}/{lessonsPerWeek(w)} 课时
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 能力评分展示区域 - Backend Ability Score */}
          {!scoreLoading && abilityScore && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AbilityScoreCard score={abilityScore} courseName={project.title} />
              <AbilityScoreRadar score={abilityScore} />
            </div>
          )}

          {activeWeek === 1 ? (
            <>
            
            {/* Header Card */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden"
            >
                <div className="relative z-10">
                    <h1 className="text-2xl font-black text-gray-900 mb-2">第 1 周：未来工程师启航——科技之巅的足迹</h1>
                    <p className="text-gray-500 text-sm mb-3">建立对仿生机器人和程序逻辑的第一印象，打破对“高科技”的敬畏心，进入造物心流。</p>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.neutral}`}>
                          <span className="material-symbols-outlined text-slate-500 text-base">schedule</span> 
                          <span className="text-slate-700 font-bold">{lessonsPerWeek(1)} 课时 / {lessonsPerWeek(1) * 45}分钟</span>
                        </span>
                        <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.focus}`}>
                          <span className="material-symbols-outlined text-teal-500 text-base">school</span>
                          <span className="text-teal-700 font-bold">认知启蒙</span>
                        </span>
                    </div>
                </div>
            </motion.div>

            {/* ========== 第一课时 (0-45') ========== */}
            <div id="w1l1" className="scroll-mt-32">
            <LessonFrame>
            <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-3 text-white">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                    <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold">第一课时</span>
                    <span className="font-black text-base md:text-lg leading-snug">0-45' 视觉冲击与认知启蒙</span>
                    </div>
                </div>
            </div>

            {/* 0-8' 宇树科技 + 即时反馈 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`${HEXAPOD_THEME.surfaces.task} rounded-2xl shadow-sm overflow-hidden`}>
                <div className="p-4 border-b border-[#c7d2d7]">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                           <span className="text-gray-400 text-sm">0-8'</span>
                           视觉冲击①：宇树科技 Go2
                        </h3>
                        <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-0.5 rounded">四足机器人</span>
                    </div>
                </div>
                
                <a href="https://www.unitree.com/" target="_blank" rel="noopener noreferrer"
                   className="block aspect-video relative overflow-hidden group cursor-pointer bg-gradient-to-br from-slate-100 to-slate-200">
                     <img src="/unitree-go2.png" alt="Unitree Go2-W" className="w-full h-full object-cover" />
                     <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <span className="bg-white text-gray-800 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
                           <span className="material-symbols-outlined">open_in_new</span> 访问官网
                         </span>
                     </div>
                </a>

                <div className="p-4">
                    <div className="rounded-xl bg-white/85 border border-white/70 p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">💬</span>
                        <span className="font-bold text-slate-800 text-sm">即时思考</span>
                    </div>
                    <SaveableTextArea
                      id="w1-1-impression"
                      label={'这只"机器狗"和真正的狗有什么相似和不同？'}
                      placeholder="例如：像狗一样会走路、会避障；但它不会“疼”，需要电池和程序…"
                      rows={3}
                      savedValue={getSubmission(1, 1, 'impression')}
                      onSubmit={(v) => submitText(1, 1, 'impression', v)}
                    />
                    </div>
                </div>
            </motion.div>

            {/* 8-15' 仿生机器人百科 + 反馈 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`${HEXAPOD_THEME.surfaces.knowledge} rounded-2xl shadow-sm overflow-hidden`}>
                <div className="p-4 border-b border-[#d7c49e]">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                           <span className="text-gray-400 text-sm">8-15'</span>
                           知识拓展：什么是<HexapodGlossaryTerm term="仿生机器人" />？
                        </h3>
                        <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded">百科学习</span>
                    </div>
                </div>
                
                <div className="p-4">
                    <a href="https://baike.baidu.com/item/%E4%BB%BF%E7%94%9F%E6%9C%BA%E5%99%A8%E4%BA%BA/2904356" target="_blank" rel="noopener noreferrer"
                       className="flex items-center gap-4 p-4 bg-white/88 rounded-xl hover:bg-white transition-colors group border border-white/75">
                        <div className="w-16 h-16 bg-sky-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <span className="material-symbols-outlined text-3xl text-sky-600">menu_book</span>
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-gray-800 group-hover:text-slate-900">百度百科：仿生机器人</h4>
                            <p className="text-sm text-gray-500">了解仿生机器人的定义、分类和发展历史</p>
                        </div>
                        <span className="material-symbols-outlined text-gray-400 group-hover:text-slate-700">arrow_forward</span>
                    </a>
                    
                    <a href="http://baike.baidu.com/l/EtCdyxDI" target="_blank" rel="noopener noreferrer"
                       className="flex items-center gap-4 p-4 bg-white/88 rounded-xl hover:bg-white transition-colors group mt-3 border border-white/75">
                        <div className="w-16 h-16 bg-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <span className="material-symbols-outlined text-3xl text-rose-500">play_circle</span>
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-gray-800 group-hover:text-slate-900">百科视频：仿生机器人详解</h4>
                            <p className="text-sm text-gray-500">3分钟视频快速了解仿生机器人</p>
                        </div>
                        <span className="material-symbols-outlined text-gray-400 group-hover:text-slate-700">arrow_forward</span>
                    </a>
                </div>

                <div className="p-4 pt-0">
                    <div className="rounded-xl bg-white/84 border border-white/75 p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">✍️</span>
                        <span className="font-bold text-slate-800 text-sm">知识点记录</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">仿生机器人模仿的是生物的哪些特征？（选择所有正确答案）</p>
                    <div className="flex flex-wrap gap-2">
                        {bionicOptionList.current.map(item => (
                            <label key={item} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border cursor-pointer hover:border-green-400">
                                <input
                                  type="checkbox"
                                  checked={bionicTraits.includes(item)}
                                  onChange={(e) => {
                                    setBionicTraits((prev) => {
                                      if (e.target.checked) return Array.from(new Set([...prev, item]));
                                      return prev.filter((x) => x !== item);
                                    });
                                  }}
                                  className="rounded text-green-500"
                                />
                                <span className="text-sm">{item}</span>
                            </label>
                        ))}
                    </div>
                    </div>
                </div>
            </motion.div>

            {/* 15-25' 人形机器人新闻 + 反馈 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`${HEXAPOD_THEME.surfaces.reflection} rounded-2xl shadow-sm overflow-hidden`}>
                <div className="p-4 border-b border-[#d8c8cd]">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                           <span className="text-gray-400 text-sm">15-25'</span>
                           热点追踪：人形机器人最新动态
                        </h3>
                        <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded">新闻资讯</span>
                    </div>
                </div>
                
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-[15px]">
                    <a href="https://news.qq.com/rain/a/20260130A04ERL00" target="_blank" rel="noopener noreferrer"
                       className="p-4 bg-[#f7f4fb] rounded-xl hover:shadow-md transition-all group border border-violet-100">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="bg-violet-500 text-white text-xs px-2 py-0.5 rounded font-bold">腾讯新闻</span>
                        </div>
                        <h4 className="font-bold text-gray-800 group-hover:text-slate-900 text-sm mb-1">人形机器人行业深度报道</h4>
                        <p className="text-xs text-gray-500">了解人形机器人的最新发展趋势...</p>
                    </a>
                    
                    <a href="https://www.bilibili.com/video/BV1RFqPBbENu?vd_source=2742df38c2a2512ca55a0392852b7124" target="_blank" rel="noopener noreferrer"
                       className="p-4 bg-[#fcf8f1] rounded-xl hover:shadow-md transition-all group border border-amber-100">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded font-bold">B 站</span>
                        </div>
                        <h4 className="font-bold text-gray-800 group-hover:text-slate-900 text-sm mb-1">波士顿动力近期机器人宣传片</h4>
                        <p className="text-xs text-gray-500">看“展示片”如何呈现机器人动作与能力</p>
                    </a>
                </div>

                <div className="p-4 pt-0">
                    <div className="rounded-xl bg-white/84 border border-white/75 p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">🤔</span>
                        <span className="font-bold text-slate-800 text-sm">深度思考</span>
                    </div>
                    <SaveableTextArea
                      id="w1-1-deep-think"
                      label="为什么这么多公司都在研发人形机器人？你觉得它们想解决什么问题？"
                      placeholder="例如：救援、陪伴、搬运、在危险环境里工作…"
                      rows={3}
                      savedValue={getSubmission(1, 1, 'deep_think')}
                      onSubmit={(v) => submitText(1, 1, 'deep_think', v)}
                    />
                    </div>
                </div>
            </motion.div>

            {/* 25-35' 核心问题讨论 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`${HEXAPOD_THEME.surfaces.task} rounded-2xl p-5 shadow-sm`}>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                       <span className="text-gray-400 text-sm">25-35'</span>
                       核心讨论：生物本能 vs <HexapodGlossaryTerm term="程序逻辑" />
                    </h3>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${HEXAPOD_THEME.chips.task}`}>🧠 讨论</span>
                </div>

                <div className="bg-white rounded-xl p-4 border border-blue-100 mb-4">
                    <p className="text-gray-800 font-medium text-center text-lg">
                        "如果机器人断了一条腿，它能像昆虫一样继续走吗？"
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white rounded-xl p-3 border border-slate-200">
                        <h5 className="font-bold text-slate-800 text-sm mb-2">🐛 生物本能</h5>
                        <ul className="text-xs text-slate-600 space-y-1">
                            <li>• 神经自动调节</li>
                            <li>• 本能反应</li>
                        </ul>
                    </div>
                    <div className="bg-white rounded-xl p-3 border border-slate-200">
                        <h5 className="font-bold text-slate-800 text-sm mb-2">🤖 程序逻辑</h5>
                        <ul className="text-xs text-slate-600 space-y-1">
                            <li>• 预设应对策略</li>
                            <li>• 算法学习</li>
                        </ul>
                    </div>
                </div>

                <SaveableTextArea
                  id="w1-1-viewpoint"
                  label="如果机器人断了一条腿，它能像昆虫一样继续走吗？你怎么看？"
                  placeholder="例如：更像机器，因为它靠程序；也像生物，因为它会走路、会适应…"
                  rows={3}
                  savedValue={getSubmission(1, 1, 'viewpoint')}
                  onSubmit={(v) => submitText(1, 1, 'viewpoint', v)}
                />
            </motion.div>

            {/* 35-45' 角色认同 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`${HEXAPOD_THEME.surfaces.team} rounded-2xl p-5 shadow-sm`}>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                       <span className="text-gray-400 text-sm">35-45'</span>
                       角色认同：我是工程师
                    </h3>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${HEXAPOD_THEME.chips.team}`}>身份</span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white rounded-xl p-4 border border-gray-200 opacity-60">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="material-symbols-outlined text-gray-400">person</span>
                            <span className="font-bold text-gray-500">使用者</span>
                        </div>
                        <p className="text-xs text-gray-400">只会操作 · 遇难放弃</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 border-2 border-primary shadow-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="material-symbols-outlined text-primary">engineering</span>
                            <span className="font-bold text-primary">工程师</span>
                        </div>
                        <p className="text-xs text-gray-700 font-medium">理解原理 · 不怕失败</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-3 border border-purple-100 text-center">
                    <span className="text-lg">🎖️</span>
                    <p className="text-slate-800 font-bold text-sm mt-1">"不怕失败，只怕不复盘"</p>
                </div>
            </motion.div>
            <LessonCompleteButton
              locked={false}
              completed={isLessonCompleted(1, 1)}
              canComplete={canCompleteLesson(1, 1)}
              blockReason={`先提交：${missingRequired(1, 1).map((m) => m.label).join('、')}`}
              onComplete={() => completeLesson(1, 1)}
            />
            </LessonFrame>
            </div>

            {/* ========== 第二课时 (45-90') ========== */}
            <div id="w1l2" className="scroll-mt-32">
            <LessonFrame>
            <div className={`bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-3 text-white ${!isLessonUnlocked(1, 2) ? 'opacity-60' : ''}`}>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold">第二课时</span>
                        <span className="font-black text-base md:text-lg leading-snug">45-90' 工具漫游与代码初体验</span>
                    </div>
                </div>
            </div>

            {!isLessonUnlocked(1, 2) ? (
              <LockedLessonCard week={1} lesson={2} />
            ) : (
              <>

            {/* 45-70' 工具漫游 - 4个实时预览窗口 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`${HEXAPOD_THEME.surfaces.task} rounded-2xl shadow-sm overflow-hidden`}>
                <div className="p-4 border-b border-[#c7d2d7]">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                           <span className="text-gray-400 text-sm">45-70'</span>
                           工具漫游：代码控制世界
                        </h3>
                        <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded">🎮 动手体验</span>
                    </div>
                    <p className="text-gray-500 text-sm mt-2">试试看！每一个小操作背后都是代码在工作</p>
                </div>

                <div className="p-4 grid grid-cols-2 gap-4">
                    <LiveCodePreview 
                        type="movement" 
                        title="① 位置控制" 
                        description="position: { x, y } 控制物体位置"
                        onStateChange={handleToolTourPreviewState}
                    />
                    <LiveCodePreview 
                        type="color" 
                        title="② 颜色变化" 
                        description="backgroundColor: '#hex' 改变颜色"
                        onStateChange={handleToolTourPreviewState}
                    />
                    <LiveCodePreview 
                        type="size" 
                        title="③ 字体大小" 
                        description="fontSize: 16px 调整文字大小"
                        onStateChange={handleToolTourPreviewState}
                    />
                    <LiveCodePreview 
                        type="pixel" 
                        title="④ 像素艺术" 
                        description="每个格子 = 1个像素点"
                        onStateChange={handleToolTourPreviewState}
                    />
                </div>

                <div className="mx-4 rounded-2xl bg-slate-900 border border-slate-700 p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span className="text-gray-400 text-xs font-mono ml-2">你刚才做的事情，用代码表示是...</span>
                    </div>
                    <pre className="text-xs font-mono text-green-400">
{`// 移动机器人（单位：%）
robot.position = { x: ${toolTourState.movement.x}, y: ${toolTourState.movement.y} };

// 改变背景色
element.style.backgroundColor = "${toolTourState.color}";

// 调整字体
text.style.fontSize = "${toolTourState.fontSize}px";

// 像素大小
pixel.size = ${toolTourState.pixelSize};`}
                    </pre>
                </div>

                <div className="p-4">
                    <div className="rounded-xl bg-white/84 border border-white/75 p-4">
                    <p className="text-slate-800 text-sm font-medium text-center">
                        🎉 恭喜！你已经在"写代码"了——每一次点击都是一条指令！
                    </p>
                    <div className="mt-3">
                      <SaveableTextArea
                        id="w1-2-tool-tour-note"
                        label="写下你刚才做了哪些操作"
                        placeholder="写下你做了哪些操作？比如：我把机器人往上移了两次、换成了红色、把字体变大…"
                        rows={3}
                        savedValue={getSubmission(1, 2, 'tool_tour_note')}
                        onSubmit={(v) => submitText(1, 2, 'tool_tour_note', v)}
                      />
                    </div>
                    </div>
                </div>
            </motion.div>

            {/* 70-90' 挑战任务 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`${HEXAPOD_THEME.surfaces.strategy} rounded-2xl p-5 shadow-sm`}>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                       <span className="text-gray-400 text-sm">70-90'</span>
                       挑战任务：探索 FutureIDE
                    </h3>
                    <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2 py-0.5 rounded">🎯 挑战</span>
                </div>

                    <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200">
                        <input type="checkbox" className="w-5 h-5 rounded text-orange-500" />
                        <span className="text-sm">在「仪表盘」中找到你的名字</span>
                    </div>
                    <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200">
                        <input type="checkbox" className="w-5 h-5 rounded text-orange-500" />
                        <span className="text-sm">查看你的初始等级（Lv.1 起步）</span>
                    </div>
                    <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200">
                        <input type="checkbox" className="w-5 h-5 rounded text-orange-500" />
                        <span className="text-sm">完成第一个任务，升级到 Lv.2</span>
                    </div>
                </div>

                <button 
                    onClick={() => setView('dashboard')}
                    className="w-full px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2"
                >
                    <span className="material-symbols-outlined">rocket_launch</span>
                    开始挑战
                </button>
            </motion.div>

            </>
            )}
            <LessonCompleteButton
              locked={!isLessonUnlocked(1, 2)}
              completed={isLessonCompleted(1, 2)}
              canComplete={canCompleteLesson(1, 2)}
              unlockHint="完成第一课时解锁"
              blockReason={`先提交：${missingRequired(1, 2).map((m) => m.label).join('、')}`}
              onComplete={() => completeLesson(1, 2)}
            />
            </LessonFrame>
            </div>

            {/* ========== 第三课时 (90-135') ========== */}
            <div id="w1l3" className="scroll-mt-32">
            <LessonFrame>
            <div className={`bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl p-3 text-white ${!isLessonUnlocked(1, 3) ? 'opacity-60' : ''}`}>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold">第三课时</span>
                        <span className="font-black text-base md:text-lg leading-snug">90-135' 灵感碰撞工作坊</span>
                    </div>
                </div>
            </div>

            {!isLessonUnlocked(1, 3) ? (
              <LockedLessonCard week={1} lesson={3} />
            ) : (
              <>

            {/* 90-100' 视频引入：机器人能做什么 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`${HEXAPOD_THEME.surfaces.task} rounded-2xl shadow-sm overflow-hidden`}>
                <div className="p-4 border-b border-[#c7d2d7]">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                           <span className="text-gray-400 text-sm">90-100'</span>
                           视频启发：机器人的无限可能
                        </h3>
                        <span className="bg-cyan-100 text-cyan-700 text-xs font-bold px-2 py-0.5 rounded">🎬 视频</span>
                    </div>
                </div>

                <div className="p-4">
                    <a
                      href="https://www.bilibili.com/video/BV12o6CBeECJ/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block aspect-video bg-gradient-to-br from-cyan-900 to-blue-900 rounded-xl relative overflow-hidden group"
                    >
                        <img
                          src={tenTonCover}
                          alt="10 吨级六足机器人视频封面"
                          className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center z-10">
                            <span className="material-symbols-outlined text-6xl text-white/90 mb-2">play_circle</span>
                            <p className="text-white font-bold">中国首秀 10 吨级 6 足蜘蛛机器人</p>
                            <p className="text-cyan-200 text-sm">点击打开 B 站视频</p>
                            <div className="mt-3 inline-flex items-center gap-2 bg-white/15 border border-white/20 px-3 py-1.5 rounded-xl text-white text-xs font-black">
                              <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                              打开视频
                            </div>
                          </div>
                        </div>
                    </a>
                </div>

                <div className="p-4 pt-0">
                    <div className="mt-3 rounded-xl bg-white/84 border border-white/75 p-4">
                      <SaveableTextArea
                        id="w1-3-video-scenes"
                        label="看完视频后，记下让你印象最深的 3 个应用场景"
                        placeholder={'场景1：…\\n场景2：…\\n场景3：…'}
                        rows={3}
                        savedValue={getSubmission(1, 3, 'video_scenes')}
                        onSubmit={(v) => submitText(1, 3, 'video_scenes', v)}
                      />
                    </div>
                </div>
            </motion.div>

            {/* 100-110' 聚焦六足机器人 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`${HEXAPOD_THEME.surfaces.focus} rounded-2xl p-5 shadow-sm`}>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                       <span className="text-gray-400 text-sm">100-110'</span>
                       聚焦：六足机器人的独特优势
                    </h3>
                    <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded">🎯 聚焦</span>
                </div>

                <div className="bg-white rounded-xl p-4 border border-slate-200 mb-4">
                    <h4 className="font-bold text-slate-800 mb-3">🦎 六足形态的特殊能力</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {[
                            { icon: '🏔️', text: '复杂地形穿越' },
                            { icon: '⚖️', text: '超强稳定性' },
                            { icon: '🔧', text: '容错能力强' },
                            { icon: '📦', text: '可负载运输' },
                            { icon: '🔍', text: '狭小空间探测' },
                            { icon: '⚡', text: '低能耗移动' },
                        ].map((item, i) => (
                            <div key={i} className="bg-[#edf3ee] rounded-lg p-2 text-center border border-[#d6e0d4]">
                                <span className="text-xl">{item.icon}</span>
                                <p className="text-xs text-slate-700 mt-1">{item.text}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-xl p-4 border border-slate-200">
                    <SaveableTextArea
                      id="w1-3-focus"
                      label="选 1 个你熟悉的复杂地形，写出六足比轮子更强的 3 个原因"
                      placeholder={'场景：…\\n原因1：…\\n原因2：…（原因3：…）'}
                      rows={3}
                      savedValue={getSubmission(1, 3, 'focus_scene')}
                      onSubmit={(v) => submitText(1, 3, 'focus_scene', v)}
                    />
                </div>
            </motion.div>

            {/* Step 1-5 灵感工作坊 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className={`p-4 border-b ${HEXAPOD_THEME.surfaces.task}`}>
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <span className="material-symbols-outlined">lightbulb</span>
                        灵感碰撞工作坊（110-135'）
                    </h3>
                    <p className="text-slate-600 text-sm mt-1">设计思维双钻石模型：发散 → 收敛 → 发散 → 收敛</p>
                </div>

                <div className="p-4 space-y-4">
                    {/* Step 1 */}
                    <div className={`${HEXAPOD_THEME.surfaces.task} rounded-xl p-4`}>
                        <div className="flex items-center justify-between mb-3">
                            <span className="bg-cyan-500 text-white px-2 py-0.5 rounded text-xs font-bold">Step 1 发散</span>
                            <span className="text-xs text-gray-500">5分钟</span>
                        </div>
                        <h4 className="font-bold text-slate-800 mb-2">自由联想：你希望你设计的六足机器人可以做什么？</h4>
                        <p className="text-sm text-gray-600 mb-2">不要限制想象，尽可能多写（目标≥8个）</p>
                        <SaveableTextArea
                          id="w1-3-idea-list"
                          label="你希望你设计的六足机器人可以做什么？"
                          placeholder={'1. 在火星上探索\\n2. 帮助搬运重物\\n3. …'}
                          rows={3}
                          savedValue={getSubmission(1, 3, 'idea_list')}
                          onSubmit={(v) => submitText(1, 3, 'idea_list', v)}
                        />
                    </div>

                    {/* Step 2 */}
                    <div className={`${HEXAPOD_THEME.surfaces.task} rounded-xl p-4`}>
                        <div className="flex items-center justify-between mb-3">
                            <span className="bg-blue-500 text-white px-2 py-0.5 rounded text-xs font-bold">Step 2 收敛</span>
                            <span className="text-xs text-gray-500">5分钟</span>
                        </div>
                        <h4 className="font-bold text-slate-800 mb-2">场景分类：把想法归类到领域</h4>
                        <div className="grid grid-cols-3 gap-2">
                            {['🏭 工业', '🏥 医疗', '🌾 农业', '🏠 家庭', '🔬 科研', '🎮 娱乐'].map(cat => (
                                <label key={cat} className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 cursor-pointer hover:border-slate-400">
                                    <input type="checkbox" className="rounded text-blue-500" />
                                    <span className="text-sm">{cat}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Step 3 */}
                    <div className={`${HEXAPOD_THEME.surfaces.strategy} rounded-xl p-4`}>
                        <div className="flex items-center justify-between mb-3">
                            <span className="bg-amber-500 text-white px-2 py-0.5 rounded text-xs font-bold">Step 3 深挖</span>
                            <span className="text-xs text-gray-500">5分钟</span>
                        </div>
                        <h4 className="font-bold text-slate-800 mb-2">痛点挖掘：这个领域有什么问题？</h4>
                        <div className="space-y-2">
                            <SaveableTextArea
                              id="w1-3-pain-1"
                              label="这个领域的第 1 个痛点是什么？"
                              placeholder="例如：地形太危险，人类进去容易受伤…"
                              rows={3}
                              savedValue={getSubmission(1, 3, 'pain_point_1')}
                              onSubmit={(v) => submitText(1, 3, 'pain_point_1', v)}
                            />
                            <SaveableTextArea
                              id="w1-3-pain-2"
                              label="这个领域的第 2 个痛点是什么？"
                              placeholder="例如：人类做这件事太累/太无聊/需要很久…"
                              rows={3}
                              savedValue={getSubmission(1, 3, 'pain_point_2')}
                              onSubmit={(v) => submitText(1, 3, 'pain_point_2', v)}
                            />
                        </div>
                    </div>

                    {/* Step 4 */}
                    <div className={`${HEXAPOD_THEME.surfaces.focus} rounded-xl p-4`}>
                        <div className="flex items-center justify-between mb-3">
                            <span className="bg-green-500 text-white px-2 py-0.5 rounded text-xs font-bold">Step 4 方案</span>
                            <span className="text-xs text-gray-500">5分钟</span>
                        </div>
                        <h4 className="font-bold text-slate-800 mb-2">解决方案：六足机器人如何帮忙？</h4>
                        <SaveableTextArea
                          id="w1-3-solution"
                          label="六足机器人如何帮忙？"
                          placeholder={'我的六足机器人可以：\\n1. 功能…\\n2. 解决…'}
                          rows={3}
                          savedValue={getSubmission(1, 3, 'solution')}
                          onSubmit={(v) => submitText(1, 3, 'solution', v)}
                        />
                    </div>

                    {/* Step 5 - 搜索看板 */}
                    <div className={`${HEXAPOD_THEME.surfaces.team} rounded-xl p-4`}>
                        <div className="flex items-center justify-between mb-3">
                            <span className="bg-indigo-500 text-white px-2 py-0.5 rounded text-xs font-bold">Step 5 灵感</span>
                            <span className="text-xs text-gray-500">5分钟</span>
                        </div>
                        <h4 className="font-bold text-slate-800 mb-2">灵感收集：搜索参考图片</h4>
                        <SearchMoodboard storageKey={`futureide_${project.id}_moodboard_v1`} />
                    </div>
                </div>
            </motion.div>

            </>
            )}
            <LessonCompleteButton
              locked={!isLessonUnlocked(1, 3)}
              completed={isLessonCompleted(1, 3)}
              canComplete={canCompleteLesson(1, 3)}
              unlockHint="完成第二课时解锁"
              blockReason={`先提交：${missingRequired(1, 3).map((m) => m.label).join('、')}`}
              onComplete={() => completeLesson(1, 3)}
            />
            </LessonFrame>
            </div>

            {/* ========== 第四课时 (135-180') ========== */}
            <div id="w1l4" className="scroll-mt-32">
            <LessonFrame>
            <div className={`bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-3 text-white ${!isLessonUnlocked(1, 4) ? 'opacity-60' : ''}`}>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-bold">第四课时</span>
                        <span className="font-black text-base md:text-lg leading-snug">135-180' 团队组建与创意整合</span>
                    </div>
                </div>
            </div>

            {!isLessonUnlocked(1, 4) ? (
              <LockedLessonCard week={1} lesson={4} />
            ) : (
              <>

            {/* 135-160' 小组组建 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`${HEXAPOD_THEME.surfaces.team} rounded-2xl p-5 shadow-sm`}>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                       <span className="text-gray-400 text-sm">135-160'</span>
                       小组组建：赛博战队
                    </h3>
                    <span className="bg-pink-100 text-pink-700 text-xs font-bold px-2 py-0.5 rounded">👥 团队</span>
                </div>

                <div className="bg-white rounded-xl p-4 border border-slate-200 mb-4">
                    <h4 className="font-bold text-slate-800 text-sm mb-3">🎨 战队信息</h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                        <span className="bg-slate-800 text-cyan-400 px-3 py-1 rounded-lg text-xs font-mono">碳基之影</span>
                        <span className="bg-slate-800 text-green-400 px-3 py-1 rounded-lg text-xs font-mono">光速骨架</span>
                        <span className="bg-slate-800 text-purple-400 px-3 py-1 rounded-lg text-xs font-mono">量子脉冲</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <SaveableTextArea
                              id="w1-4-team-name"
                              label="你的战队名称是什么？"
                              placeholder="例如：碳基之影 / 光速骨架 / 量子脉冲…"
                              rows={3}
                              savedValue={getSubmission(1, 4, 'team_name')}
                              onSubmit={(v) => submitText(1, 4, 'team_name', v)}
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 mb-1 block">战队 Logo</label>
                            <LogoUploader logo={teamLogo} setLogo={setTeamLogo} />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-4 border border-slate-200">
                    <h4 className="font-bold text-slate-800 text-sm mb-3">👥 成员分工</h4>
                    <TeamMemberInput members={teamMembers} setMembers={setTeamMembers} />
                </div>
            </motion.div>

            {/* 160-180' 创意路演 */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-5 shadow-sm border border-indigo-100">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                       <span className="text-gray-400 text-sm">160-180'</span>
                       创意路演：60秒展示
                    </h3>
                    <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-0.5 rounded">🎤 展示</span>
                </div>

                <div className={`${HEXAPOD_THEME.surfaces.team} rounded-xl p-4`}>
                    <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                            <span className="bg-indigo-500 text-white px-2 py-0.5 rounded text-xs">10秒</span>
                            <span>我们是 [战队名]</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                            <span className="bg-indigo-500 text-white px-2 py-0.5 rounded text-xs">20秒</span>
                            <span>我们发现 [痛点问题]</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                            <span className="bg-indigo-500 text-white px-2 py-0.5 rounded text-xs">30秒</span>
                            <span>我们的方案是 [解决方案]</span>
                        </div>
                    </div>
                </div>

                <details className="mt-4 rounded-xl bg-white border border-indigo-100 overflow-hidden">
                  <summary className={`cursor-pointer select-none px-4 py-3 text-slate-800 font-black text-sm flex items-center justify-between ${HEXAPOD_THEME.surfaces.team}`}>
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px]">lightbulb</span>
                      案例参考（可展开）
                    </span>
                    <span className="text-xs text-slate-500 font-bold">点我展开</span>
                  </summary>
                  <div className="p-4 space-y-3 text-sm text-slate-800">
                    <div className="flex items-start gap-3 rounded-lg bg-[#f4effd] border border-[#ddd3f4] p-3">
                      <span className="shrink-0 bg-indigo-500 text-white px-2 py-0.5 rounded text-xs font-black">【战队名】10秒</span>
                      <div className="leading-relaxed">
                        <div className="font-black">“我们是‘眼保侠’——</div>
                        <div>一款用 AI 监测学生用眼习惯的智能台灯团队。”</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-lg bg-[#f4effd] border border-[#ddd3f4] p-3">
                      <span className="shrink-0 bg-indigo-500 text-white px-2 py-0.5 rounded text-xs font-black">【痛点】20秒</span>
                      <div className="leading-relaxed">
                        <div>“中国小学生近视率 52.7%，但家长只知道‘少看手机’，</div>
                        <div>却不知道孩子台灯亮度不对、坐姿歪斜才是隐形杀手。</div>
                        <div>传统台灯：无数据、无反馈、无干预。”</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-lg bg-[#f4effd] border border-[#ddd3f4] p-3">
                      <span className="shrink-0 bg-indigo-500 text-white px-2 py-0.5 rounded text-xs font-black">【方案】30秒</span>
                      <div className="leading-relaxed">
                        <div>“我们的台灯内置视觉传感器，实时监测亮度、距离、时长，</div>
                        <div>AI 自动调光 + 语音提醒坐姿，家长 APP 每周收到用眼健康报告。</div>
                        <div>已在上海 3 所小学试点，日均使用时长下降 23%，不良坐姿警报准确率达 91%。</div>
                        <div className="font-black">护眼，从看得见的数据开始。”</div>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500">
                      你可以照这个结构，把“战队名 / 痛点 / 方案”替换成你们六足机器人的内容。
                    </div>
                  </div>
                </details>
            </motion.div>

            </>
            )}
            <LessonCompleteButton
              locked={!isLessonUnlocked(1, 4)}
              completed={isLessonCompleted(1, 4)}
              canComplete={canCompleteLesson(1, 4)}
              unlockHint="完成第三课时解锁"
              blockReason={`先提交：${missingRequired(1, 4).map((m) => m.label).join('、')}`}
              onComplete={() => completeLesson(1, 4)}
            />
            </LessonFrame>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-900 border border-slate-700 p-5 text-white">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-black">Week 1 完成</div>
                  <div className="text-sm text-slate-200 mt-1">准备进入 Week 2：机械结构解析</div>
                </div>
                <button
                  type="button"
                  onClick={() => (isWeekUnlocked(2) ? openWeek(2) : null)}
                  className={`rounded-xl px-4 py-3 text-xs font-black flex items-center gap-2 border ${
                    isWeekUnlocked(2)
                      ? 'bg-white text-slate-900 border-white hover:brightness-95 active:brightness-90'
                      : 'bg-white/10 border-white/10 text-white/70 cursor-not-allowed'
                  }`}
                  title={isWeekUnlocked(2) ? '进入 Week 2' : '完成 Week 1 后解锁'}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isWeekUnlocked(2) ? 'arrow_forward' : 'lock'}
                  </span>
                  进入 Week 2
                </button>
              </div>
            </div>
            {import.meta.env.DEV && (
            <div className="mt-6 flex justify-center">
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

            </>
          ) : activeWeek === 2 ? (
            <Suspense fallback={
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
              </div>
            }>
              <Week2MechanicalView
                storageKeyPrefix={`futureide_${project.id}_w2_v1`}
                onBackToWeek1={() => openWeek(1)}
                onOpenIDE={() => setView('ide')}
                onGoToWeek3={() => (isWeekUnlocked(3) ? openWeek(3) : null)}
                onExportLocalData={onExportLocalData}
                week3Unlocked={isWeekUnlocked(3)}
                lessonsCompleted={getWeekLessons(2)}
                onCompleteLesson={(l) => completeLesson(2, l)}
                getSubmission={(lesson, fieldId) => getSubmission(2, lesson as LessonNumber, fieldId)}
                onSubmitText={(lesson, fieldId, value) => submitText(2, lesson as LessonNumber, fieldId, value)}
                canCompleteLesson={(lesson) => canCompleteLesson(2, lesson as LessonNumber)}
                getBlockReason={(lesson) => {
                  const miss = missingRequired(2, lesson as LessonNumber);
                  return miss.length ? `先提交：${miss.map((m) => m.label).join('、')}` : '完成本课时小任务后点亮';
                }}
              />
            </Suspense>
          ) : activeWeek === 3 ? (
            <Suspense fallback={
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
              </div>
            }>
              <Week3AestheticsAIView
                storageKeyPrefix={`futureide_${project.id}_w3_v1`}
                onBackToWeek2={() => openWeek(2)}
                onOpenIDE={() => setView('ide')}
                onGoToWeek4={() => (isWeekUnlocked(4) ? openWeek(4) : null)}
                onExportLocalData={onExportLocalData}
                week4Unlocked={isWeekUnlocked(4)}
                lessonsCompleted={getWeekLessons(3)}
                onCompleteLesson={(l) => completeLesson(3, l)}
                getSubmission={(lesson, fieldId) => getSubmission(3, lesson as LessonNumber, fieldId)}
                onSubmitText={(lesson, fieldId, value) => submitText(3, lesson as LessonNumber, fieldId, value)}
                canCompleteLesson={(lesson) => canCompleteLesson(3, lesson as LessonNumber)}
                getBlockReason={(lesson) => {
                  const miss = missingRequired(3, lesson as LessonNumber);
                  return miss.length ? `先提交：${miss.map((m) => m.label).join('、')}` : '完成本课时小任务后点亮';
                }}
              />
            </Suspense>
          ) : activeWeek === 4 ? (
            <Suspense fallback={
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
              </div>
            }>
              <Week4PitchCompetitionView
                storageKeyPrefix={`futureide_${project.id}_w4_v1`}
                onBackToWeek3={() => openWeek(3)}
                onOpenIDE={() => setView('ide')}
                onExportLocalData={onExportLocalData}
                lessonsCompleted={getWeekLessons(4)}
                onCompleteLesson={(l) => completeLesson(4, l)}
                getSubmission={(lesson, fieldId) => getSubmission(4, lesson as LessonNumber, fieldId)}
                onSubmitText={(lesson, fieldId, value) => submitText(4, lesson as LessonNumber, fieldId, value)}
                canCompleteLesson={(lesson) => canCompleteLesson(4, lesson as LessonNumber)}
                getBlockReason={(lesson) => {
                  const miss = missingRequired(4, lesson as LessonNumber);
                  return miss.length ? `先提交：${miss.map((m) => m.label).join('、')}` : '完成本课时小任务后点亮';
                }}
              />
            </Suspense>
          ) : (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-black text-slate-500">Week {activeWeek}</div>
                  <div className="text-2xl font-black text-slate-900 mt-1">内容准备中</div>
                  <div className="text-sm text-slate-600 mt-2">
                    展示与迭代（即将上线）
                  </div>
                </div>
                {!isWeekUnlocked(activeWeek) && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700">
                    <span className="font-black">未解锁：</span>完成上一周后点亮
                  </div>
                )}
              </div>

              <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
                你可以先完成前置周任务：每周 4 课时，完成后会在仪表盘点亮对应徽章。
              </div>
            </motion.div>
          )}
            </>
          )}
        </div>
        {!showOverview && <StudentAIAssistantDock />}
        </div>
        </StudentAIAssistantProvider>
      </div>
      </div>

    </div>
    <InPageExternalViewer viewer={viewer} onClose={closeViewer} />
    </>
  );
};
