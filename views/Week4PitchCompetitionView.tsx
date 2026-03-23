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
    matchLabel: '项目流程 / 表达与交流 / 评价改进',
    course: '信息科技',
  },
  cn_art_2022: {
    id: 'cn_art_2022',
    title: '义务教育艺术课程标准（2022年版）',
    publisher: '教育部（上海同样执行）',
    year: '2022',
    url: 'https://fgw.sh.gov.cn/cmsres/11/112b617cd1c14be1bc510c027c0e238c/1ac499794905a175f05f8d98439e0ee0.pdf',
    matchLabel: '表达与交流 / 设计意识 / 审美判断',
    course: '艺术',
  },
};

const COMPETITIONS: {
  id: string;
  title: string;
  org: string;
  url: string;
  accent: string;
  summary: string;
  highlights: string[];
  extraLink?: ExternalLink;
}[] = [
  {
    id: 'secsa',
    title: '上海市青少年机器人知识与实践比赛',
    org: '上海本地赛事（通知示例）',
    url: 'https://www.secsa.cn/Front/NewsInfo/NewsShow/10486',
    accent: 'from-[#2B4C7E] to-[#1E3A8A]',
    summary: '典型结构：知识竞赛 + 自选实践项目。先对标规则，再决定“做什么、怎么证明”。',
    highlights: ['报名常见路径：学校/区 → 市', '知识竞赛通常给“编号/资格”', '强调安全、规范、过程记录'],
  },
  {
    id: 'aiic',
    title: '全国青少年人工智能创新挑战赛（AIIC）',
    org: '全国性赛事（青少年 AI 创新）',
    url: 'http://aiic.china61.org.cn/',
    accent: 'from-[#4C3B8F] to-[#2563EB]',
    summary: '面向青少年的 AI 创新赛事，覆盖机器人、算法、硬件、创意等方向，强调“用 AI 解决真实问题”。',
    highlights: ['先写清楚：问题/方案/独特性/证据', '材料通常需要：说明书/图片/过程记录', '鼓励团队协作与表达展示'],
  },
  {
    id: 'wrcn',
    title: '世界机器人大会青少年机器人设计与信息素养大赛',
    org: '面向青少年的机器人设计与信息素养赛事',
    url: 'https://worldrobotcn.com/',
    accent: 'from-[#1F6F78] to-[#0F766E]',
    summary: '关注机器人设计与信息素养：不仅要能跑，还要能解释“为什么这样设计、如何验证”。',
    highlights: ['强调信息素养：数据/证据/表达', '常见材料：结构图、流程、展示', '更看重“清晰与可复现”'],
    extraLink: {
      title: '官方赛事页（章程/通知）',
      url: 'https://worldrobotconference.com/cn-2024-robot/robot_x1.php',
      note: '如需查章程/赛项，优先看官方发布。',
    },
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

const GoalRubricPicker: React.FC<{ storageKey: string }> = ({ storageKey }) => {
  const [picked, setPicked] = useLocalStorageState<string[]>(`${storageKey}_picked_v1`, []);
  const items = [
    { id: 'safety', title: '安全与规则', desc: '不危险、合规、可控（最重要的底线）', color: `${HEXAPOD_THEME.surfaces.focus} text-slate-900` },
    { id: 'logic', title: '逻辑与证据', desc: '说得清楚、有数据/对照/图', color: `${HEXAPOD_THEME.surfaces.task} text-slate-900` },
    { id: 'innovation', title: '创意与独特性', desc: '别人没有的点：结构/算法/用途', color: `${HEXAPOD_THEME.surfaces.team} text-slate-900` },
    { id: 'value', title: '社会价值', desc: '解决真实问题：救援/巡检/环保等', color: `${HEXAPOD_THEME.surfaces.strategy} text-slate-900` },
  ];

  const toggle = (id: string) => {
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 2)));
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-black text-slate-900">目标校准：评审到底在看什么？</div>
          <div className="text-sm text-slate-600 mt-1">选 1-2 个你们最想“拉满”的维度（选多了反而讲不清）。</div>
        </div>
        <div className={`rounded-xl px-3 py-2 text-[11px] text-slate-700 ${HEXAPOD_THEME.surfaces.task}`}>
          已选：<span className="font-black">{picked.length}</span>/2
        </div>
      </div>
      <div className="mt-3 grid md:grid-cols-2 gap-3">
        {items.map((it) => {
          const active = picked.includes(it.id);
          return (
            <button
              key={it.id}
              type="button"
              onClick={() => toggle(it.id)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                active ? it.color : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
              title="点击选择/取消"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-black">{it.title}</div>
                <span className="material-symbols-outlined text-[18px]">{active ? 'check_circle' : 'radio_button_unchecked'}</span>
              </div>
              <div className="text-sm mt-1 opacity-90">{it.desc}</div>
            </button>
          );
        })}
      </div>
      <div className="mt-3 text-[11px] text-slate-600">
        记忆点：比赛不是“谁更炫”，而是“谁更安全、讲得更清楚、能证明有用”。
      </div>
    </div>
  );
};

