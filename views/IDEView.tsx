import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IMAGES, PROJECTS, PROJECT_IDS } from '../constants';
import { AikeGradientTitle } from '../components/AikeGradientTitle';
import {
  IDEProjectTelemetry,
  IDEProgressStore,
  IDEStage,
  LearningProgressStore,
  SubmissionsStore,
} from '../types';
import { sendToAI } from '../lib/ai-chat-kit';
import { useIDESync } from './ide/hooks/useIDESync';
import { readJson, writeJson } from '../storage';
import * as aiConvService from '../services/aiConversationService';

type ProjectStage = IDEStage;
type SimpleMessage = { role: 'ai' | 'user'; text: string };
type BrainstormMessage = SimpleMessage & { feature?: { title: string; desc: string; icon: string } };

type BoardCardId = 'goal' | 'reference' | 'evidence';

type BoardCardPosition = {
  x: number;
  y: number;
};

type BoardLayoutState = Record<BoardCardId, BoardCardPosition>;

type CustomProjectRegistryItem = {
  id: string;
  name: string;
  updatedAt: number;
};

type CourseBlueprint = {
  title: string;
  summary: string;
  ideMission: string;
  physicalTarget: string;
  learningBridge: string;
  brainstormOpening: string[];
  modelingOpening: string[];
  inspirations: Array<{ title: string; desc: string; img: string }>;
  features: Array<{ title: string; icon: string; desc: string }>;
  quickActions: Record<ProjectStage, Array<{ label: string; prompt: string }>>;
};

type EngineeringWorkspace = {
  mode: 'robotics' | 'spatial' | 'system' | 'interaction' | 'planning';
  badge: string;
  inputPlaceholder: string;
  simulateActionLabel: string;
  primaryTab: { label: string; icon: string; fileName: string };
  secondaryTab: { label: string; icon: string; fileName: string };
  topCards: Array<{ title: string; value: string }>;
  primaryContent: string;
  secondaryContent: string;
};

type SimulationResult = {
  logs: string[];
  verdict: string;
  metrics: Array<{ label: string; value: number }>;
  nextActions: string[];
};

type SimulationWorkspace = {
  mode: 'robotics' | 'lighting' | 'system' | 'interaction' | 'planning';
  panelTitle: string;
  goalTitle: string;
  goalText: string;
  runLabel: string;
  resetLabel: string;
  sceneCaption: string;
};

const STAGES: { id: ProjectStage; label: string; subLabel: string; icon: string; color: string }[] = [
  { id: 'brainstorm', label: '01. 头脑风暴', subLabel: '灵感与案例', icon: 'lightbulb', color: 'text-yellow-500' },
  { id: 'modeling', label: '02. 外观造型', subLabel: '3D 结构设计', icon: 'view_in_ar', color: 'text-blue-500' },
  { id: 'engineering', label: '03. 工程核心', subLabel: '实现与落地', icon: 'memory', color: 'text-cyan-500' },
  { id: 'simulation', label: '04. 模拟运行', subLabel: '验证与推演', icon: 'rocket_launch', color: 'text-purple-500' },
];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const parseSubmissionKey = (key: string) => {
  const [weekText, lessonText, ...fieldParts] = key.split('.');
  const week = Number(weekText);
  const lesson = Number(lessonText);
  return {
    week: Number.isFinite(week) ? week : null,
    lesson: Number.isFinite(lesson) ? lesson : null,
    fieldId: fieldParts.join('.'),
  };
};

const formatSubmissionFieldLabel = (fieldId: string) =>
  fieldId
    .split('_')
    .filter(Boolean)
    .map((chunk) => {
      if (/^[a-z0-9]+$/i.test(chunk)) {
        return chunk.charAt(0).toUpperCase() + chunk.slice(1);
      }
      return chunk;
    })
    .join(' ');

const summarizeSubmissionSnippet = (text: string, maxLength = 34) => {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return '还没有填写具体内容';
  return normalized.length > maxLength ? `${normalized.slice(0, maxLength)}...` : normalized;
};