const CompetitionBoard: React.FC = () => {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-black text-slate-900 text-lg">赛事简介看板（点卡片进入官网）</div>
          <div className="text-sm text-slate-700 mt-1">先看规则与评审重点，再决定“做什么、怎么写申报”。</div>
        </div>
        <div className={`rounded-xl px-3 py-2 text-[11px] text-slate-700 shadow-sm ${HEXAPOD_THEME.surfaces.task}`}>
          记忆点：<span className="font-black">规则</span> → <span className="font-black"><HexapodGlossaryTerm term="证据链" /></span> → <span className="font-black">表达</span>
        </div>
      </div>

      <div className="mt-3 grid lg:grid-cols-3 gap-3">
        {COMPETITIONS.map((c) => (
          <a
            key={c.id}
            href={c.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-[0_12px_30px_-14px_rgba(15,23,42,0.16)] hover:-translate-y-0.5 transition-all overflow-hidden"
            title="点击打开网站（新标签页）"
          >
            <div className={`p-4 text-white bg-gradient-to-r ${c.accent} shadow-inner`}>
              <div className="text-xs font-black text-white/90">{c.org}</div>
              <div className="text-sm font-black mt-1 leading-snug">{c.title}</div>
            </div>
            <div className="p-4">
              <div className="text-sm text-slate-800 leading-relaxed">{c.summary}</div>
              <ul className="mt-3 space-y-1 text-[12px] text-slate-800 list-disc pl-5">
                {c.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              {c.extraLink ? (
                <div className="mt-3">
                  <a
                    href={c.extraLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-black bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full px-3 py-1.5"
                    title={c.extraLink.note}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="material-symbols-outlined text-[16px]">bookmark</span>
                    {c.extraLink.title}
                  </a>
                </div>
              ) : null}
              <div className="mt-3 text-[11px] text-slate-600 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                点击进入网站
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

type PeerScore = { creativity: number; logic: number; expression: number; createdAt: number };

const PeerScorePanel: React.FC<{ storageKey: string }> = ({ storageKey }) => {
  const [scores, setScores] = useLocalStorageState<PeerScore[]>(`${storageKey}_scores_v1`, []);
  const [draft, setDraft] = useState<PeerScore>({ creativity: 3, logic: 3, expression: 3, createdAt: Date.now() });

  const avg = useMemo(() => {
    const n = scores.length || 1;
    const sum = scores.reduce(
      (acc, s) => ({
        creativity: acc.creativity + s.creativity,
        logic: acc.logic + s.logic,
        expression: acc.expression + s.expression,
      }),
      { creativity: 0, logic: 0, expression: 0 },
    );
    return {
      creativity: Math.round((sum.creativity / n) * 10) / 10,
      logic: Math.round((sum.logic / n) * 10) / 10,
      expression: Math.round((sum.expression / n) * 10) / 10,
      count: scores.length,
    };
  }, [scores]);

  const add = () => setScores((prev) => [{ ...draft, createdAt: Date.now() }, ...prev].slice(0, 30));

  const Bar: React.FC<{ label: string; v: number; color: string }> = ({ label, v, color }) => (
    <div className="rounded-xl bg-white border border-slate-200 p-3">
      <div className="flex items-center justify-between text-xs font-black text-slate-700">
        <span>{label}</span>
        <span className="font-mono">{v.toFixed(1)}/5</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, (v / 5) * 100))}%` }} />
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-black text-slate-900">互评画像：同学打分（1-5）</div>
          <div className="text-sm text-slate-600 mt-1">打分越少越严谨：每次只说 1 个“优点”+ 1 个“可改进”。</div>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-700">
          已记录：<span className="font-black">{avg.count}</span> 次互评
        </div>
      </div>

      <div className="mt-3 grid md:grid-cols-3 gap-3">
        <Bar label="创意" v={avg.creativity} color="bg-indigo-500" />
        <Bar label="逻辑" v={avg.logic} color="bg-cyan-500" />
        <Bar label="表达" v={avg.expression} color="bg-emerald-500" />
      </div>

      <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200 p-3">
        <div className="text-xs font-black text-slate-700 mb-2">给一条新互评</div>
        <div className="grid md:grid-cols-3 gap-3">
          {(
            [
              { k: 'creativity', label: '创意', color: 'accent-indigo-600' },
              { k: 'logic', label: '逻辑', color: 'accent-cyan-600' },
              { k: 'expression', label: '表达', color: 'accent-emerald-600' },
            ] as const
          ).map((x) => (
            <div key={x.k} className="rounded-xl bg-white border border-slate-200 p-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-black text-slate-700">{x.label}</div>
                <div className="text-xs font-black text-slate-500">{draft[x.k]}/5</div>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={draft[x.k]}
                onChange={(e) => setDraft((prev) => ({ ...prev, [x.k]: Number(e.target.value) }))}
                className={`mt-2 w-full ${x.color}`}
              />
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="text-[11px] text-slate-600">建议：每组至少互评 3 次，平均更稳定。</div>
          <button
            type="button"
            onClick={add}
            className="rounded-xl px-4 py-2 text-xs font-black bg-primary text-white hover:bg-primary-dark flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            记录一次互评
          </button>
        </div>
      </div>
    </div>
  );
};

export const Week4PitchCompetitionView: React.FC<{
  storageKeyPrefix: string;
  onBackToWeek3: () => void;
  onOpenIDE: () => void;
  onExportLocalData?: () => void;
  lessonsCompleted: number[];
  onCompleteLesson: (lesson: 1 | 2 | 3 | 4) => void;
  getSubmission: (lesson: 1 | 2 | 3 | 4, fieldId: string) => string;
  onSubmitText: (lesson: 1 | 2 | 3 | 4, fieldId: string, value: string) => void;
  canCompleteLesson: (lesson: 1 | 2 | 3 | 4) => boolean;
  getBlockReason: (lesson: 1 | 2 | 3 | 4) => string;
}> = ({
  storageKeyPrefix,
  onBackToWeek3,
  onOpenIDE,
  onExportLocalData,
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

  const lessons = useMemo(
    () => [
      { id: 'w4l1', label: '第一课时', title: "0-45' 目标校准：对标比赛标准", subtitle: '知道评审在看什么', gradient: 'bg-gradient-to-r from-slate-900 to-slate-800' },
      { id: 'w4l2', label: '第二课时', title: "45-90' 逻辑梳理：项目三要素", subtitle: '问题/方案/独特性', gradient: 'bg-gradient-to-r from-cyan-600 to-blue-700' },
      { id: 'w4l3', label: '第三课时', title: "90-135' 挑战：项目申报书草稿", subtitle: '按模板写 + AI 润色', gradient: 'bg-gradient-to-r from-indigo-600 to-purple-700' },
      { id: 'w4l4', label: '第四课时', title: "135-180' 模拟答辩 + 互评画像", subtitle: '3 分钟 Pitch + 同伴评分', gradient: 'bg-gradient-to-r from-emerald-600 to-teal-700' },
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
            <h1 className="text-2xl font-black text-gray-900 mb-2">第 4 周：开题汇报与竞赛对接</h1>
            <p className="text-gray-500 text-sm mb-3">
              核心目标：对标比赛标准，完成项目申报书雏形，并能用 3 分钟讲清楚项目。
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToWeek3}
            className="shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-sm font-black text-slate-800 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            返回 Week3
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm mt-1">
          <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.neutral}`}>
            <span className="material-symbols-outlined text-slate-500 text-base">schedule</span>
            <span className="text-slate-700 font-bold">4 课时 / 180分钟</span>
          </span>
          <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.strategy}`}>
            <span className="material-symbols-outlined text-amber-600 text-base">emoji_events</span>
            <span className="text-slate-700 font-bold">竞赛对接</span>
          </span>
          <span className={`flex items-center gap-1 px-3 py-1 rounded-full ${HEXAPOD_THEME.chips.focus}`}>
            <span className="material-symbols-outlined text-emerald-600 text-base">campaign</span>
            <span className="text-slate-700 font-bold">表达与答辩</span>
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
          <CompetitionBoard />
          <GoalRubricPicker storageKey={`${storageKeyPrefix}_w4l1_rubric`} />
          <QuickSingleChoice
            question="竞赛对接里最先要做的一件事是？"
            options={[
              { k: 'A', t: '先做一张很炫的海报', tip: '海报重要，但不是第一步。先弄清规则和目标。', ok: false },
              { k: 'B', t: '读赛项规则，明确评审维度与硬性限制', tip: '对！先对标规则，避免“做了半天不合规”。', ok: true },
              { k: 'C', t: '先把舵机换成最贵的', tip: '不对。贵不等于能得分，且可能不合规。', ok: false },
              { k: 'D', t: '先写一堆技术名词', tip: '不对。评审更看“能解决什么问题 + 证据”。', ok: false },
            ]}
          />
          <SaveableTextArea
            id="w4-1-goal"
            label="你们的参赛目标是什么？最想拿分的是哪一项？"
            placeholder="例：我们要参加【X赛项】。我们最想拿分的是【安全/逻辑/创意/价值】。我们要解决的问题是……"
            rows={3}
            savedValue={getSubmission(1, 'goal')}
            onSubmit={(v) => onSubmitText(1, 'goal', v)}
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
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <div className="font-black text-slate-900">项目三要素（比赛版）</div>
              <div className="mt-2 grid md:grid-cols-3 gap-3 text-sm">
                {[
                  { t: '1) 发现的问题', d: '谁遇到？在哪？有什么影响？' },
                  { t: '2) 我的解决方案', d: '机器人做什么动作？用什么传感器/结构？' },
                  { t: '3) 技术的独特性', d: '为什么你们更好？有什么证据/对照？' },
                ].map((x) => (
                  <div key={x.t} className="rounded-2xl bg-[#e4e8ec] border border-[#cbd4d9] p-4">
                    <div className="font-black text-slate-900">{x.t}</div>
                    <div className="text-slate-700 mt-1">{x.d}</div>
                  </div>
                ))}
              </div>

              <details className="mt-3 rounded-2xl bg-[#e8e2e9] border border-[#d0c6d0] p-3">
                <summary className="cursor-pointer select-none text-xs font-black text-slate-800">
                  课本对照与课程标准
                </summary>
                <div className="mt-2 text-[12px] text-slate-700 leading-relaxed space-y-2">
                  <div className="rounded-lg bg-white border border-slate-200 p-2">
                    <div className="text-[11px] font-black text-slate-500 mb-1">课本对照（常见写法）</div>
                    <div>
                      在信息科技课本里，常用“<span className="font-black">提出问题 → 设计方案 → 实现与测试 → 展示与改进</span>”来写项目报告；
                      在艺术/美术课本里，常用“<span className="font-black">主题/受众 → 表达方式 → 评价与改进</span>”来讲作品呈现。
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(['cn_it_2022', 'cn_art_2022'] as const).map((sid) => (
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

            <SaveableTextArea
              id="w4-2-three"
              label="请按顺序写出项目三要素：问题、方案、独特性"
              placeholder={'按顺序写：1) 问题 2) 方案 3) 独特性（每条 1-2 句）。'}
              rows={3}
              savedValue={getSubmission(2, 'three')}
              onSubmit={(v) => onSubmitText(2, 'three', v)}
            />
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
              <div className="font-black text-slate-900"><HexapodGlossaryTerm term="申报书" />草稿模板</div>
              <div className="mt-2 text-sm text-slate-700 leading-relaxed">
                你不需要一次写完“完美申报书”。先写一个能让别人看懂的版本，再逐步润色。
              </div>
              <div className="mt-3 rounded-2xl bg-[#e4e8ec] border border-[#cad4da] p-3 font-mono text-[12px] text-slate-700 whitespace-pre-wrap">
{`① 项目名称：____
② 发现的问题：谁遇到？在哪？有什么影响？
③ 解决方案：机器人做什么？用到哪些结构/传感器/控制？
④ 独特性：你们和别人相比“更好在哪里”？有什么证据？
⑤ 安全与规则：如何避免危险？如何符合规则？
⑥ 预期效果：成功的样子是什么？怎么证明？`}
              </div>
              <div className="mt-3 rounded-2xl bg-slate-900 border border-slate-700 p-4 text-white">
                <div className="font-black mb-1">AI 润色小技巧（只改一件事）</div>
                <div className="text-sm text-slate-200 leading-relaxed">
                  把一段文字给 AI，并加一句：<span className="text-cyan-300 font-black">“请把这段改得更像比赛申报书：逻辑更清楚、句子更短、并补上安全与证据。”</span>
                </div>
              </div>
            </div>

            <SaveableTextArea
              id="w4-3-application"
              label="请先写一版申报书草稿"
              placeholder="按模板写一版即可（可先短后长）。"
              rows={3}
              savedValue={getSubmission(3, 'application')}
              onSubmit={(v) => onSubmitText(3, 'application', v)}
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
            <div className="rounded-2xl bg-white border border-slate-200 p-4">
              <div className="font-black text-slate-900">3 分钟 <HexapodGlossaryTerm term="Pitch" /> 参考脚本</div>
              <div className="mt-2 grid md:grid-cols-3 gap-3 text-sm">
                {[
                  { t: '0:00-0:20 我们是谁', d: '战队名 + 一句话使命' },
                  { t: '0:20-1:10 痛点与证据', d: '问题在哪 + 证据/对照（照片/数据）' },
                  { t: '1:10-2:20 方案与独特性', d: '机器人怎么做 + 为什么你们更好' },
                  { t: '2:20-2:50 安全与规则', d: '怎么确保安全/合规' },
                  { t: '2:50-3:00 结尾一句话', d: '一句“记得住”的口号' },
                ].map((x) => (
                  <div key={x.t} className="rounded-2xl bg-[#e8e1e9] border border-[#d1c6d0] p-4">
                    <div className="font-black text-slate-900">{x.t}</div>
                    <div className="text-slate-700 mt-1">{x.d}</div>
                  </div>
                ))}
              </div>
            </div>

            <SaveableTextArea
              id="w4-4-pitch"
              label="请写出你的 3 分钟 Pitch 脚本"
              placeholder="按上面的 5 段写：每段 1-2 句。越短越容易背。"
              rows={3}
              savedValue={getSubmission(4, 'pitch')}
              onSubmit={(v) => onSubmitText(4, 'pitch', v)}
            />

            <PeerScorePanel storageKey={`${storageKeyPrefix}_w4_peer`} />

            <div className="rounded-2xl bg-slate-900 border border-slate-700 p-6 text-white">
              <div className="font-black text-lg">恭喜完成前置课程</div>
              <div className="text-sm text-slate-200 mt-2">
                请进入 IDE 继续项目深化：整理申报书、完善结构与控制、把证据链补齐（图/表/视频）。
              </div>
              <button
                type="button"
                onClick={onOpenIDE}
                className="mt-4 w-full rounded-2xl bg-white text-slate-900 font-black py-4 flex items-center justify-center gap-2 hover:brightness-95 active:brightness-90"
              >
                <span className="material-symbols-outlined">terminal</span>
                进入 IDE 继续深化
              </button>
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