const getSyncStatusLabel = (value: string) => {
  if (value === 'synced') return { label: '已同步', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  if (value === 'syncing') return { label: '同步中', className: 'bg-sky-50 text-sky-700 border-sky-200' };
  if (value === 'offline') return { label: '离线编辑', className: 'bg-amber-50 text-amber-700 border-amber-200' };
  return { label: '待同步', className: 'bg-slate-100 text-slate-600 border-slate-200' };
};

const getBlueprint = (projectId: string, projectTitle: string, image: string): CourseBlueprint => {
  if (projectId.startsWith('custom-')) {
    return {
      title: projectTitle,
      summary: '这是一个全新的项目起点，还没有接入课程进度、学习提交或旧的 IDE 记录。',
      ideMission: '先把你脑海里的方向说出来，再一起把目标、对象、场景和第一步动作整理清楚。',
      physicalTarget: '从一个模糊想法出发，先形成清楚的项目方向和第一版开题描述。',
      learningBridge: '这是一个全新的起点，你可以完全从自己的想法开始。',
      brainstormOpening: [
        '这是一个全新的项目起点。',
        '你想做什么？让我们一起来讨论一下吧。',
      ],
      modelingOpening: [
        '这里还是一块空白画板。等你先把想法说清楚，我们再继续推进到造型和结构。',
      ],
      inspirations: [],
      features: [],
      quickActions: {
        brainstorm: [
          { label: '先说主题', prompt: '我想先说说这个项目的大方向，请帮我一起整理。' },
          { label: '从问题开始', prompt: '我现在只有一个问题意识，请帮我把它慢慢变成项目。' },
          { label: '一起开脑洞', prompt: '我还没有想清楚，你先带我一起头脑风暴吧。' },
        ],
        modeling: [],
        engineering: [],
        simulation: [],
      },
    };
  }

  if (projectId === '2') {
    return {
      title: '六足机器人实战营',
      summary: '课程里的四周学习主要完成了认知启蒙、结构拆解、审美方向和项目开题，真正的结构推演、动作逻辑和模拟验证需要在 IDE 里继续完成。',
      ideMission: '',
      physicalTarget: '完成一套可解释的六足机器人方案，能说明外形依据、舵机布局、步态逻辑和模拟结果。',
      learningBridge: '课程负责开题立项，IDE 负责把立项继续推到“能做、能调、能验证”。',
      brainstormOpening: [
        '已接入《六足机器人实战营》的课程主题。',
        '你想先整理任务目标、结构约束，还是把课程里的灵感继续推成可执行方案？我会按六足机器人的真实落地路径陪你往下做。',
      ],
      modelingOpening: [
        '我们已经从课程进入《六足机器人实战营》的造型阶段。现在要把课程中的想法继续推到结构、视图和材质层面。',
        '你可以告诉我：你想强化仿生支撑感、机甲任务感，还是实验平台感？我会给你对应的建模重点。',
      ],
      inspirations: [
        { title: '仿生蜘蛛', desc: '借鉴腹部、足端比例和稳定支撑关系。', img: image },
        { title: '科幻机甲', desc: '适合强化任务感、装甲语言和能源模块。', img: 'https://images.unsplash.com/photo-1612810806695-30f7a8258391?q=80&w=600&auto=format&fit=crop' },
        { title: '月面探测载具', desc: '适合强调复杂地形、跨越和重心分配。', img: 'https://images.unsplash.com/photo-1541562232579-512a21360020?q=80&w=600&auto=format&fit=crop' },
      ],
      features: [
        { title: '三角步态', icon: 'directions_walk', desc: '将 6 条腿拆成两组交替前进，优先保证稳定。' },
        { title: '地形适应', icon: 'terrain', desc: '面对不同坡度和障碍，动态修正每条腿的抬升高度。' },
        { title: '姿态补偿', icon: 'balance', desc: '根据重心偏移与倾角，实时调整支撑腿姿态。' },
        { title: '任务载荷', icon: 'precision_manufacturing', desc: '考虑传感器、相机、电池后重新校正结构与扭矩。' },
      ],
      quickActions: {
        brainstorm: [
          { label: '提炼立项方向', prompt: '请根据我目前的课程学习进度，帮我把六足机器人项目提炼成一句清晰的立项方向。' },
          { label: '列出关键约束', prompt: '请列出六足机器人从课程走到 IDE 落地时，最关键的 4 个结构约束。' },
          { label: '生成需求清单', prompt: '请帮我整理六足机器人在 IDE 深化阶段要补齐的需求、功能和验证项目。' },
        ],
        modeling: [
          { label: '生成外形草案', prompt: '请基于课程里已有的灵感和结构学习，给我一套六足机器人外观造型方向和三视图重点。' },
          { label: '拆出结构层级', prompt: '请把六足机器人的机身、腿部、关节、传感器外壳按层级拆分，方便我继续建模。' },
          { label: '材质与配色', prompt: '请给我一套适合六足机器人的材质、配色和赛博风格建议。' },
        ],
        engineering: [
          { label: '步态控制逻辑', prompt: '请根据六足机器人课程内容，帮我搭一份三角步态控制逻辑和变量说明。' },
          { label: '舵机映射表', prompt: '请帮我整理六足机器人 18 自由度的舵机编号、关节角色和调试顺序。' },
          { label: '硬件检查单', prompt: '请帮我输出一份六足机器人实际装配和调试前的硬件检查清单。' },
        ],
        simulation: [
          { label: '模拟异常排查', prompt: '请根据当前模拟结果，分析可能导致六足机器人步态不稳定的原因。' },
          { label: '优化建议', prompt: '请结合当前课程目标，给我 3 条最值得优先修改的模拟优化建议。' },
          { label: '形成答辩话术', prompt: '请把这次模拟验证结果整理成适合学生答辩讲解的话术。' },
        ],
      },
    };
  }

  return {
    title: projectTitle,
    summary: '课程中的观察、讨论和阶段提交，会在这里继续转化成可执行的方案、制作路径和验证结果。',
    ideMission: '把课程中形成的想法继续深化成更完整的结构、逻辑和验证闭环。',
    physicalTarget: '从课题立项继续推进到可展示的设计方案、操作步骤和验证结论。',
    learningBridge: '课程负责搭建问题，IDE 负责把问题继续推向实施。',
    brainstormOpening: [
      `已接入《${projectTitle}》的课程主题。`,
      `你想先梳理这个主题的核心任务、用户场景，还是把课程里的学习线索继续推成更具体的实施方案？我会按这个主题继续陪你深化。`,
    ],
    modelingOpening: [
      `我们已经进入《${projectTitle}》的造型与结构阶段。现在要把课程中的想法继续推进到形态、模块和表达层面。`,
      '你可以直接告诉我：你更想先处理结构骨架、界面布局、空间组织，还是视觉风格？我会按当前主题给你对应建议。',
    ],
    inspirations: [
      { title: `${projectTitle} 核心场景`, desc: '把课程中提到的真实情境转成可执行任务。', img: image },
      { title: '用户使用情境', desc: '补齐对象、环境、限制条件和目标结果。', img: image },
      { title: '成果展示样式', desc: '提前规划最后要交付的图、逻辑和表达方式。', img: image },
    ],
    features: [
      { title: '需求拆解', icon: 'list_alt', desc: '把课程里的目标分成可以继续执行的小任务。' },
      { title: '结构规划', icon: 'account_tree', desc: '梳理模块之间的连接、顺序和依赖关系。' },
      { title: '实现工具', icon: 'build', desc: '明确要继续使用的 AI、结构、代码或模拟工具。' },
      { title: '结果验证', icon: 'science', desc: '输出一套可观察、可说明的验证结果。' },
    ],
    quickActions: {
      brainstorm: [
        { label: '梳理立项问题', prompt: `请帮我把《${projectTitle}》课程里已经学到的内容，转成 IDE 继续深化的开题问题。` },
        { label: '列出用户需求', prompt: `请帮我提炼《${projectTitle}》在 IDE 阶段最核心的 3 个用户需求。` },
        { label: '补齐项目边界', prompt: `请帮我整理《${projectTitle}》从课程进入 IDE 之后需要明确的边界和目标。` },
      ],
      modeling: [
        { label: '生成设计骨架', prompt: `请帮我为《${projectTitle}》生成一份造型和结构骨架。` },
        { label: '补足模块拆分', prompt: `请帮我把《${projectTitle}》需要继续建模的模块拆出来。` },
        { label: '给出表达建议', prompt: `请帮我给《${projectTitle}》生成更清晰的视觉表达建议。` },
      ],
      engineering: [
        { label: '继续实现逻辑', prompt: `请帮我把《${projectTitle}》继续推进到可操作的实现逻辑。` },
        { label: '工具和步骤', prompt: `请帮我列出《${projectTitle}》真正动手前需要的工具、步骤和检查项。` },
        { label: '风险排查', prompt: `请帮我预判《${projectTitle}》实现阶段会遇到的风险。` },
      ],
      simulation: [
        { label: '模拟验证点', prompt: `请帮我给《${projectTitle}》生成一套模拟验证维度和判定标准。` },
        { label: '改进建议', prompt: `请帮我结合模拟结果，给《${projectTitle}》提出 3 条改进建议。` },
        { label: '成果表达', prompt: `请把《${projectTitle}》的模拟结论整理成学生可讲述的表达稿。` },
      ],
    },
  };
};

const createDefaultProjectTelemetry = (blueprint: CourseBlueprint): IDEProjectTelemetry => ({
  currentStage: 'brainstorm',
  designGenerated: false,
  isRunning: false,
  brainstormChats: blueprint.brainstormOpening.map((text) => ({ role: 'ai' as const, text })),
  modelingMessages: blueprint.modelingOpening.map((text) => ({ role: 'ai' as const, text })),
  engineeringMessages: [
    { role: 'ai', text: `我会围绕《${blueprint.title}》把课程中的学习线索继续转成可执行的工具步骤。你可以随时让我生成结构、逻辑或调试建议。` },
  ],
  updatedAt: 0,
});

const LEGACY_BRAINSTORM_TEXTS = [
  '已为你创建新项目。你的目标是制作一个"六足机器人"。',
  '已为你创建新项目。你的目标是制作一个“六足机器人”。',
  '有什么想法吗？我可以帮你生成步态算法或者寻找仿生灵感。',
];

const LEGACY_MODELING_TEXTS = [
  '已进入外观造型阶段。你可以让我生成一版六足机器人的造型草案。',
  '请描述你想要的外观方向，我会帮你生成六足机器人的结构和造型建议。',
];

const isLegacyBrainstormIntro = (messages: Array<{ role: 'ai' | 'user'; text: string }>) => {
  const aiTexts = messages.filter((message) => message.role === 'ai').slice(0, 2).map((message) => message.text.trim());
  return aiTexts.some((text) => LEGACY_BRAINSTORM_TEXTS.includes(text));
};

const isLegacyModelingIntro = (messages: Array<{ role: 'ai' | 'user'; text: string }>) => {
  const aiTexts = messages.filter((message) => message.role === 'ai').slice(0, 2).map((message) => message.text.trim());
  return aiTexts.some((text) => LEGACY_MODELING_TEXTS.includes(text));
};

const serializeTelemetryState = (data: {
  currentStage: IDEStage;
  designGenerated: boolean;
  isRunning: boolean;
  brainstormChats: { role: 'ai' | 'user'; text: string }[];
  modelingMessages: { role: 'ai' | 'user'; text: string }[];
  engineeringMessages: { role: 'ai' | 'user'; text: string }[];
} | null | undefined) => JSON.stringify({
  currentStage: data?.currentStage ?? 'brainstorm',
  designGenerated: Boolean(data?.designGenerated),
  isRunning: Boolean(data?.isRunning),
  brainstormChats: (data?.brainstormChats ?? []).map(({ role, text }) => ({ role, text })),
  modelingMessages: (data?.modelingMessages ?? []).map(({ role, text }) => ({ role, text })),
  engineeringMessages: (data?.engineeringMessages ?? []).map(({ role, text }) => ({ role, text })),
});

const buildStageReadyMap = (args: {
  lessonCount: number;
  submissionCount: number;
  designGenerated: boolean;
  brainstormCount: number;
  modelingCount: number;
  engineeringCount: number;
  isRunning: boolean;
}) => {
  const brainstorm = clamp(args.lessonCount * 10 + args.submissionCount * 12 + args.brainstormCount * 8, 10, 100);
  const modeling = clamp(args.lessonCount * 8 + args.submissionCount * 10 + args.modelingCount * 10 + (args.designGenerated ? 22 : 0), 8, 100);
  const engineering = clamp(args.lessonCount * 7 + args.submissionCount * 9 + args.engineeringCount * 11, 6, 100);
  const simulation = clamp(args.lessonCount * 6 + args.submissionCount * 8 + args.engineeringCount * 7 + (args.isRunning ? 25 : 0), 5, 100);
  return { brainstorm, modeling, engineering, simulation };
};

const buildRobotSimulationOutput = (args: {
  projectTitle: string;
  terrainMode: '平整教室地面' | '缓坡草地' | '碎石障碍路面';
  gaitMode: '三角步态' | '波浪步态' | '谨慎低速步态';
  payloadMode: '轻载' | '标准' | '重载';
  stabilityBias: number;
  speedBias: number;
  lessonCount: number;
  submissionCount: number;
}): SimulationResult => {
  const terrainPenalty = args.terrainMode === '碎石障碍路面' ? 18 : args.terrainMode === '缓坡草地' ? 8 : 2;
  const payloadPenalty = args.payloadMode === '重载' ? 14 : args.payloadMode === '标准' ? 7 : 2;
  const gaitBonus = args.gaitMode === '三角步态' ? 10 : args.gaitMode === '波浪步态' ? 5 : 12;
  const learningBonus = clamp(args.lessonCount * 2 + args.submissionCount * 3, 0, 24);
  const stabilityScore = clamp(args.stabilityBias + gaitBonus + learningBonus - terrainPenalty - payloadPenalty, 38, 96);
  const speedScore = clamp(args.speedBias + (args.gaitMode === '波浪步态' ? 10 : 2) - (args.payloadMode === '重载' ? 10 : 2), 32, 94);
  const controlScore = clamp(Math.round((stabilityScore * 0.55 + speedScore * 0.45)), 35, 95);
  const verdict = stabilityScore >= 78 && controlScore >= 76 ? '建议进入下一轮打样' : stabilityScore >= 62 ? '建议继续调参验证' : '建议先回到工程核心补齐控制逻辑';

  const logs = [
    `载入项目：${args.projectTitle}`,
    `场景：${args.terrainMode} / 载荷：${args.payloadMode} / 步态：${args.gaitMode}`,
    `读取课程输入：${args.lessonCount} 节课时，${args.submissionCount} 条学习提交`,
    `稳定性分：${stabilityScore} / 100`,
    `速度分：${speedScore} / 100`,
    `综合控制分：${controlScore} / 100`,
    `系统建议：${verdict}`,
  ];

  const nextActions =
    stabilityScore >= 78
      ? ['保留当前步态节奏', '细调前足抬升高度', '开始准备答辩中的模拟结论截图']
      : stabilityScore >= 62
        ? ['提高支撑相重叠时间', '降低前摆速度', '优先校正中腿与后腿同步']
        : ['回到工程核心重新检查舵机映射', '降低载荷或简化任务模块', '先完成一轮硬件检查清单'];

  return {
    logs,
    verdict,
    metrics: [
      { label: '稳定性', value: stabilityScore },
      { label: '速度', value: speedScore },
      { label: '综合控制', value: controlScore },
    ],
    nextActions,
  };
};

const buildLightingSimulationOutput = (args: {
  projectTitle: string;
  lightingScene: '普通教室' | '共享讨论区' | '展示教室';
  lightingTime: '清晨' | '正午' | '傍晚';
  lightingStrategy: '自然光优先' | '均衡照明' | '展陈聚焦';
  occupancyMode: '安静自习' | '小组讨论' | '成果展示';
  daylightBias: number;
  comfortBias: number;
  lessonCount: number;
  submissionCount: number;
}): SimulationResult => {
  const daylightBase = args.lightingTime === '正午' ? 82 : args.lightingTime === '清晨' ? 68 : 54;
  const strategyBonus = args.lightingStrategy === '自然光优先' ? 8 : args.lightingStrategy === '均衡照明' ? 6 : 4;
  const occupancyBonus = args.occupancyMode === '成果展示' ? 8 : args.occupancyMode === '小组讨论' ? 6 : 4;
  const daylightScore = clamp(Math.round(daylightBase + strategyBonus + (args.daylightBias - 60) * 0.45), 38, 96);
  const comfortScore = clamp(Math.round(args.comfortBias + occupancyBonus + args.lessonCount * 1.5), 42, 97);
  const sceneFitScore = clamp(Math.round((daylightScore * 0.38) + (comfortScore * 0.42) + args.submissionCount * 2.5), 40, 98);
  const verdict =
    sceneFitScore >= 84
      ? '当前教室光影脚本可以进入展示级打磨'
      : sceneFitScore >= 68
        ? '建议继续微调光区层次与课堂活动节奏'
        : '建议先回到工程核心补齐场景逻辑与照明分区';

  return {
    logs: [
      `载入项目：${args.projectTitle}`,
      `场景：${args.lightingScene} / 时间：${args.lightingTime} / 策略：${args.lightingStrategy}`,
      `课堂模式：${args.occupancyMode}`,
      `采光均衡：${daylightScore} / 100`,
      `舒适度：${comfortScore} / 100`,
      `场景契合：${sceneFitScore} / 100`,
      `系统建议：${verdict}`,
    ],
    verdict,
    metrics: [
      { label: '采光均衡', value: daylightScore },
      { label: '舒适度', value: comfortScore },
      { label: '场景契合', value: sceneFitScore },
    ],
    nextActions:
      sceneFitScore >= 84
        ? ['保留当前光区结构', '补拍关键视角效果图', '整理展示叙述与课堂动线']
        : sceneFitScore >= 68
          ? ['微调窗边与中区亮度差', '按活动模式重新分层灯光', '检查展示角是否过亮或过暗']
          : ['先补齐教室功能分区', '重新定义不同时段照明目标', '把学生活动节奏写进场景脚本'],
  };
};

const buildPlanningSimulationOutput = (args: {
  projectTitle: string;
  scenario: '课堂实施' | '成果展示' | '活动体验';
  approach: '无代码实施' | '脚本辅助' | '混合实现';
  focus: '流程顺畅' | '互动参与' | '材料可行';
  feasibilityBias: number;
  engagementBias: number;
  lessonCount: number;
  submissionCount: number;
}): SimulationResult => {
  const approachBonus = args.approach === '无代码实施' ? 10 : args.approach === '混合实现' ? 7 : 5;
  const focusBonus = args.focus === '互动参与' ? 8 : args.focus === '材料可行' ? 6 : 7;
  const feasibilityScore = clamp(Math.round(args.feasibilityBias + approachBonus + args.lessonCount * 1.6), 38, 96);
  const engagementScore = clamp(Math.round(args.engagementBias + focusBonus + args.submissionCount * 2.4), 36, 95);
  const completionScore = clamp(Math.round((feasibilityScore * 0.48) + (engagementScore * 0.34) + args.lessonCount * 1.4), 40, 97);
  const verdict =
    completionScore >= 84
      ? '当前实施方案已经接近可直接落地'
      : completionScore >= 68
        ? '建议继续补齐步骤衔接与材料准备'
        : '建议先把任务步骤和支持条件梳理清楚再进入模拟';

  return {
    logs: [
      `载入项目：${args.projectTitle}`,
      `场景：${args.scenario} / 推进方式：${args.approach} / 重点：${args.focus}`,
      `可执行度：${feasibilityScore} / 100`,
      `互动性：${engagementScore} / 100`,
      `完成度：${completionScore} / 100`,
      `系统建议：${verdict}`,
    ],
    verdict,
    metrics: [
      { label: '可执行度', value: feasibilityScore },
      { label: '互动性', value: engagementScore },
      { label: '完成度', value: completionScore },
    ],
    nextActions:
      completionScore >= 84
        ? ['开始准备真实实施材料', '安排一次小范围试做', '整理成果展示与复盘问题']
        : completionScore >= 68
          ? ['补充关键步骤说明', '压缩不必要的材料与工具', '提前设计学生互动节点']
          : ['把目标拆成更小步骤', '先确定核心材料与工具', '把模拟重点放回流程顺畅与完成条件'],
  };
};

const buildSystemSimulationOutput = (args: {
  projectTitle: string;
  systemScene: '教室联动' | '环境监测' | '移动任务';
  runtimeMode: '传感触发' | '定时执行' | '混合联动';
  testFocus: '稳定执行' | '实时反馈' | '能耗控制';
  reliabilityBias: number;
  responseBias: number;
  lessonCount: number;
  submissionCount: number;
}): SimulationResult => {
  const sceneBonus = args.systemScene === '环境监测' ? 9 : args.systemScene === '移动任务' ? 6 : 7;
  const runtimeBonus = args.runtimeMode === '混合联动' ? 7 : args.runtimeMode === '传感触发' ? 9 : 6;
  const focusBonus = args.testFocus === '稳定执行' ? 9 : args.testFocus === '实时反馈' ? 8 : 6;
  const reliabilityScore = clamp(Math.round(args.reliabilityBias + sceneBonus + runtimeBonus + args.lessonCount * 1.7), 40, 96);
  const responseScore = clamp(Math.round(args.responseBias + focusBonus + args.submissionCount * 2.2), 38, 95);
  const linkageScore = clamp(Math.round(reliabilityScore * 0.52 + responseScore * 0.34 + args.lessonCount * 1.4), 42, 97);
  const verdict =
    linkageScore >= 84
      ? '当前联动方案已经接近真实调试状态'
      : linkageScore >= 68
        ? '建议继续压缩延迟并补齐异常处理'
        : '建议先回到工程核心重新梳理传感、执行与反馈链路';

  return {
    logs: [
      `载入项目：${args.projectTitle}`,
      `场景：${args.systemScene} / 联动方式：${args.runtimeMode} / 重点：${args.testFocus}`,
      `联动稳定：${reliabilityScore} / 100`,
      `响应效率：${responseScore} / 100`,
      `整体联调：${linkageScore} / 100`,
      `系统建议：${verdict}`,
    ],
    verdict,
    metrics: [
      { label: '联动稳定', value: reliabilityScore },
      { label: '响应效率', value: responseScore },
      { label: '整体联调', value: linkageScore },
    ],
    nextActions:
      linkageScore >= 84
        ? ['保留当前触发顺序', '准备一次真实设备联调', '整理关键状态截图与结果说明']
        : linkageScore >= 68
          ? ['补齐传感触发阈值', '检查执行顺序是否冲突', '先做一次单模块稳定性测试']
          : ['把联动链路拆成更小步骤', '先只验证一个核心触发场景', '补上异常回退和提示机制'],
  };
};

const buildInteractionSimulationOutput = (args: {
  projectTitle: string;
  interactionScene: '课堂引导' | '作品展示' | '情绪互动';
  interactionStyle: '对话反馈' | '动作可视化' | '多媒介联动';
  audienceMode: '个人体验' | '双人协作' | '多人参与';
  clarityBias: number;
  immersionBias: number;
  lessonCount: number;
  submissionCount: number;
}): SimulationResult => {
  const sceneBonus = args.interactionScene === '课堂引导' ? 8 : args.interactionScene === '情绪互动' ? 7 : 6;
  const styleBonus = args.interactionStyle === '多媒介联动' ? 9 : args.interactionStyle === '对话反馈' ? 8 : 6;
  const audienceBonus = args.audienceMode === '多人参与' ? 8 : args.audienceMode === '双人协作' ? 7 : 5;
  const clarityScore = clamp(Math.round(args.clarityBias + sceneBonus + args.lessonCount * 1.4), 40, 97);
  const immersionScore = clamp(Math.round(args.immersionBias + styleBonus + audienceBonus + args.submissionCount * 2), 38, 96);
  const experienceScore = clamp(Math.round(clarityScore * 0.44 + immersionScore * 0.42 + args.lessonCount * 1.2), 42, 98);
  const verdict =
    experienceScore >= 84
      ? '当前交互体验已经可以进入真实展示测试'
      : experienceScore >= 68
        ? '建议继续优化反馈节奏和用户理解路径'
        : '建议先回到工程核心补齐交互脚本与反馈规则';

  return {
    logs: [
      `载入项目：${args.projectTitle}`,
      `场景：${args.interactionScene} / 方式：${args.interactionStyle} / 参与：${args.audienceMode}`,
      `理解清晰：${clarityScore} / 100`,
      `沉浸参与：${immersionScore} / 100`,
      `体验完整：${experienceScore} / 100`,
      `系统建议：${verdict}`,
    ],
    verdict,
    metrics: [
      { label: '理解清晰', value: clarityScore },
      { label: '沉浸参与', value: immersionScore },
      { label: '体验完整', value: experienceScore },
    ],
    nextActions:
      experienceScore >= 84
        ? ['保留当前交互节奏', '准备真实用户试用记录', '把关键反馈整理成展示脚本']
        : experienceScore >= 68
          ? ['减少首次进入的信息量', '加强关键节点的反馈提示', '先测试 1 到 2 个核心互动动作']
          : ['把交互流程拆成更短路径', '先明确用户第一步要做什么', '把视觉反馈和文字反馈重新对齐'],
  };
};

const getSimulationIdleLogs = (mode: SimulationWorkspace['mode']) => {
  if (mode === 'robotics') {
    return ['等待启动模拟。你可以先选择地形、步态和载荷，再运行一次验证。'];
  }
  if (mode === 'lighting') {
    return ['等待启动模拟。你可以先选择教室场景、时间和照明策略，再运行一次光影推演。'];
  }
  if (mode === 'system') {
    return ['等待启动模拟。你可以先设置联动场景、执行方式和测试重点，再运行一次系统联调。'];
  }
  if (mode === 'interaction') {
    return ['等待启动模拟。你可以先设置体验场景、反馈方式和参与模式，再运行一次交互推演。'];
  }
  return ['等待启动模拟。你可以先选择实施场景、推进方式和重点，再运行一次情境验证。'];
};

const DEFAULT_BOARD_LAYOUT: BoardLayoutState = {
  goal: { x: 0, y: 0 },
  reference: { x: 0, y: 0 },
  evidence: { x: 0, y: 0 },
};

const renderQuickActions = (
  actions: Array<{ label: string; prompt: string }>,
  onTrigger: (prompt: string) => void,
  tone: string,
) => (
  <div className="flex flex-wrap gap-2">
    {actions.map((action) => (
      <button
        key={action.label}
        type="button"
        onClick={() => onTrigger(action.prompt)}
        className={`rounded-full border px-3 py-1.5 text-xs font-black transition-all ${tone}`}
      >
        {action.label}
      </button>
    ))}
  </div>
);

export const IDEView: React.FC<{
  projectId?: string;
  userId: string;
  ideStore: IDEProgressStore;
  setIdeStore: React.Dispatch<React.SetStateAction<IDEProgressStore>>;
  progressStore: LearningProgressStore;
  submissionsStore: SubmissionsStore;
  onProjectChange?: (projectId: string) => void;
}> = ({ projectId, userId, ideStore, setIdeStore, progressStore, submissionsStore, onProjectChange }) => {
  const projectIdSafe = projectId ?? '2';
  const isCustomProject = projectIdSafe.startsWith('custom-');
  const projectMeta = PROJECTS.find((project) => project.id === projectIdSafe);
  const customProjectNameStorageKey = `futureide_${userId}_${projectIdSafe}_custom_project_name_v1`;
  const customProjectRegistryKey = `futureide_${userId}_custom_project_registry_v1`;
  const [customProjectName, setCustomProjectName] = useState(
    () => readJson<string>(customProjectNameStorageKey, '我的新项目'),
  );
  const [showProjectSwitcher, setShowProjectSwitcher] = useState(false);
  const customProjectTitle = isCustomProject
    ? (customProjectName.trim() || '我的新项目')
    : (projectMeta?.title ?? '我的新项目');
  const blueprint = useMemo(
    () => getBlueprint(projectIdSafe, customProjectTitle, projectMeta?.image ?? IMAGES.brainstorm),
    [customProjectTitle, projectIdSafe, projectMeta?.image],
  );
  const defaultProjectData = useMemo(() => createDefaultProjectTelemetry(blueprint), [blueprint]);
  const initialProjectData = ideStore.projects[projectIdSafe] ?? defaultProjectData;

  const [currentStage, setCurrentStage] = useState<ProjectStage>(initialProjectData.currentStage);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isRunning, setIsRunning] = useState(Boolean(initialProjectData.isRunning));
  const [rotation, setRotation] = useState(0);
  const onboardingStorageKey = `futureide_${userId}_ide_onboarding_seen_count_v1`;
  const onboardingTrackedKeyRef = useRef<string | null>(null);

  const [brainstormTab, setBrainstormTab] = useState<'looks' | 'features'>('features');
  const [brainstormInput, setBrainstormInput] = useState('');
  const [brainstormChats, setBrainstormChats] = useState<BrainstormMessage[]>(
    Array.isArray(initialProjectData.brainstormChats) && initialProjectData.brainstormChats.length > 0
      ? (isLegacyBrainstormIntro(initialProjectData.brainstormChats) ? defaultProjectData.brainstormChats : initialProjectData.brainstormChats)
      : defaultProjectData.brainstormChats,
  );
  const brainstormChatEndRef = useRef<HTMLDivElement>(null);
  const boardLayoutStorageKey = `futureide_${userId}_${projectIdSafe}_ide_board_layout_v1`;
  const [boardLayout, setBoardLayout] = useState<BoardLayoutState>(
    () => readJson<BoardLayoutState>(boardLayoutStorageKey, DEFAULT_BOARD_LAYOUT),
  );

  const [designGenerated, setDesignGenerated] = useState(Boolean(initialProjectData.designGenerated));
  const [isGeneratingDesign, setIsGeneratingDesign] = useState(false);
  const [modelingMessages, setModelingMessages] = useState<SimpleMessage[]>(
    Array.isArray(initialProjectData.modelingMessages) && initialProjectData.modelingMessages.length > 0
      ? (isLegacyModelingIntro(initialProjectData.modelingMessages) ? defaultProjectData.modelingMessages : initialProjectData.modelingMessages)
      : defaultProjectData.modelingMessages,
  );
  const modelingChatEndRef = useRef<HTMLDivElement>(null);

  const [engineeringTab, setEngineeringTab] = useState<'code' | 'hardware'>('code');
  const [chatMessages, setChatMessages] = useState<SimpleMessage[]>(
    Array.isArray(initialProjectData.engineeringMessages) && initialProjectData.engineeringMessages.length > 0
      ? initialProjectData.engineeringMessages
      : defaultProjectData.engineeringMessages,
  );
  const engineeringChatEndRef = useRef<HTMLDivElement>(null);
  const simulationChatEndRef = useRef<HTMLDivElement>(null);
  const [inputMsg, setInputMsg] = useState('');
  const [isAskingAI, setIsAskingAI] = useState(false);

  const [terrainMode, setTerrainMode] = useState<'平整教室地面' | '缓坡草地' | '碎石障碍路面'>('平整教室地面');
  const [gaitMode, setGaitMode] = useState<'三角步态' | '波浪步态' | '谨慎低速步态'>('三角步态');
  const [payloadMode, setPayloadMode] = useState<'轻载' | '标准' | '重载'>('标准');
  const [stabilityBias, setStabilityBias] = useState(72);
  const [speedBias, setSpeedBias] = useState(58);
  const [lightingScene, setLightingScene] = useState<'普通教室' | '共享讨论区' | '展示教室'>('普通教室');
  const [lightingTime, setLightingTime] = useState<'清晨' | '正午' | '傍晚'>('正午');
  const [lightingStrategy, setLightingStrategy] = useState<'自然光优先' | '均衡照明' | '展陈聚焦'>('均衡照明');
  const [occupancyMode, setOccupancyMode] = useState<'安静自习' | '小组讨论' | '成果展示'>('小组讨论');
  const [daylightBias, setDaylightBias] = useState(68);
  const [comfortBias, setComfortBias] = useState(76);
  const [systemScene, setSystemScene] = useState<'教室联动' | '环境监测' | '移动任务'>('教室联动');
  const [runtimeMode, setRuntimeMode] = useState<'传感触发' | '定时执行' | '混合联动'>('传感触发');
  const [testFocus, setTestFocus] = useState<'稳定执行' | '实时反馈' | '能耗控制'>('稳定执行');
  const [reliabilityBias, setReliabilityBias] = useState(74);
  const [responseBias, setResponseBias] = useState(66);
  const [interactionScene, setInteractionScene] = useState<'课堂引导' | '作品展示' | '情绪互动'>('课堂引导');
  const [interactionStyle, setInteractionStyle] = useState<'对话反馈' | '动作可视化' | '多媒介联动'>('对话反馈');
  const [audienceMode, setAudienceMode] = useState<'个人体验' | '双人协作' | '多人参与'>('个人体验');
  const [clarityBias, setClarityBias] = useState(76);
  const [immersionBias, setImmersionBias] = useState(68);
  const [genericScenario, setGenericScenario] = useState<'课堂实施' | '成果展示' | '活动体验'>('课堂实施');
  const [genericApproach, setGenericApproach] = useState<'无代码实施' | '脚本辅助' | '混合实现'>('无代码实施');
  const [genericFocus, setGenericFocus] = useState<'流程顺畅' | '互动参与' | '材料可行'>('流程顺畅');
  const [genericFeasibilityBias, setGenericFeasibilityBias] = useState(72);
  const [genericEngagementBias, setGenericEngagementBias] = useState(64);
  const [simulationLogs, setSimulationLogs] = useState<string[]>(['等待启动模拟。']);

  const { syncStatus } = useIDESync(userId, projectIdSafe, ideStore, setIdeStore);

  useEffect(() => {
    aiConvService.getOrCreateSession('IDE_BRAINSTORM', userId, projectIdSafe, { stage: 'brainstorm' });
    aiConvService.getOrCreateSession('IDE_MODELING', userId, projectIdSafe, { stage: 'modeling' });
    aiConvService.getOrCreateSession('IDE_ENGINEERING', userId, projectIdSafe, { stage: 'engineering' });
  }, [projectIdSafe, userId]);

  useEffect(() => {
    const seenCount = readJson<number>(onboardingStorageKey, 0);
    if (seenCount >= 3) {
      setShowOnboarding(false);
      onboardingTrackedKeyRef.current = onboardingStorageKey;
      return;
    }
    setShowOnboarding(true);
    if (onboardingTrackedKeyRef.current !== onboardingStorageKey) {
      writeJson(onboardingStorageKey, seenCount + 1);
      onboardingTrackedKeyRef.current = onboardingStorageKey;
    }
  }, [onboardingStorageKey]);

  useEffect(() => {
    setBoardLayout(readJson<BoardLayoutState>(boardLayoutStorageKey, DEFAULT_BOARD_LAYOUT));
  }, [boardLayoutStorageKey]);

  useEffect(() => {
    if (!isCustomProject) return;
    setCustomProjectName(readJson<string>(customProjectNameStorageKey, '我的新项目'));
  }, [customProjectNameStorageKey, isCustomProject, projectIdSafe]);

  useEffect(() => {
    if (!isCustomProject) return;
    writeJson(customProjectNameStorageKey, customProjectName.trim() || '我的新项目');
  }, [customProjectName, customProjectNameStorageKey, isCustomProject]);

  useEffect(() => {
    if (!isCustomProject) return;
    const nextName = customProjectName.trim() || '我的新项目';
    const registry = readJson<CustomProjectRegistryItem[]>(customProjectRegistryKey, []);
    const nextRegistry = [
      { id: projectIdSafe, name: nextName, updatedAt: Date.now() },
      ...registry.filter((item) => item.id !== projectIdSafe),
    ].slice(0, 20);
    writeJson(customProjectRegistryKey, nextRegistry);
  }, [customProjectName, customProjectRegistryKey, isCustomProject, projectIdSafe]);

  useEffect(() => {
    writeJson(boardLayoutStorageKey, boardLayout);
  }, [boardLayout, boardLayoutStorageKey]);

  const projectData = ideStore.projects[projectIdSafe] ?? defaultProjectData;
  const isApplyingRemoteRef = useRef(false);
  const lastRemoteSnapshotRef = useRef('');

  const submissionEntries = useMemo(
    () =>
      Object.entries(submissionsStore.projects[projectIdSafe] ?? {})
        .map(([key, value]) => ({ key, text: String(value ?? '').trim() }))
        .filter((item) => item.text.length > 0)
        .sort((a, b) => a.key.localeCompare(b.key)),
    [projectIdSafe, submissionsStore.projects],
  );

  const weekProgress = progressStore.projects[projectIdSafe]?.weeks ?? {};
  const lessonCount = useMemo(
    () =>
      (['1', '2', '3', '4'] as const).reduce(
        (sum, week) => sum + (weekProgress[week]?.lessonsCompleted?.length ?? 0),
        0,
      ),
    [weekProgress],
  );
  const completedWeeks = useMemo(
    () =>
      (['1', '2', '3', '4'] as const)
        .filter((week) => (weekProgress[week]?.lessonsCompleted?.length ?? 0) >= 4)
        .map((week) => Number(week)),
    [weekProgress],
  );
  const evidenceCards = useMemo(() => {
    if (submissionEntries.length === 0) return [];

    const latestEntry = submissionEntries[submissionEntries.length - 1];
    const latestMeta = parseSubmissionKey(latestEntry.key);
    const recentLabels = submissionEntries
      .slice(-3)
      .map((item) => {
        const meta = parseSubmissionKey(item.key);
        const prefix = meta.week && meta.lesson ? `W${meta.week}-0${meta.lesson}` : '本课';
        const fieldLabel = meta.fieldId ? formatSubmissionFieldLabel(meta.fieldId) : '学习记录';
        return `${prefix} ${fieldLabel}`;
      });
    const latestPrefix = latestMeta.week && latestMeta.lesson ? `W${latestMeta.week}-0${latestMeta.lesson}` : '最近一次';

    return [
      {
        key: 'progress',
        text: `已完成 ${lessonCount} 节前置课程，累计提交 ${submissionEntries.length} 条学习记录。`,
      },
      {
        key: 'latest-focus',
        text: `${latestPrefix} 重点思考：${summarizeSubmissionSnippet(latestEntry.text, 40)}`,
      },
      {
        key: 'readiness',
        text: `已形成 ${recentLabels.join('、')} 的学习沉淀，适合继续推进 ${STAGES.find((stage) => stage.id === currentStage)?.subLabel ?? '当前阶段'}。`,
      },
    ];
  }, [currentStage, lessonCount, submissionEntries]);

  const stageReadyMap = useMemo(
    () =>
      buildStageReadyMap({
        lessonCount,
        submissionCount: submissionEntries.length,
        designGenerated,
        brainstormCount: brainstormChats.filter((message) => message.role === 'user').length,
        modelingCount: modelingMessages.filter((message) => message.role === 'user').length,
        engineeringCount: chatMessages.filter((message) => message.role === 'user').length,
        isRunning,
      }),
    [brainstormChats, chatMessages, designGenerated, isRunning, lessonCount, modelingMessages, submissionEntries.length],
  );

  const courseContextText = useMemo(() => {
    const evidenceText = evidenceCards.length > 0
      ? evidenceCards.map((item) => `- ${item.text}`).join('\n')
      : '- 还没有课程文字提交';
    return [
      `当前项目：${blueprint.title}`,
      `课程摘要：${blueprint.summary}`,
      `课程与 IDE 的关系：${blueprint.learningBridge}`,
      `已完成课时：${lessonCount} 节`,
      `已完成周次：${completedWeeks.length > 0 ? completedWeeks.map((item) => `W${item}`).join('、') : '暂无'}`,
      `学习提交数：${submissionEntries.length}`,
      '课程中的最新学习线索：',
      evidenceText,
      `当前 IDE 阶段：${STAGES.find((stage) => stage.id === currentStage)?.subLabel ?? '未知'}`,
      '回答要求：不要停留在展示层，请把课程线索转成能继续操作的结构、工具、步骤、验证项。',
    ].join('\n');
  }, [blueprint.learningBridge, blueprint.summary, blueprint.title, completedWeeks, currentStage, evidenceCards, lessonCount, submissionEntries.length]);

  const stagePrompts = useMemo<Record<ProjectStage, string>>(
    () => ({
      brainstorm: `你是课程深化型开题助手。\n${courseContextText}\n任务：帮助学生把课程中的观察和提交，进一步整理成 IDE 里可继续执行的立项、需求、边界和优先级。回复简洁、具体、结构化，使用中文。`,
      modeling: `你是课程驱动的工业设计助手。\n${courseContextText}\n任务：把课程中的灵感和结构认知，继续转成造型方向、模块拆分、三视图重点、材质与配色建议。回复要具体可执行，使用中文。`,
      engineering: `你是课程深化型工程助手。\n${courseContextText}\n任务：先判断这门课程属于哪一种实战方式，再输出对应的落地方案。如果是机器人、硬件或设备联动课程，就推进控制逻辑、模块映射、调试步骤和检查清单；如果是空间设计课程，就推进光影脚本、场景分区、展示机制和模拟参数；如果是交互体验课程，就推进对话流程、反馈逻辑、界面节点和体验脚本；如果课程不以代码为主，就明确无代码实施步骤、材料、分工和验证项。不要把所有课程都写成六足机器人。使用中文，条目直接可执行。`,
      simulation: `你是课程深化型仿真助手。\n${courseContextText}\n任务：根据当前课程类型和模拟设置输出结果。如果是机器人课程，就分析步态、载荷、稳定性和下一步调参；如果是空间课程，就分析光影、分区、活动体验和展示效果；如果是交互课程，就分析用户理解、反馈节奏和沉浸体验；如果是不以代码为主的课程，就分析实施流程、材料可行性和互动完成度。结论必须对应当前课程，不能套用六足机器人的表述。使用中文。`,
    }),
    [courseContextText],
  );

  useEffect(() => {
    const remoteSnapshot = serializeTelemetryState(projectData);
    if (remoteSnapshot === lastRemoteSnapshotRef.current) return;
    lastRemoteSnapshotRef.current = remoteSnapshot;

    const localSnapshot = serializeTelemetryState({
      currentStage,
      designGenerated,
      isRunning,
      brainstormChats: brainstormChats.map(({ role, text }) => ({ role, text })),
      modelingMessages,
      engineeringMessages: chatMessages,
    });

    if (remoteSnapshot === localSnapshot) return;

    isApplyingRemoteRef.current = true;
    setCurrentStage(projectData.currentStage);
    setDesignGenerated(Boolean(projectData.designGenerated));
    setIsRunning(Boolean(projectData.isRunning));
    setBrainstormChats(
      Array.isArray(projectData.brainstormChats) && projectData.brainstormChats.length > 0
        ? (
            isLegacyBrainstormIntro(projectData.brainstormChats)
              ? defaultProjectData.brainstormChats
              : projectData.brainstormChats
          )
        : defaultProjectData.brainstormChats,
    );
    setModelingMessages(
      Array.isArray(projectData.modelingMessages) && projectData.modelingMessages.length > 0
        ? (isLegacyModelingIntro(projectData.modelingMessages) ? defaultProjectData.modelingMessages : projectData.modelingMessages)
        : defaultProjectData.modelingMessages,
    );
    setChatMessages(
      Array.isArray(projectData.engineeringMessages) && projectData.engineeringMessages.length > 0
        ? projectData.engineeringMessages
        : defaultProjectData.engineeringMessages,
    );
  }, [brainstormChats, chatMessages, currentStage, defaultProjectData.brainstormChats, defaultProjectData.engineeringMessages, designGenerated, isRunning, modelingMessages, projectData]);

  useEffect(() => {
    if (currentStage === 'modeling' && modelingMessages.length === 0) {
      setModelingMessages(defaultProjectData.modelingMessages);
    }
  }, [currentStage, defaultProjectData.modelingMessages, modelingMessages.length]);

  useEffect(() => {
    const activeRef =
      currentStage === 'brainstorm'
        ? brainstormChatEndRef
        : currentStage === 'modeling'
          ? modelingChatEndRef
          : currentStage === 'engineering'
            ? engineeringChatEndRef
            : simulationChatEndRef;

    activeRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
  }, [brainstormChats, chatMessages, currentStage, modelingMessages, simulationLogs]);

  useEffect(() => {
    if (isApplyingRemoteRef.current) {
      isApplyingRemoteRef.current = false;
      return;
    }

    const nextData = {
      currentStage,
      designGenerated,
      isRunning,
      brainstormChats: brainstormChats.map(({ role, text }) => ({ role, text })),
      modelingMessages: modelingMessages.map(({ role, text }) => ({ role, text })),
      engineeringMessages: chatMessages.map(({ role, text }) => ({ role, text })),
    };

    setIdeStore((prev) => {
      const existing = prev.projects[projectIdSafe] ?? defaultProjectData;
      if (serializeTelemetryState(existing) === serializeTelemetryState(nextData)) {
        return prev;
      }
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [projectIdSafe]: {
            ...existing,
            ...nextData,
            updatedAt: Date.now(),
          },
        },
      };
    });
  }, [brainstormChats, chatMessages, currentStage, defaultProjectData, designGenerated, isRunning, modelingMessages, projectIdSafe, setIdeStore]);

  const engineeringWorkspace = useMemo<EngineeringWorkspace>(() => {
    const completedSummary = completedWeeks.length > 0 ? completedWeeks.map((week) => `W${week}`).join(', ') : '尚未完成完整周次';
    const isSystemProject = [
      PROJECT_IDS.SMART_GREENHOUSE,
      PROJECT_IDS.PIY_DRONE,
      PROJECT_IDS.EMOTION_TREE,
    ].includes(projectIdSafe as typeof PROJECT_IDS[keyof typeof PROJECT_IDS]);
    const isInteractionProject = [
      PROJECT_IDS.AI_ASSISTANT,
      PROJECT_IDS.STICKMAN_VISUALIZATION,
    ].includes(projectIdSafe as typeof PROJECT_IDS[keyof typeof PROJECT_IDS]);

    if (projectIdSafe === PROJECT_IDS.HEXAPOD_ROBOT) {
      return {
        mode: 'robotics',
        badge: '机械控制实战',
        inputPlaceholder: '描述你要继续实现的动作逻辑、硬件问题或调试步骤...',
        simulateActionLabel: '去模拟验证',
        primaryTab: { label: '控制脚本', icon: 'code', fileName: 'motion_logic.py' },
        secondaryTab: { label: '硬件配置', icon: 'cable', fileName: 'hardware_config.json' },
        topCards: [
          { title: '本阶段目标', value: '把结构认知转成舵机映射与动作控制逻辑' },
          { title: '真实动手前', value: '先核对接线、零位、动作顺序、重心与限位' },
          { title: '下一个出口', value: '带着当前逻辑去做模拟跑通和异常排查' },
        ],
        primaryContent: `import time
from hexapod import Leg, Controller, BalanceMonitor

# 项目：${blueprint.title}
# 课程进度输入：${lessonCount} 节课时 / ${submissionEntries.length} 条提交 / 周次 ${completedSummary}

controller = Controller(i2c_addr=0x40)
legs = [Leg(index=i) for i in range(6)]
monitor = BalanceMonitor()

SERVO_MAP = {
    "front_left":  [0, 1, 2],
    "front_right": [3, 4, 5],
    "middle_left": [6, 7, 8],
    "middle_right":[9, 10, 11],
    "back_left":   [12, 13, 14],
    "back_right":  [15, 16, 17],
}

GAIT_PROFILE = {
    "name": "${gaitMode}",
    "lift_mm": 28,
    "stride_mm": 46,
    "stance_overlap": ${Math.round(stabilityBias / 10)},
    "speed_bias": ${Math.round(speedBias / 10)},
}

def apply_tripod_cycle():
    controller.move_group("A", lift=GAIT_PROFILE["lift_mm"], forward=GAIT_PROFILE["stride_mm"])
    time.sleep(0.18)
    controller.plant_group("A")
    controller.move_group("B", lift=GAIT_PROFILE["lift_mm"], forward=GAIT_PROFILE["stride_mm"])
    time.sleep(0.18)
    controller.plant_group("B")

def rebalance_if_needed():
    pitch, roll = monitor.read_pose()
    if abs(pitch) > 4 or abs(roll) > 4:
        controller.reduce_stride(6)
        controller.raise_support_legs(3)
        print("姿态超限，进入稳定修正")

def main():
    print("启动 ${blueprint.title} 深度实现模式")
    while True:
        apply_tripod_cycle()
        rebalance_if_needed()

if __name__ == "__main__":
    main()
`,
        secondaryContent: JSON.stringify(
          {
            project: blueprint.title,
            controlBoard: 'PCA9685 PWM Driver',
            gaitMode,
            terrainMode,
            payloadMode,
            sensors: ['IMU', 'ObstacleSensor', 'BatteryMonitor'],
            lessonsImported: lessonCount,
            submissionsImported: submissionEntries.length,
            servoGroups: {
              front_left: { pins: [0, 1, 2], role: '抬升 / 前摆 / 支撑' },
              front_right: { pins: [3, 4, 5], role: '抬升 / 前摆 / 支撑' },
              middle_left: { pins: [6, 7, 8], role: '重心稳定 / 推进 / 回位' },
              middle_right: { pins: [9, 10, 11], role: '重心稳定 / 推进 / 回位' },
              back_left: { pins: [12, 13, 14], role: '驱动 / 缓冲 / 支撑' },
              back_right: { pins: [15, 16, 17], role: '驱动 / 缓冲 / 支撑' },
            },
            assemblyChecklist: ['校准舵机零位', '确认左右腿编号一致', '核对线束与电源极性', '进入模拟前先完成单腿动作测试'],
          },
          null,
          2,
        ),
      };
    }

    if (isSystemProject) {
      const primaryContent =
        projectIdSafe === PROJECT_IDS.SMART_GREENHOUSE
          ? `type SensorPacket = {
  temperature: number;
  humidity: number;
  soilMoisture: number;
  co2: number;
};

const greenhouseRuntime = {
  project: "${blueprint.title}",
  scene: "${systemScene}",
  runtimeMode: "${runtimeMode}",
  focus: "${testFocus}",
};

function decideActions(packet: SensorPacket) {
  return {
    irrigation: packet.soilMoisture < 38,
    fan: packet.temperature > 30 || packet.co2 > 1200,
    shade: packet.temperature > 32 && packet.humidity < 50,
  };
}

export const greenhousePreviewRuntime = greenhouseRuntime;
export const greenhousePreviewActions = decideActions({ temperature: 29, humidity: 58, soilMoisture: 34, co2: 980 });
`
          : projectIdSafe === PROJECT_IDS.PIY_DRONE
            ? `type MissionPoint = { x: number; y: number; z: number; action: string };

const droneMission: MissionPoint[] = [
  { x: 0, y: 0, z: 1.2, action: "起飞稳定" },
  { x: 2, y: 1, z: 1.5, action: "巡检目标区" },
  { x: 4, y: 1, z: 1.3, action: "悬停拍摄" },
];

const runtimeState = {
  project: "${blueprint.title}",
  scene: "${systemScene}",
  runtimeMode: "${runtimeMode}",
  focus: "${testFocus}",
};

function nextAction(point: MissionPoint) {
  return "当前航点：" + point.action;
}

export const dronePreviewRuntime = runtimeState;
export const droneFirstAction = nextAction(droneMission[0]);
`
            : `type EmotionSignal = "平静" | "兴奋" | "低落";

const interactionState = {
  project: "${blueprint.title}",
  scene: "${systemScene}",
  runtimeMode: "${runtimeMode}",
  focus: "${testFocus}",
};

function mapEmotionToFeedback(signal: EmotionSignal) {
  if (signal === "兴奋") return { light: "金黄脉冲", sound: "上扬音阶", motion: "枝条展开" };
  if (signal === "低落") return { light: "柔蓝呼吸", sound: "舒缓音阶", motion: "枝条回收" };
  return { light: "青绿常亮", sound: "环境底噪", motion: "轻微摆动" };
}

export const interactionPreviewState = interactionState;
export const calmFeedbackPreset = mapEmotionToFeedback("平静");
`;

      const secondaryContent =
        projectIdSafe === PROJECT_IDS.SMART_GREENHOUSE
          ? JSON.stringify(
              {
                project: blueprint.title,
                mode: '温室联动',
                runtimeMode,
                focus: testFocus,
                sensors: ['温湿度', '土壤湿度', 'CO2', '光照'],
                actuators: ['灌溉泵', '排风扇', '遮阳帘', '补光灯'],
                checkpoints: ['触发阈值是否清楚', '联动顺序是否冲突', '异常时是否能手动接管'],
              },
              null,
              2,
            )
          : projectIdSafe === PROJECT_IDS.PIY_DRONE
            ? JSON.stringify(
                {
                  project: blueprint.title,
                  mode: '飞行任务联动',
                  runtimeMode,
                  focus: testFocus,
                  modules: ['路线规划', '姿态稳定', '拍摄触发', '返航保护'],
                  environment: ['起飞区', '巡检区', '障碍区'],
                  checkpoints: ['航点是否连贯', '悬停是否稳定', '返航逻辑是否安全'],
                },
                null,
                2,
              )
            : JSON.stringify(
                {
                  project: blueprint.title,
                  mode: '情感反馈联动',
                  runtimeMode,
                  focus: testFocus,
                  inputs: ['按钮', '声音', '触摸', '表情判断'],
                  outputs: ['灯光', '音效', '动作', '提示语'],
                  checkpoints: ['输入判断是否准确', '反馈节奏是否自然', '展示时是否稳定'],
                },
                null,
                2,
              );

      return {
        mode: 'system',
        badge: '联动控制脚本',
        inputPlaceholder: '描述你要继续实现的传感联动、模块逻辑、执行顺序或调试问题...',
        simulateActionLabel: '去联动模拟',
        primaryTab: { label: '运行脚本', icon: 'code', fileName: 'runtime_flow.ts' },
        secondaryTab: { label: '模块配置', icon: 'tune', fileName: 'device_map.json' },
        topCards: [
          { title: '实战方式', value: '这类课程会继续进入设备联动、传感触发或执行逻辑，不再只停留在展示页。' },
          { title: '当前重点', value: '把输入、判断、执行和反馈顺序整理清楚。' },
          { title: '下一个出口', value: '带着联动脚本去做系统模拟和异常排查。' },
        ],
        primaryContent,
        secondaryContent,
      };
    }

    if (isInteractionProject) {
      return {
        mode: 'interaction',
        badge: '交互体验脚本',
        inputPlaceholder: '描述你要继续打磨的对话流程、交互反馈、页面节点或展示节奏...',
        simulateActionLabel: '去体验模拟',
        primaryTab: { label: '交互脚本', icon: 'code', fileName: 'interaction_flow.ts' },
        secondaryTab: { label: '体验配置', icon: 'interactive_space', fileName: 'experience_setup.json' },
        topCards: [
          { title: '实战方式', value: '这类课程更适合继续推进交互脚本、反馈逻辑和真实体验路径。' },
          { title: '当前重点', value: '先让用户知道要做什么，再让反馈节奏更自然。' },
          { title: '下一个出口', value: '带着交互流程去做体验模拟和使用测试。' },
        ],
        primaryContent: `type ExperienceNode = {
  id: string;
  cue: string;
  feedback: string;
  next?: string;
};

const flow: ExperienceNode[] = [
  { id: "start", cue: "用户进入项目", feedback: "先看到核心目标和第一步动作", next: "guide" },
  { id: "guide", cue: "系统给出引导", feedback: "用户理解现在要做什么", next: "response" },
  { id: "response", cue: "用户产生操作", feedback: "界面、图像或文字即时回应" },
];

const runtime = {
  project: "${blueprint.title}",
  scene: "${interactionScene}",
  style: "${interactionStyle}",
  audienceMode: "${audienceMode}",
};

export const interactionFlow = flow;
export const interactionRuntime = runtime;
`,
        secondaryContent: JSON.stringify(
          {
            project: blueprint.title,
            scene: interactionScene,
            style: interactionStyle,
            audienceMode,
            checkpoints: ['第一步是否足够清楚', '反馈是否及时', '每个节点是否有明确下一步'],
            modules: ['入口引导', '核心交互', '结果反馈', '展示收尾'],
          },
          null,
          2,
        ),
      };
    }

    if (projectIdSafe === PROJECT_IDS.CAMPUS_DESIGNER) {
      return {
        mode: 'spatial',
        badge: '空间光影脚本',
        inputPlaceholder: '描述你要继续模拟的光影逻辑、空间分区或活动节奏...',
        simulateActionLabel: '去光影模拟',
        primaryTab: { label: '光影脚本', icon: 'code', fileName: 'classroom_light_scene.ts' },
        secondaryTab: { label: '场景配置', icon: 'apartment', fileName: 'lighting_scene_config.json' },
        topCards: [
          { title: '实战方式', value: '这个项目不是机械控制代码，而是用脚本辅助模拟教室光影与活动节奏。' },
          { title: '当前重点', value: '把窗口朝向、照明分层、学习活动和展示时刻写成场景逻辑。' },
          { title: '下一个出口', value: '带着场景脚本去做教室光影与空间体验模拟。' },
        ],
        primaryContent: `type ClassroomZone = "讲台" | "阅读角" | "展示墙" | "小组桌";

type LightingPreset = {
  zone: ClassroomZone;
  lux: number;
  warmth: "冷白" | "中性" | "暖白";
  note: string;
};

const classroomScene = {
  project: "${blueprint.title}",
  importedLessons: ${lessonCount},
  importedSubmissions: ${submissionEntries.length},
  timeMode: "${lightingTime}",
  strategy: "${lightingStrategy}",
};

const presets: LightingPreset[] = [
  { zone: "讲台", lux: 560, warmth: "中性", note: "保证教师演示与投影同步清晰" },
  { zone: "阅读角", lux: 420, warmth: "暖白", note: "压低眩光，提升停留舒适度" },
  { zone: "展示墙", lux: 460, warmth: "中性", note: "让学生作品层次更清楚" },
  { zone: "小组桌", lux: 520, warmth: "冷白", note: "支持讨论、绘图与模型观察" },
];

function applyTimeMode(timeMode: string) {
  if (timeMode === "清晨") return "优先拉开窗边与后排亮度差";
  if (timeMode === "傍晚") return "补足人工照明，避免展示角过暗";
  return "控制整体照度均衡，减少黑板反光";
}

export const classroomLightingScene = classroomScene;
export const classroomTimeAdvice = applyTimeMode(classroomScene.timeMode);
export const classroomLightingPresets = presets;
`,
        secondaryContent: JSON.stringify(
          {
            space: '未来教室',
            scene: lightingScene,
            time: lightingTime,
            strategy: lightingStrategy,
            activityMode: occupancyMode,
            daylightBias,
            comfortBias,
            lightingGroups: {
              windows: { orientation: '南向', role: '自然光主来源' },
              ceiling: { role: '整体基础照明', dimmable: true },
              displayWall: { role: '作品展示补光', dimmable: true },
              discussionArea: { role: '小组讨论重点照明', dimmable: true },
            },
          },
          null,
          2,
        ),
      };
    }

    return {
      mode: 'planning',
      badge: '实施工作台',
      inputPlaceholder: '描述你要落地的步骤、材料、人员分工或工具方案...',
      simulateActionLabel: '去情境模拟',
      primaryTab: { label: '实施清单', icon: 'fact_check', fileName: 'implementation_playbook.md' },
      secondaryTab: { label: '工具配置', icon: 'tune', fileName: 'tool_setup.json' },
      topCards: [
        { title: '实战方式', value: '这个项目不一定需要代码，更适合先用流程、材料和工具配置完成落地。' },
        { title: '当前重点', value: '把目标拆成步骤、分工、材料和检查点。' },
        { title: '下一个出口', value: '带着实施方案去做情境模拟和体验验证。' },
      ],
      primaryContent: `# ${blueprint.title} 实施清单

1. 明确本次要完成的真实产出
2. 把任务拆成 3 - 5 个连续步骤
3. 为每一步准备工具、材料和协作角色
4. 先做一次小范围试做，再补齐问题记录
5. 带着结果进入下一轮情境模拟

- 当前已接入课时：${lessonCount}
- 当前已接入提交：${submissionEntries.length}
- 当前周次：${completedSummary}
`,
      secondaryContent: JSON.stringify(
        {
          project: blueprint.title,
          implementationMode: genericApproach,
          scenario: genericScenario,
          focus: genericFocus,
          tools: ['AI助教', '流程图', '材料清单', '展示模板'],
          checkpoints: ['步骤是否连贯', '材料是否齐备', '互动是否可执行', '成果是否能展示'],
        },
        null,
        2,
      ),
    };
  }, [
    audienceMode,
    blueprint.title,
    clarityBias,
    completedWeeks,
    comfortBias,
    gaitMode,
    genericApproach,
    genericEngagementBias,
    genericFeasibilityBias,
    genericFocus,
    genericScenario,
    immersionBias,
    interactionScene,
    interactionStyle,
    lessonCount,
    lightingScene,
    lightingStrategy,
    lightingTime,
    occupancyMode,
    payloadMode,
    projectIdSafe,
    reliabilityBias,
    responseBias,
    speedBias,
    stabilityBias,
    submissionEntries.length,
    systemScene,
    terrainMode,
    testFocus,
    daylightBias,
    runtimeMode,
  ]);

  const simulationWorkspace = useMemo<SimulationWorkspace>(() => {
    if (projectIdSafe === PROJECT_IDS.HEXAPOD_ROBOT) {
      return {
        mode: 'robotics',
        panelTitle: '模拟分析台',
        goalTitle: '机械仿真',
        goalText: '这里继续验证六足机器人的步态、载荷和稳定性是否真的能跑通。',
        runLabel: '开始模拟',
        resetLabel: '重置',
        sceneCaption: '当前验证的是机械步态与姿态补偿。',
      };
    }

    if ([PROJECT_IDS.SMART_GREENHOUSE, PROJECT_IDS.PIY_DRONE, PROJECT_IDS.EMOTION_TREE].includes(projectIdSafe as typeof PROJECT_IDS[keyof typeof PROJECT_IDS])) {
      return {
        mode: 'system',
        panelTitle: '联动模拟台',
        goalTitle: '系统联动模拟',
        goalText: '这里验证传感输入、执行顺序、反馈延迟和联动稳定性是否真的跑得通。',
        runLabel: '开始联动模拟',
        resetLabel: '重置联动',
        sceneCaption: '当前验证的是模块联动、状态切换和异常处理。',
      };
    }

    if ([PROJECT_IDS.AI_ASSISTANT, PROJECT_IDS.STICKMAN_VISUALIZATION].includes(projectIdSafe as typeof PROJECT_IDS[keyof typeof PROJECT_IDS])) {
      return {
        mode: 'interaction',
        panelTitle: '体验模拟台',
        goalTitle: '交互体验模拟',
        goalText: '这里继续推演用户进入项目后的理解路径、反馈节奏和沉浸体验。',
        runLabel: '开始体验模拟',
        resetLabel: '重置体验',
        sceneCaption: '当前验证的是交互节奏、反馈清晰度和体验完成度。',
      };
    }

    if (projectIdSafe === PROJECT_IDS.CAMPUS_DESIGNER) {
      return {
        mode: 'lighting',
        panelTitle: '光影模拟台',
        goalTitle: '空间光影模拟',
        goalText: '这里模拟教室在不同时段、活动和照明策略下的采光层次与空间舒适度。',
        runLabel: '开始光影模拟',
        resetLabel: '重置场景',
        sceneCaption: '当前验证的是教室光线分布、活动体验与展示效果。',
      };
    }

    return {
      mode: 'planning',
      panelTitle: '情境模拟台',
      goalTitle: '实施情境模拟',
      goalText: '有些课程不以代码为主，这里更适合模拟实施流程、互动体验和完成风险。',
      runLabel: '开始情境模拟',
      resetLabel: '重置场景',
      sceneCaption: '当前验证的是实施路径、参与感和可执行度。',
    };
  }, [projectIdSafe]);

  const simulationOutput = useMemo<SimulationResult>(() => {
    if (simulationWorkspace.mode === 'robotics') {
      return buildRobotSimulationOutput({
        projectTitle: blueprint.title,
        terrainMode,
        gaitMode,
        payloadMode,
        stabilityBias,
        speedBias,
        lessonCount,
        submissionCount: submissionEntries.length,
      });
    }

    if (simulationWorkspace.mode === 'lighting') {
      return buildLightingSimulationOutput({
        projectTitle: blueprint.title,
        lightingScene,
        lightingTime,
        lightingStrategy,
        occupancyMode,
        daylightBias,
        comfortBias,
        lessonCount,
        submissionCount: submissionEntries.length,
      });
    }

    if (simulationWorkspace.mode === 'system') {
      return buildSystemSimulationOutput({
        projectTitle: blueprint.title,
        systemScene,
        runtimeMode,
        testFocus,
        reliabilityBias,
        responseBias,
        lessonCount,
        submissionCount: submissionEntries.length,
      });
    }

    if (simulationWorkspace.mode === 'interaction') {
      return buildInteractionSimulationOutput({
        projectTitle: blueprint.title,
        interactionScene,
        interactionStyle,
        audienceMode,
        clarityBias,
        immersionBias,
        lessonCount,
        submissionCount: submissionEntries.length,
      });
    }

    return buildPlanningSimulationOutput({
      projectTitle: blueprint.title,
      scenario: genericScenario,
      approach: genericApproach,
      focus: genericFocus,
      feasibilityBias: genericFeasibilityBias,
      engagementBias: genericEngagementBias,
      lessonCount,
      submissionCount: submissionEntries.length,
    });
  }, [
    audienceMode,
    blueprint.title,
    clarityBias,
    comfortBias,
    daylightBias,
    gaitMode,
    genericApproach,
    genericEngagementBias,
    genericFeasibilityBias,
    genericFocus,
    genericScenario,
    immersionBias,
    interactionScene,
    interactionStyle,
    lessonCount,
    lightingScene,
    lightingStrategy,
    lightingTime,
    occupancyMode,
    payloadMode,
    reliabilityBias,
    responseBias,
    simulationWorkspace.mode,
    speedBias,
    stabilityBias,
    submissionEntries.length,
    systemScene,
    terrainMode,
    testFocus,
    runtimeMode,
  ]);

  useEffect(() => {
    setSimulationLogs(getSimulationIdleLogs(simulationWorkspace.mode));
  }, [simulationWorkspace.mode, projectIdSafe]);

  const customProjectOptions = useMemo(() => {
    const registry = readJson<CustomProjectRegistryItem[]>(customProjectRegistryKey, []);
    const merged = new Map<string, CustomProjectRegistryItem>();

    registry.forEach((item) => {
      merged.set(item.id, item);
    });

    Object.keys(ideStore.projects)
      .filter((key) => key.startsWith('custom-'))
      .forEach((key) => {
        const name = readJson<string>(`futureide_${userId}_${key}_custom_project_name_v1`, key === projectIdSafe ? customProjectTitle : '我的新项目');
        const updatedAt = ideStore.projects[key]?.updatedAt ?? 0;
        const existing = merged.get(key);
        merged.set(key, {
          id: key,
          name: name.trim() || '我的新项目',
          updatedAt: Math.max(updatedAt, existing?.updatedAt ?? 0),
        });
      });

    if (isCustomProject) {
      merged.set(projectIdSafe, {
        id: projectIdSafe,
        name: customProjectTitle,
        updatedAt: Date.now(),
      });
    }

    return Array.from(merged.values()).sort((a, b) => b.updatedAt - a.updatedAt);
  }, [customProjectRegistryKey, customProjectTitle, ideStore.projects, isCustomProject, projectIdSafe, userId]);

  const renderProjectSwitcher = (label: string) => (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => setShowProjectSwitcher((value) => !value)}
        className="flex h-[50px] w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-primary/30 hover:text-slate-900"
      >
        <span>{label}</span>
        <span className="material-symbols-outlined text-lg text-slate-400">
          {showProjectSwitcher ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {showProjectSwitcher ? (
        <div className="mt-2 max-h-[260px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
          {customProjectOptions.length > 0 ? (
            <div>
              <div className="px-2 pb-2 pt-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">我的项目</div>
              <div className="space-y-1">
                {customProjectOptions.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      setShowProjectSwitcher(false);
                      onProjectChange?.(project.id);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors ${
                      project.id === projectIdSafe
                        ? 'bg-primary/10 text-primary'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{project.name}</span>
                    {project.id === projectIdSafe ? (
                      <span className="material-symbols-outlined text-base">check</span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className={customProjectOptions.length > 0 ? 'mt-3' : ''}>
            <div className="px-2 pb-2 pt-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">课程项目</div>
            <div className="space-y-1">
              {PROJECTS.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    setShowProjectSwitcher(false);
                    onProjectChange?.(project.id);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors ${
                    project.id === projectIdSafe
                      ? 'bg-primary/10 text-primary'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate">{project.title}</span>
                  {project.id === projectIdSafe ? (
                    <span className="material-symbols-outlined text-base">check</span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );

  const sendStageMessage = async (stage: ProjectStage, rawText: string) => {
    const content = rawText.trim();
    if (!content || isAskingAI) return;

    const sessionKey = stage === 'brainstorm' ? 'IDE_BRAINSTORM' : stage === 'modeling' ? 'IDE_MODELING' : 'IDE_ENGINEERING';
    const currentMessages =
      stage === 'brainstorm'
        ? brainstormChats.map(({ role, text }) => ({ role, text }))
        : stage === 'modeling'
          ? modelingMessages
          : chatMessages;

    if (stage === 'brainstorm') {
      setBrainstormChats((prev) => [...prev, { role: 'user', text: content }]);
      setBrainstormInput('');
    } else if (stage === 'modeling') {
      setModelingMessages((prev) => [...prev, { role: 'user', text: content }]);
      setInputMsg('');
      setIsGeneratingDesign(true);
    } else {
      setChatMessages((prev) => [...prev, { role: 'user', text: content }]);
      setInputMsg('');
    }

    aiConvService.appendMessage(sessionKey, userId, projectIdSafe, { role: 'user', text: content });
    setIsAskingAI(true);

    try {
      const conversation = currentMessages.map((message) => ({
        role: message.role === 'ai' ? 'assistant' : 'user',
        content: message.text,
      }));
      conversation.push({ role: 'user', content });
      const reply = await sendToAI({
        messages: conversation,
        systemPrompt: stagePrompts[stage],
      });

      if (stage === 'brainstorm') {
        setBrainstormChats((prev) => [...prev, { role: 'ai', text: reply }]);
      } else if (stage === 'modeling') {
        setModelingMessages((prev) => [...prev, { role: 'ai', text: reply }]);
        setDesignGenerated(true);
      } else {
        setChatMessages((prev) => [...prev, { role: 'ai', text: reply }]);
      }
      aiConvService.appendMessage(sessionKey, userId, projectIdSafe, { role: 'ai', text: reply });
    } catch (error: any) {
      const errorText = `抱歉，AI 暂时无法回复：${error?.message || '网络错误'}`;
      if (stage === 'brainstorm') {
        setBrainstormChats((prev) => [...prev, { role: 'ai', text: errorText }]);
      } else if (stage === 'modeling') {
        setModelingMessages((prev) => [...prev, { role: 'ai', text: errorText }]);
      } else {
        setChatMessages((prev) => [...prev, { role: 'ai', text: errorText }]);
      }
    } finally {
      setIsAskingAI(false);
      setIsGeneratingDesign(false);
    }
  };

  const nextStage = () => {
    const currentIndex = STAGES.findIndex((stage) => stage.id === currentStage);
    if (currentIndex < STAGES.length - 1) {
      setCurrentStage(STAGES[currentIndex + 1].id);
    }
  };

  const handleRun = () => {
    if (isRunning) return;
    setIsRunning(true);
    if (simulationWorkspace.mode === 'robotics') {
      setSimulationLogs([
        '开始加载当前课程输入...',
        `读取地形：${terrainMode}`,
        `读取步态：${gaitMode}`,
        `读取载荷：${payloadMode}`,
        '正在执行虚拟步态循环...',
      ]);
    } else if (simulationWorkspace.mode === 'lighting') {
      setSimulationLogs([
        '开始载入教室空间场景...',
        `读取场景：${lightingScene}`,
        `读取时间：${lightingTime}`,
        `读取策略：${lightingStrategy}`,
        '正在模拟光区变化与课堂活动...',
      ]);
    } else if (simulationWorkspace.mode === 'system') {
      setSimulationLogs([
        '开始载入联动场景...',
        `读取场景：${systemScene}`,
        `读取联动方式：${runtimeMode}`,
        `读取测试重点：${testFocus}`,
        '正在推演输入、执行与反馈链路...',
      ]);
    } else if (simulationWorkspace.mode === 'interaction') {
      setSimulationLogs([
        '开始载入体验场景...',
        `读取场景：${interactionScene}`,
        `读取反馈方式：${interactionStyle}`,
        `读取参与模式：${audienceMode}`,
        '正在推演用户体验路径与反馈节奏...',
      ]);
    } else {
      setSimulationLogs([
        '开始载入实施情境...',
        `读取场景：${genericScenario}`,
        `读取推进方式：${genericApproach}`,
        `读取模拟重点：${genericFocus}`,
        '正在推演实施流程与体验反馈...',
      ]);
    }

    window.setTimeout(() => {
      if (simulationWorkspace.mode === 'robotics') {
        setRotation((value) => value + 90);
      }
      setSimulationLogs(simulationOutput.logs);
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `模拟完成。${simulationOutput.metrics.map((metric) => `${metric.label} ${metric.value} 分`).join('，')}。结论：${simulationOutput.verdict}。`,
        },
      ]);
      setIsRunning(false);
    }, 1100);
  };

  const syncTheme = getSyncStatusLabel(String(syncStatus));

  const renderBrainstorm = () => (
    isCustomProject ? (
      <div className="h-full">
        <div className="h-full rounded-3xl border border-slate-200 bg-white shadow-sm flex flex-col overflow-hidden">
          <div className="border-b border-slate-100 px-6 py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">新项目</div>
                <h3 className="mt-2 text-xl font-black text-slate-900">{customProjectTitle}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{blueprint.ideMission}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-right">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">阶段准备度</div>
                <div className="text-2xl font-black text-slate-900">{stageReadyMap.brainstorm}%</div>
              </div>
            </div>
            <div className="mt-4">
              {renderQuickActions(
                blueprint.quickActions.brainstorm,
                (prompt) => void sendStageMessage('brainstorm', prompt),
                'border-yellow-200 bg-yellow-50 text-yellow-700 hover:bg-yellow-100',
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.10),transparent_26%),linear-gradient(180deg,#fffdf8_0%,#ffffff_42%)] px-6 py-6">
            <div className="mx-auto flex h-full max-w-4xl flex-col justify-between">
              <div className="space-y-4">
                <AnimatePresence>
                  {brainstormChats.map((msg, index) => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={`${msg.role}-${index}`}
                      className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm border border-white ${msg.role === 'ai' ? 'bg-white text-primary' : 'bg-primary text-white'}`}>
                        <span className="material-symbols-outlined text-sm">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
                      </div>
                      <div className={`max-w-[78%] p-4 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${msg.role === 'ai' ? 'bg-white text-slate-700 border border-slate-200 rounded-tl-none' : 'bg-primary text-white rounded-tr-none'}`}>
                        {msg.text}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div ref={brainstormChatEndRef} />
              </div>

              <div className="mt-6">
                <div className="rounded-[28px] border border-slate-200 bg-white p-2 shadow-xl shadow-slate-200/40">
                  <div className="flex items-end gap-3">
                    <input
                      value={brainstormInput}
                      onChange={(event) => setBrainstormInput(event.target.value)}
                      onKeyDown={(event) => event.key === 'Enter' && void sendStageMessage('brainstorm', brainstormInput)}
                      type="text"
                      placeholder="比如：我想做一个帮助同学更轻松学习的东西……"
                      className="flex-1 bg-transparent border-none text-sm text-slate-700 placeholder:text-slate-400 focus:ring-0 px-4 py-3 outline-none"
                    />
                    <button
                      onClick={() => void sendStageMessage('brainstorm', brainstormInput)}
                      className="rounded-2xl bg-primary px-4 py-3 text-sm font-black text-white transition-colors hover:bg-primary-dark"
                    >
                      发送
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ) : (
    <div className="flex h-full flex-col gap-6 xl:flex-row">
      <div className="flex w-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm xl:w-[clamp(320px,30vw,390px)] xl:min-w-[320px]">
        <div className="p-4 border-b border-slate-100 bg-yellow-50/30">
          <div className="mb-2 flex items-center gap-2 text-yellow-600">
            <span className="material-symbols-outlined filled-icon">lightbulb</span>
            <h3 className="font-black text-base">课程立项线索</h3>
          </div>
          <div className="mt-1">
            {renderQuickActions(
              blueprint.quickActions.brainstorm,
              (prompt) => void sendStageMessage('brainstorm', prompt),
              'border-yellow-200 bg-yellow-50 text-yellow-700 hover:bg-yellow-100',
            )}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
              <div className="text-[11px] font-bold text-slate-400">课时</div>
              <div className="mt-1 text-[22px] leading-none font-black text-cyan-500">{lessonCount}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
              <div className="text-[11px] font-bold text-slate-400">提交</div>
              <div className="mt-1 text-[22px] leading-none font-black text-emerald-500">{submissionEntries.length}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
              <div className="text-[11px] font-bold text-slate-400">准备度</div>
              <div className="mt-1 text-[22px] leading-none font-black text-amber-500">{stageReadyMap.brainstorm}%</div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/60">
          {brainstormChats.map((msg, idx) => (
            <div key={`${msg.role}-${idx}`} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-primary/10 text-primary' : 'bg-slate-200 text-slate-500'}`}>
                <span className="material-symbols-outlined text-sm">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
              </div>
              <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-gray-700 rounded-tl-none border border-slate-200'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={brainstormChatEndRef} />
        </div>

        <div className="p-4 border-t border-slate-100 bg-white">
          <div className="relative">
            <input
              value={brainstormInput}
              onChange={(event) => setBrainstormInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && void sendStageMessage('brainstorm', brainstormInput)}
              placeholder="把课程里的一个想法继续推成可执行项目..."
              className="w-full bg-slate-50 border-none rounded-xl py-3 pl-4 pr-12 text-sm focus:ring-2 focus:ring-yellow-100"
            />
            <button
              onClick={() => void sendStageMessage('brainstorm', brainstormInput)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors shadow-sm flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-lg">send</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl border border-slate-200 overflow-hidden relative flex flex-col shadow-sm">
        <div className="p-5 border-b border-slate-100 flex justify-between items-start gap-4">
          <div>
            <h3 className="font-bold text-gray-800 text-lg">课程深化画板</h3>
            <p className="text-xs text-slate-500 mt-1">把关键目标、课程证据和灵感方向整理到同一张画板上。</p>
          </div>
          <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-right">
            <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">阶段准备度</div>
            <div className="text-2xl font-black text-slate-900">{stageReadyMap.brainstorm}%</div>
          </div>
        </div>
        <div className="flex-1 relative bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] overflow-hidden">
          <motion.div
            drag
            dragMomentum={false}
            dragTransition={{ power: 0 }}
            onDragEnd={(_, info) =>
              setBoardLayout((prev) => ({
                ...prev,
                goal: {
                  x: prev.goal.x + info.offset.x,
                  y: prev.goal.y + info.offset.y,
                },
              }))
            }
            style={{ x: boardLayout.goal.x, y: boardLayout.goal.y }}
            className="absolute left-3 right-3 top-3 z-10 cursor-move rounded-xl border border-[#FFF59D] bg-[#FFF9C4] p-5 shadow-lg group sm:left-[9%] sm:right-auto sm:top-[9%] sm:w-80 sm:p-6"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-3 bg-yellow-200/50 rounded-sm" />
            <p className="font-bold text-gray-800 text-lg leading-snug">{blueprint.physicalTarget}</p>
            <p className="text-xs mt-2 text-slate-600 leading-6">先把目标、对象和验证边界说清楚。</p>
          </motion.div>

          <motion.div
            drag
            dragMomentum={false}
            dragTransition={{ power: 0 }}
            onDragEnd={(_, info) =>
              setBoardLayout((prev) => ({
                ...prev,
                reference: {
                  x: prev.reference.x + info.offset.x,
                  y: prev.reference.y + info.offset.y,
                },
              }))
            }
            style={{ x: boardLayout.reference.x, y: boardLayout.reference.y }}
            className="absolute left-3 right-3 top-[150px] z-20 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg sm:left-auto sm:right-[8%] sm:top-[14%] sm:w-[340px]"
          >
            <div className="flex p-1 bg-slate-50 border border-slate-200 rounded-xl shadow-sm">
              <button
                onClick={() => setBrainstormTab('looks')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  brainstormTab === 'looks' ? 'bg-yellow-100 text-yellow-700 shadow-sm ring-1 ring-yellow-200' : 'text-gray-400 hover:text-gray-600 hover:bg-white'
                }`}
              >
                灵感形态
              </button>
              <button
                onClick={() => setBrainstormTab('features')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  brainstormTab === 'features' ? 'bg-yellow-100 text-yellow-700 shadow-sm ring-1 ring-yellow-200' : 'text-gray-400 hover:text-gray-600 hover:bg-white'
                }`}
              >
                深化功能
              </button>
            </div>
            <div className="mt-4 max-h-[320px] space-y-3 overflow-y-auto pr-1 sm:max-h-[430px]">
              {brainstormTab === 'looks' ? (
                <>
                  {blueprint.inspirations.map((item) => (
                    <button
                      type="button"
                      key={item.title}
                      onClick={() => void sendStageMessage('brainstorm', `请把“${item.title}”这种灵感转成适合《${blueprint.title}》的开题方向和设计语言。`)}
                      className="group relative w-full rounded-2xl overflow-hidden aspect-[16/10] text-left shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all border border-slate-200 bg-black"
                    >
                      <img src={item.img} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt={item.title} />
                      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-12">
                        <div className="text-white font-bold text-base mb-0.5">{item.title}</div>
                        <div className="text-xs text-white/70 font-medium">{item.desc}</div>
                      </div>
                    </button>
                  ))}
                </>
              ) : (
                <>
                  {blueprint.features.map((func) => (
                    <button
                      type="button"
                      key={func.title}
                      onClick={() => void sendStageMessage('brainstorm', `请围绕“${func.title}”帮我补齐目标、限制条件和后续验证方式。`)}
                      className="w-full bg-slate-50 p-4 rounded-2xl border border-slate-200 hover:border-yellow-400 hover:bg-yellow-50 transition-all cursor-pointer group flex items-start gap-4 text-left"
                    >
                      <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600 group-hover:bg-yellow-500 group-hover:text-white transition-colors shrink-0">
                        <span className="material-symbols-outlined text-xl">{func.icon}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 text-sm mb-1">{func.title}</h4>
                        <p className="text-xs text-gray-500 leading-relaxed">{func.desc}</p>
                      </div>
                    </button>
                  ))}
                </>
              )}
            </div>
          </motion.div>

          <motion.div
            drag
            dragMomentum={false}
            dragTransition={{ power: 0 }}
            onDragEnd={(_, info) =>
              setBoardLayout((prev) => ({
                ...prev,
                evidence: {
                  x: prev.evidence.x + info.offset.x,
                  y: prev.evidence.y + info.offset.y,
                },
              }))
            }
            style={{ x: boardLayout.evidence.x, y: boardLayout.evidence.y }}
            className="absolute bottom-4 left-3 right-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur sm:bottom-[28%] sm:left-[12%] sm:right-auto sm:w-72"
          >
            <div className="text-xs font-black text-slate-400">学习小结</div>
            <div className="mt-3 space-y-2">
              {evidenceCards.length > 0 ? evidenceCards.map((item) => (
                <div key={item.key} className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600 leading-6">
                  {item.text}
                </div>
              )) : (
                <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 px-3 py-3 text-xs text-slate-400">
                  还没有前置课程提交内容，先在课程页面完成一条学习记录，这里会自动生成学习小结。
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
    )
  );

  const renderModeling = () => (
    <div className="flex h-full flex-col gap-4 xl:flex-row">
      <div className="flex w-full flex-col overflow-hidden rounded-3xl border border-[#eadcf9] bg-white shadow-sm shadow-fuchsia-100/40 xl:w-[clamp(300px,28vw,336px)] xl:min-w-[300px]">
        <div className="p-4 border-b border-[#f1e6fb] bg-[linear-gradient(180deg,rgba(250,245,255,0.98),rgba(255,247,252,0.92))]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[linear-gradient(135deg,#f3e8ff,#fde7f3)] flex items-center justify-center text-fuchsia-600 shadow-sm">
              <span className="material-symbols-outlined text-lg">design_services</span>
            </div>
            <h3 className="font-bold text-gray-800">造型与结构助手</h3>
          </div>
          <div className="mt-3">
            {renderQuickActions(
              blueprint.quickActions.modeling,
              (prompt) => void sendStageMessage('modeling', prompt),
              'border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700 hover:bg-fuchsia-100',
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[linear-gradient(180deg,rgba(252,247,255,0.95),rgba(255,250,253,0.96))]">
          {modelingMessages.map((msg, idx) => (
            <div key={`${msg.role}-${idx}`} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-fuchsia-100 text-fuchsia-600' : 'bg-[#f3e8ff] text-violet-500'}`}>
                <span className="material-symbols-outlined text-sm">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
              </div>
              <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-[linear-gradient(135deg,#c026d3,#8b5cf6)] text-white rounded-tr-none shadow-fuchsia-200/60' : 'bg-white/95 text-gray-700 rounded-tl-none border border-[#ecdff8]'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isGeneratingDesign ? (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-fuchsia-100 text-fuchsia-600">
                <span className="material-symbols-outlined text-sm">smart_toy</span>
              </div>
              <div className="bg-white text-gray-500 p-3 rounded-2xl rounded-tl-none border border-[#ecdff8] text-xs flex items-center gap-2">
                正在根据课程输入生成造型结构建议...
              </div>
            </div>
          ) : null}
          <div ref={modelingChatEndRef} />
        </div>

        <div className="p-4 border-t border-[#f1e6fb] bg-white">
          <div className="relative">
            <input
              value={inputMsg}
              onChange={(event) => setInputMsg(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void sendStageMessage('modeling', inputMsg);
              }}
              placeholder="描述形态、结构、材质或模块..."
              className="w-full bg-[#fcf7ff] border border-[#eadcf9] rounded-xl py-3 pl-4 pr-12 text-sm focus:ring-2 focus:ring-fuchsia-100 focus:border-fuchsia-200"
            />
            <button
              onClick={() => void sendStageMessage('modeling', inputMsg)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[linear-gradient(135deg,#d946ef,#8b5cf6)] hover:opacity-95 text-white rounded-lg transition-all shadow-sm shadow-fuchsia-200/60 flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-lg">send</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl border border-[#eadcf9] overflow-hidden flex flex-col shadow-sm shadow-fuchsia-100/40 relative">
        <div className="p-5 border-b border-[#f1e6fb] flex justify-between items-center bg-[linear-gradient(180deg,rgba(253,247,255,0.98),rgba(255,255,255,0.96))]">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.24em] text-fuchsia-400">结构画板</div>
            <h3 className="text-lg font-black text-slate-900 mt-1">结构与视图深化</h3>
          </div>
          <button
            type="button"
            onClick={() => void sendStageMessage('modeling', blueprint.quickActions.modeling[0].prompt)}
            className="rounded-2xl border border-fuchsia-200 bg-fuchsia-50 px-4 py-2 text-sm font-black text-fuchsia-700 hover:bg-fuchsia-100"
          >
            继续生成草案
          </button>
        </div>

        {!designGenerated ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-gray-400 bg-[radial-gradient(circle_at_top,rgba(244,214,255,0.42),transparent_32%),linear-gradient(180deg,#fcf7ff_0%,#fffafc_100%)]">
            <div className="w-24 h-24 rounded-3xl bg-white border border-[#eadcf9] flex items-center justify-center shadow-sm shadow-fuchsia-100/50">
              <span className="material-symbols-outlined text-4xl opacity-50">architecture</span>
            </div>
            <p className="text-sm font-medium">等待把课程内容转成造型草案</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col p-4 gap-4 bg-[linear-gradient(180deg,#fcf7ff_0%,#fffafc_100%)]">
            <div className="flex-[3] bg-white rounded-2xl border border-[#eadcf9] relative overflow-hidden shadow-sm shadow-fuchsia-100/40">
              <div className="absolute top-4 left-4 bg-[#f6ebff] px-2 py-1 rounded text-[10px] font-bold text-fuchsia-500">透视图</div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(237,213,255,0.55)_0%,rgba(252,247,255,0.92)_56%,#ffffff_100%)]" />
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <img src={projectMeta?.image ?? IMAGES.hexapod} className="max-h-full w-auto object-contain" alt="主视图" />
              </div>
              <div className="absolute bottom-4 left-4 rounded-2xl bg-white/92 border border-[#eadcf9] px-4 py-3 text-xs text-slate-600 max-w-sm shadow-sm shadow-fuchsia-100/40">
                当前输出重点：先保留仿生方向，再把机身、电源舱、舵机层和足端支撑做出层级。
              </div>
            </div>

            <div className="flex-1 grid grid-cols-3 gap-4 h-48 min-h-[12rem]">
              {['顶视图', '正视图', '侧视图'].map((label, index) => (
                <div key={label} className="bg-white rounded-xl border border-[#eadcf9] relative overflow-hidden flex items-center justify-center shadow-sm shadow-fuchsia-100/30">
                  <div className="absolute top-2 left-2 text-[10px] font-bold text-fuchsia-400">{label}</div>
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,#fcf7ff_0%,#fffafd_100%)]" />
                  <img
                    src={projectMeta?.image ?? IMAGES.hexapod}
                    className={`w-24 opacity-80 grayscale contrast-125 ${index === 0 ? 'rotate-90' : index === 2 ? 'scale-x-[-1]' : ''}`}
                    alt={label}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderEngineering = () => (
    <div className="h-full flex flex-col lg:flex-row gap-0 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="w-full lg:w-[clamp(320px,32vw,410px)] flex flex-col border-r border-slate-200 bg-slate-50">
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-lg">smart_toy</span>
            </div>
            <h3 className="font-bold text-gray-800 text-sm">工程深化助手</h3>
          </div>
          <div className="mt-3">
            {renderQuickActions(
              blueprint.quickActions.engineering,
              (prompt) => void sendStageMessage('engineering', prompt),
              'border-cyan-200 bg-cyan-50 text-cyan-700 hover:bg-cyan-100',
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {chatMessages.map((msg, idx) => (
            <div key={`${msg.role}-${idx}`} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-primary/10 text-primary' : 'bg-slate-200 text-slate-500'}`}>
                <span className="material-symbols-outlined text-sm">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
              </div>
              <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-gray-700 rounded-tl-none border border-slate-200'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={engineeringChatEndRef} />
        </div>

        <div className="p-4 bg-white border-t border-slate-200">
          <div className="relative">
            <textarea
              value={inputMsg}
              onChange={(event) => setInputMsg(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void sendStageMessage('engineering', inputMsg);
                }
              }}
              placeholder={engineeringWorkspace.inputPlaceholder}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pr-12 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none h-24"
            />
            <button
              onClick={() => void sendStageMessage('engineering', inputMsg)}
              className="absolute bottom-3 right-3 p-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors shadow-sm flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-sm">send</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-[#1e1e1e] text-slate-300 relative">
        <div className="h-14 bg-[#2d2d2d] flex items-center px-4 gap-1 border-b border-[#3e3e3e]">
          <button
            onClick={() => setEngineeringTab('code')}
            className={`px-4 py-1.5 rounded-t-lg text-xs font-bold flex items-center gap-2 transition-colors ${engineeringTab === 'code' ? 'bg-[#1e1e1e] text-blue-400 border-t-2 border-blue-400' : 'text-slate-500 hover:bg-[#3e3e3e] hover:text-slate-300'}`}
          >
            <span className="material-symbols-outlined text-sm">{engineeringWorkspace.primaryTab.icon}</span>
            {engineeringWorkspace.primaryTab.fileName}
          </button>
          <button
            onClick={() => setEngineeringTab('hardware')}
            className={`px-4 py-1.5 rounded-t-lg text-xs font-bold flex items-center gap-2 transition-colors ${engineeringTab === 'hardware' ? 'bg-[#1e1e1e] text-green-400 border-t-2 border-green-400' : 'text-slate-500 hover:bg-[#3e3e3e] hover:text-slate-300'}`}
          >
            <span className="material-symbols-outlined text-sm">{engineeringWorkspace.secondaryTab.icon}</span>
            {engineeringWorkspace.secondaryTab.fileName}
          </button>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-[10px] text-slate-500">{engineeringWorkspace.badge}</span>
            <button
              type="button"
              onClick={() => setCurrentStage('simulation')}
              className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-xs font-bold transition-colors"
            >
              <span className="material-symbols-outlined text-sm">rocket_launch</span>
              {engineeringWorkspace.simulateActionLabel}
            </button>
          </div>
        </div>

        <div className="border-b border-[#3e3e3e] bg-[#252526] px-5 py-4 grid grid-cols-1 lg:grid-cols-3 gap-3">
          {engineeringWorkspace.topCards.map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-500">{item.title}</div>
              <div className="mt-2 text-sm font-semibold leading-6 text-slate-100">{item.value}</div>
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-auto p-0 relative font-mono text-sm leading-6">
          {engineeringTab === 'code' ? (
            <div className="absolute inset-0 p-6">
              <div className="flex">
                <div className="flex flex-col text-right pr-4 text-slate-600 select-none">
                  {Array.from({ length: engineeringWorkspace.primaryContent.split('\n').length }).map((_, index) => (
                    <span key={index}>{index + 1}</span>
                  ))}
                </div>
                <div className="whitespace-pre text-[#d4d4d4]">
                  {engineeringWorkspace.primaryContent.split('\n').map((line, index) => {
                    if (line.trim().startsWith('#')) return <div key={index} className="text-[#6a9955]">{line}</div>;
                    return (
                      <div key={index}>
                        {line.split(/(def|import|from|if|while|True|return)/g).map((part, partIndex) => {
                          if (['def', 'import', 'from', 'if', 'while', 'True', 'return'].includes(part)) {
                            return <span key={partIndex} className="text-[#c586c0]">{part}</span>;
                          }
                          return <span key={partIndex}>{part}</span>;
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 p-6 whitespace-pre text-[#9CDCFE]">{engineeringWorkspace.secondaryContent}</div>
          )}
        </div>
      </div>
    </div>
  );

  const renderSimulation = () => (
    <div className="h-full grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-4">
      <div className="flex flex-col bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex-1 relative bg-slate-100 flex items-center justify-center">
          <div className="absolute inset-0 bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9),linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9)] [background-position:0_0,10px_10px] [background-size:20px_20px]" />

          {simulationWorkspace.mode === 'robotics' ? (
            <div className="relative h-[min(420px,88vw)] w-[min(420px,88vw)] bg-white rounded-full shadow-2xl flex items-center justify-center border-8 border-white">
              <motion.img
                src={projectMeta?.image ?? IMAGES.hexapod}
                animate={{ rotate: rotation }}
                transition={{ type: 'spring', stiffness: 60 }}
                className="w-80 object-contain relative z-10"
                alt="机器人模拟"
              />
              {isRunning ? <div className="absolute inset-0 rounded-full border-[8px] border-primary border-t-transparent animate-spin" /> : null}
            </div>
          ) : (
            <div className="relative w-[min(760px,88%)] aspect-[16/10] overflow-hidden rounded-[32px] border-8 border-white bg-white shadow-2xl">
              <img src={projectMeta?.image ?? IMAGES.hexapod} className="h-full w-full object-cover" alt="场景模拟" />
              <div className={`absolute inset-0 ${simulationWorkspace.mode === 'lighting' ? 'bg-[linear-gradient(135deg,rgba(250,204,21,0.18),rgba(14,165,233,0.12))]' : 'bg-[linear-gradient(135deg,rgba(16,185,129,0.14),rgba(59,130,246,0.10))]'}`} />
              {isRunning ? <div className="absolute inset-0 animate-pulse bg-white/15" /> : null}
              <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-white/92 px-5 py-4 text-sm font-semibold leading-7 text-slate-700 shadow-lg">
                {simulationWorkspace.sceneCaption}
              </div>
            </div>
          )}

          <div className="absolute left-6 top-6 rounded-3xl border border-slate-200 bg-white/95 px-5 py-4 shadow-lg max-w-sm">
            <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">{simulationWorkspace.goalTitle}</div>
            <div className="mt-2 text-sm font-semibold leading-7 text-slate-700">
              {simulationWorkspace.goalText}
            </div>
          </div>

          <div className="absolute bottom-6 left-6 right-6 bg-black/80 backdrop-blur-md rounded-2xl p-6 font-mono text-sm text-green-400 h-44 overflow-y-auto shadow-2xl border border-white/10">
            {simulationLogs.map((line) => (
              <div key={line} className="mb-1">
                &gt; {line}
              </div>
            ))}
          </div>
        </div>

        <div className="h-28 bg-white border-t border-slate-200 flex items-center justify-center gap-4 px-6 z-10 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
          <button
            onClick={handleRun}
            disabled={isRunning}
            className={`h-14 px-9 rounded-full font-black text-lg flex items-center gap-3 shadow-lg transition-all ${isRunning ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-green-500 text-white hover:bg-green-600 hover:scale-105 hover:shadow-green-500/40 active:scale-95'}`}
          >
            <span className="material-symbols-outlined text-3xl">{isRunning ? 'hourglass_empty' : 'play_arrow'}</span>
            {isRunning ? '模拟中...' : simulationWorkspace.runLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              setRotation(0);
              setSimulationLogs(getSimulationIdleLogs(simulationWorkspace.mode));
            }}
            className="h-14 w-14 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-primary hover:border-primary/30 transition-colors"
            aria-label={simulationWorkspace.resetLabel}
            title={simulationWorkspace.resetLabel}
          >
            <span className="material-symbols-outlined text-2xl">restart_alt</span>
          </button>
        </div>
      </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-200 bg-white">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-lg">smart_toy</span>
              </div>
            <h3 className="font-bold text-slate-900">{simulationWorkspace.panelTitle}</h3>
          </div>
          <div className="mt-3">
            {renderQuickActions(
              blueprint.quickActions.simulation,
              (prompt) => void sendStageMessage('simulation', prompt),
              'border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100',
            )}
          </div>
        </div>

        <div className="p-4 border-b border-slate-100 grid grid-cols-1 gap-3">
          {simulationWorkspace.mode === 'robotics' ? (
            <>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">测试场景</div>
                <select value={terrainMode} onChange={(event) => setTerrainMode(event.target.value as typeof terrainMode)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>平整教室地面</option>
                  <option>缓坡草地</option>
                  <option>碎石障碍路面</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">步态模式</div>
                <select value={gaitMode} onChange={(event) => setGaitMode(event.target.value as typeof gaitMode)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>三角步态</option>
                  <option>波浪步态</option>
                  <option>谨慎低速步态</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">任务载荷</div>
                <select value={payloadMode} onChange={(event) => setPayloadMode(event.target.value as typeof payloadMode)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>轻载</option>
                  <option>标准</option>
                  <option>重载</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-500">
                  <span>稳定优先</span>
                  <span>{stabilityBias}</span>
                </div>
                <input type="range" min={40} max={95} value={stabilityBias} onChange={(event) => setStabilityBias(Number(event.target.value))} className="mt-3 w-full accent-primary" />
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-500">
                  <span>速度优先</span>
                  <span>{speedBias}</span>
                </div>
                <input type="range" min={35} max={90} value={speedBias} onChange={(event) => setSpeedBias(Number(event.target.value))} className="mt-3 w-full accent-primary" />
              </div>
            </>
          ) : simulationWorkspace.mode === 'lighting' ? (
            <>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">空间场景</div>
                <select value={lightingScene} onChange={(event) => setLightingScene(event.target.value as typeof lightingScene)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>普通教室</option>
                  <option>共享讨论区</option>
                  <option>展示教室</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">时间段</div>
                <select value={lightingTime} onChange={(event) => setLightingTime(event.target.value as typeof lightingTime)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>清晨</option>
                  <option>正午</option>
                  <option>傍晚</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">照明策略</div>
                <select value={lightingStrategy} onChange={(event) => setLightingStrategy(event.target.value as typeof lightingStrategy)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>自然光优先</option>
                  <option>均衡照明</option>
                  <option>展陈聚焦</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">活动模式</div>
                <select value={occupancyMode} onChange={(event) => setOccupancyMode(event.target.value as typeof occupancyMode)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>安静自习</option>
                  <option>小组讨论</option>
                  <option>成果展示</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-500">
                  <span>自然光权重</span>
                  <span>{daylightBias}</span>
                </div>
                <input type="range" min={40} max={90} value={daylightBias} onChange={(event) => setDaylightBias(Number(event.target.value))} className="mt-3 w-full accent-primary" />
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-500">
                  <span>舒适度优先</span>
                  <span>{comfortBias}</span>
                </div>
                <input type="range" min={45} max={95} value={comfortBias} onChange={(event) => setComfortBias(Number(event.target.value))} className="mt-3 w-full accent-primary" />
              </div>
            </>
          ) : simulationWorkspace.mode === 'system' ? (
            <>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">联动场景</div>
                <select value={systemScene} onChange={(event) => setSystemScene(event.target.value as typeof systemScene)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>教室联动</option>
                  <option>环境监测</option>
                  <option>移动任务</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">执行方式</div>
                <select value={runtimeMode} onChange={(event) => setRuntimeMode(event.target.value as typeof runtimeMode)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>传感触发</option>
                  <option>定时执行</option>
                  <option>混合联动</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">测试重点</div>
                <select value={testFocus} onChange={(event) => setTestFocus(event.target.value as typeof testFocus)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>稳定执行</option>
                  <option>实时反馈</option>
                  <option>能耗控制</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-500">
                  <span>联动稳定优先</span>
                  <span>{reliabilityBias}</span>
                </div>
                <input type="range" min={40} max={95} value={reliabilityBias} onChange={(event) => setReliabilityBias(Number(event.target.value))} className="mt-3 w-full accent-primary" />
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-500">
                  <span>响应效率优先</span>
                  <span>{responseBias}</span>
                </div>
                <input type="range" min={35} max={92} value={responseBias} onChange={(event) => setResponseBias(Number(event.target.value))} className="mt-3 w-full accent-primary" />
              </div>
            </>
          ) : simulationWorkspace.mode === 'interaction' ? (
            <>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">体验场景</div>
                <select value={interactionScene} onChange={(event) => setInteractionScene(event.target.value as typeof interactionScene)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>课堂引导</option>
                  <option>作品展示</option>
                  <option>情绪互动</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">反馈方式</div>
                <select value={interactionStyle} onChange={(event) => setInteractionStyle(event.target.value as typeof interactionStyle)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>对话反馈</option>
                  <option>动作可视化</option>
                  <option>多媒介联动</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">参与模式</div>
                <select value={audienceMode} onChange={(event) => setAudienceMode(event.target.value as typeof audienceMode)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>个人体验</option>
                  <option>双人协作</option>
                  <option>多人参与</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-500">
                  <span>理解清晰优先</span>
                  <span>{clarityBias}</span>
                </div>
                <input type="range" min={45} max={95} value={clarityBias} onChange={(event) => setClarityBias(Number(event.target.value))} className="mt-3 w-full accent-primary" />
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-500">
                  <span>沉浸参与优先</span>
                  <span>{immersionBias}</span>
                </div>
                <input type="range" min={35} max={92} value={immersionBias} onChange={(event) => setImmersionBias(Number(event.target.value))} className="mt-3 w-full accent-primary" />
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">实施场景</div>
                <select value={genericScenario} onChange={(event) => setGenericScenario(event.target.value as typeof genericScenario)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>课堂实施</option>
                  <option>成果展示</option>
                  <option>活动体验</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">推进方式</div>
                <select value={genericApproach} onChange={(event) => setGenericApproach(event.target.value as typeof genericApproach)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>无代码实施</option>
                  <option>脚本辅助</option>
                  <option>混合实现</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">模拟重点</div>
                <select value={genericFocus} onChange={(event) => setGenericFocus(event.target.value as typeof genericFocus)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                  <option>流程顺畅</option>
                  <option>互动参与</option>
                  <option>材料可行</option>
                </select>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-500">
                  <span>可执行度优先</span>
                  <span>{genericFeasibilityBias}</span>
                </div>
                <input type="range" min={40} max={95} value={genericFeasibilityBias} onChange={(event) => setGenericFeasibilityBias(Number(event.target.value))} className="mt-3 w-full accent-primary" />
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-500">
                  <span>参与感优先</span>
                  <span>{genericEngagementBias}</span>
                </div>
                <input type="range" min={35} max={90} value={genericEngagementBias} onChange={(event) => setGenericEngagementBias(Number(event.target.value))} className="mt-3 w-full accent-primary" />
              </div>
            </>
          )}
        </div>

        <div className="p-4 space-y-3 border-b border-slate-100">
          {simulationOutput.metrics.map((metric) => (
            <div key={metric.label}>
              <div className="flex items-center justify-between text-xs font-black text-slate-500 mb-1">
                <span>{metric.label}</span>
                <span>{metric.value}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full rounded-full bg-[linear-gradient(90deg,#14b8a6,#38bdf8)]" style={{ width: `${metric.value}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-b border-slate-100">
          <div className="rounded-2xl border border-[#d7f7f2] bg-[linear-gradient(135deg,rgba(236,253,250,0.95),rgba(239,246,255,0.95))] px-4 py-3">
            <div className="text-[10px] uppercase tracking-[0.24em] font-black text-[#0f766e]">模拟结论</div>
            <div className="mt-2 text-sm font-semibold leading-7 text-slate-700">{simulationOutput.verdict}</div>
          </div>
          <div className="mt-3 space-y-2">
            {simulationOutput.nextActions.map((item) => (
              <div key={item} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/60">
          {chatMessages.slice(-5).map((msg, idx) => (
            <div key={`${msg.role}-${idx}`} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-primary/10 text-primary' : 'bg-slate-200 text-slate-500'}`}>
                <span className="material-symbols-outlined text-sm">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
              </div>
              <div className={`max-w-[85%] p-3 rounded-2xl text-xs font-medium leading-6 ${msg.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-gray-700 rounded-tl-none border border-slate-200'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={simulationChatEndRef} />
        </div>

        <div className="p-4 border-t border-slate-200 bg-white">
          <div className="relative">
            <textarea
              value={inputMsg}
              onChange={(event) => setInputMsg(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void sendStageMessage('simulation', inputMsg);
                }
              }}
              placeholder="让 AI 帮你解释这次模拟、生成改进建议或整理答辩说法..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pr-12 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none h-24"
            />
            <button
              onClick={() => void sendStageMessage('simulation', inputMsg)}
              className="absolute bottom-3 right-3 p-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors shadow-sm flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-sm">send</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex w-full h-full bg-background-light overflow-hidden relative">
      <AnimatePresence>
        {showOnboarding ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row"
            >
              <div className="bg-primary p-8 md:w-1/3 flex flex-col items-center justify-center text-white text-center">
                <span className="material-symbols-outlined text-8xl mb-4">engineering</span>
                <h2 className="text-2xl font-bold">欢迎, 小工程师!</h2>
              </div>
              <div className="p-8 md:w-2/3 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">准备好开始你的第一个项目了吗？</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    课程里的立项会在这里继续走向结构、工具、实现与模拟。你会从“学到了什么”，走到“接下来怎么做”。
                  </p>
                  <ul className="space-y-3">
                    {STAGES.map((stage, index) => (
                      <li key={stage.id} className="flex items-center gap-3 text-sm text-gray-700">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-slate-100 ${stage.color}`}>
                          {index + 1}
                        </div>
                        <span className="font-bold">{stage.label.split('. ')[1]}</span>
                        <span className="text-gray-400 text-xs">- {stage.subLabel}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => setShowOnboarding(false)}
                  className="mt-8 w-full py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold shadow-lg shadow-primary/30 transition-colors flex items-center justify-center gap-2"
                >
                  开始探索 <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm z-10 shrink-0">
        <div className="p-5 border-b border-slate-100">
          <AikeGradientTitle title="Aike IDE" subtitle="沉浸式AI交互板" />
        </div>

        <div className="px-4 pt-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mt-4">
              {isCustomProject ? (
                <>
                  <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">新建项目名称</div>
                  <input
                    value={customProjectName}
                    onChange={(event) => setCustomProjectName(event.target.value)}
                    placeholder="例如：校园节能机器人"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition-colors focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
                  />
                  {renderProjectSwitcher('继续已有项目')}
                </>
              ) : (
                <>
                  <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">课程接入</div>
                  <div className="mt-2 text-sm font-black text-slate-900">{blueprint.title}</div>
                  {renderProjectSwitcher('切换项目')}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-2">
          {STAGES.map((stage, index) => {
            const isActive = currentStage === stage.id;
            const isCompleted = STAGES.findIndex((item) => item.id === currentStage) > index;
            const readyValue = stageReadyMap[stage.id];

            return (
              <div key={stage.id} className="relative">
                {index !== STAGES.length - 1 ? (
                  <div className={`absolute left-[26px] top-10 bottom-[-18px] w-0.5 ${isCompleted ? 'bg-primary' : 'bg-slate-100'} z-0`} />
                ) : null}

                <button
                  onClick={() => setCurrentStage(stage.id)}
                  className={`relative z-10 w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-300 border-2 ${isActive ? 'bg-primary/5 border-primary shadow-sm' : 'bg-transparent border-transparent hover:bg-slate-50'}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-300 ${isActive ? 'bg-primary text-white shadow-md' : isCompleted ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                    {isCompleted ? <span className="material-symbols-outlined text-lg">check</span> : <span className="material-symbols-outlined text-lg">{stage.icon}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className={`text-sm font-bold ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>{stage.label}</div>
                    <div className="text-[10px] text-gray-400 font-medium">{stage.subLabel}</div>
                    <div className="mt-2 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,#14b8a6,#38bdf8)]" style={{ width: `${readyValue}%` }} />
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-1 flex flex-col relative h-full min-w-0 z-10">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-gray-400 text-sm">当前阶段:</span>
            <span className="px-3 py-1 rounded-full text-sm font-bold bg-primary/10 text-primary flex items-center gap-1">
              <span className="material-symbols-outlined text-base">{STAGES.find((item) => item.id === currentStage)?.icon}</span>
              {STAGES.find((item) => item.id === currentStage)?.subLabel}
            </span>
            <span className={`rounded-full border px-3 py-1 text-xs font-black ${syncTheme.className}`}>{syncTheme.label}</span>
          </div>

          <div className="flex gap-3">
            <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-slate-100 rounded-lg flex items-center gap-2 transition-colors">
              <span className="material-symbols-outlined text-lg">save</span>
              保存
            </button>
            <button
              onClick={nextStage}
              className="px-5 py-2 bg-gradient-to-r from-primary to-primary-dark text-white text-sm font-bold rounded-lg shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all flex items-center gap-2"
            >
              下一步
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-hidden p-6 bg-slate-50/50 relative">
          {currentStage === 'brainstorm'
            ? renderBrainstorm()
            : currentStage === 'modeling'
              ? renderModeling()
              : currentStage === 'engineering'
                ? renderEngineering()
                : renderSimulation()}
        </div>
      </div>
    </div>
  );
};
