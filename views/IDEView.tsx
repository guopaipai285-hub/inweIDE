import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IMAGES, PROJECTS } from '../constants';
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

const STAGES: { id: ProjectStage; label: string; subLabel: string; icon: string; color: string }[] = [
  { id: 'brainstorm', label: '01. 头脑风暴', subLabel: '灵感与案例', icon: 'lightbulb', color: 'text-yellow-500' },
  { id: 'modeling', label: '02. 外观造型', subLabel: '3D 结构设计', icon: 'view_in_ar', color: 'text-blue-500' },
  { id: 'engineering', label: '03. 工程核心', subLabel: '结构控制与实现', icon: 'memory', color: 'text-cyan-500' },
  { id: 'simulation', label: '04. 模拟运行', subLabel: '验证与迭代', icon: 'rocket_launch', color: 'text-purple-500' },
];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const getSyncStatusLabel = (value: string) => {
  if (value === 'synced') return { label: '已同步', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  if (value === 'syncing') return { label: '同步中', className: 'bg-sky-50 text-sky-700 border-sky-200' };
  if (value === 'offline') return { label: '离线编辑', className: 'bg-amber-50 text-amber-700 border-amber-200' };
  return { label: '待同步', className: 'bg-slate-100 text-slate-600 border-slate-200' };
};

const getBlueprint = (projectId: string, projectTitle: string, image: string): CourseBlueprint => {
  if (projectId === '2') {
    return {
      title: '六足机器人实战营',
      summary: '课程里的四周学习主要完成了认知启蒙、结构拆解、审美方向和项目开题，真正的结构推演、动作逻辑和模拟验证需要在 IDE 里继续完成。',
      ideMission: '把课程中的灵感、结构认知和答题提交，转成可执行的造型方案、控制逻辑和仿真验证闭环。',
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
        { title: '姿态补偿', icon: 'gyroscope', desc: '根据重心偏移与倾角，实时调整支撑腿姿态。' },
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

const buildSimulationOutput = (args: {
  projectTitle: string;
  terrainMode: '平整教室地面' | '缓坡草地' | '碎石障碍路面';
  gaitMode: '三角步态' | '波浪步态' | '谨慎低速步态';
  payloadMode: '轻载' | '标准' | '重载';
  stabilityBias: number;
  speedBias: number;
  lessonCount: number;
  submissionCount: number;
}) => {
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
    stabilityScore,
    speedScore,
    controlScore,
    nextActions,
  };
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
  const projectMeta = PROJECTS.find((project) => project.id === projectIdSafe);
  const blueprint = useMemo(
    () => getBlueprint(projectIdSafe, projectMeta?.title ?? '课程项目', projectMeta?.image ?? IMAGES.hexapod),
    [projectIdSafe, projectMeta?.image, projectMeta?.title],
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
  const [simulationLogs, setSimulationLogs] = useState<string[]>([
    '等待启动模拟。你可以先选择地形、步态和载荷，再运行一次验证。',
  ]);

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
  const evidenceCards = useMemo(
    () =>
      submissionEntries
        .slice(-3)
        .reverse()
        .map((item) => ({
          key: item.key,
          text: item.text.length > 72 ? `${item.text.slice(0, 72)}...` : item.text,
        })),
    [submissionEntries],
  );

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
      engineering: `你是课程深化型工程助手。\n${courseContextText}\n任务：把课程中的结构理解，继续推进到舵机映射、控制逻辑、硬件检查和实现步骤。不是泛泛讲解，要直接给出可操作条目。使用中文。`,
      simulation: `你是课程深化型仿真助手。\n${courseContextText}\n任务：根据当前项目设置和模拟结果，输出测试结论、异常原因、调参建议和可答辩的话术。必须指向下一步可以执行的改动。使用中文。`,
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

  const simulationOutput = useMemo(
    () =>
      buildSimulationOutput({
        projectTitle: blueprint.title,
        terrainMode,
        gaitMode,
        payloadMode,
        stabilityBias,
        speedBias,
        lessonCount,
        submissionCount: submissionEntries.length,
      }),
    [blueprint.title, gaitMode, lessonCount, payloadMode, speedBias, stabilityBias, submissionEntries.length, terrainMode],
  );

  const engineeringCode = useMemo(() => {
    const completedSummary = completedWeeks.length > 0 ? completedWeeks.map((week) => `W${week}`).join(', ') : '尚未完成完整周次';
    return `import time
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
`;
  }, [blueprint.title, completedWeeks, gaitMode, lessonCount, speedBias, stabilityBias, submissionEntries.length]);

  const hardwareConfig = useMemo(
    () =>
      JSON.stringify(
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
          assemblyChecklist: [
            '校准舵机零位',
            '确认左右腿编号一致',
            '核对线束与电源极性',
            '进入模拟前先完成单腿动作测试',
          ],
        },
        null,
        2,
      ),
    [blueprint.title, gaitMode, lessonCount, payloadMode, submissionEntries.length, terrainMode],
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
    setSimulationLogs([
      '开始加载当前课程输入...',
      `读取地形：${terrainMode}`,
      `读取步态：${gaitMode}`,
      `读取载荷：${payloadMode}`,
      '正在执行虚拟步态循环...',
    ]);

    window.setTimeout(() => {
      setRotation((value) => value + 90);
      setSimulationLogs(simulationOutput.logs);
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `模拟完成。稳定性 ${simulationOutput.stabilityScore} 分，控制综合 ${simulationOutput.controlScore} 分。结论：${simulationOutput.verdict}。`,
        },
      ]);
      setIsRunning(false);
    }, 1100);
  };

  const syncTheme = getSyncStatusLabel(String(syncStatus));

  const renderBrainstorm = () => (
    <div className="h-full flex gap-6">
      <div className="w-1/3 min-w-[330px] bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col shadow-sm">
        <div className="p-5 border-b border-slate-100 bg-yellow-50/30">
          <div className="flex items-center gap-2 mb-3 text-yellow-600">
            <span className="material-symbols-outlined filled-icon">lightbulb</span>
            <h3 className="font-black text-lg">课程立项线索</h3>
          </div>
          <div className="rounded-2xl border border-yellow-100 bg-white p-4 text-sm text-slate-600 leading-7">
            <div className="font-black text-slate-900">{blueprint.ideMission}</div>
            <div className="mt-2 text-xs text-slate-500">课程已完成 {lessonCount} 节课时，累计 {submissionEntries.length} 条学习提交。</div>
          </div>
          <div className="mt-3">
            {renderQuickActions(
              blueprint.quickActions.brainstorm,
              (prompt) => void sendStageMessage('brainstorm', prompt),
              'border-yellow-200 bg-yellow-50 text-yellow-700 hover:bg-yellow-100',
            )}
          </div>
          <div className="mt-4 flex p-1 bg-white border border-slate-200 rounded-xl shadow-sm">
            <button
              onClick={() => setBrainstormTab('looks')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                brainstormTab === 'looks' ? 'bg-yellow-100 text-yellow-700 shadow-sm ring-1 ring-yellow-200' : 'text-gray-400 hover:text-gray-600 hover:bg-slate-50'
              }`}
            >
              灵感形态
            </button>
            <button
              onClick={() => setBrainstormTab('features')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                brainstormTab === 'features' ? 'bg-yellow-100 text-yellow-700 shadow-sm ring-1 ring-yellow-200' : 'text-gray-400 hover:text-gray-600 hover:bg-slate-50'
              }`}
            >
              深化功能
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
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
                  <div className="absolute top-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                    <span className="material-symbols-outlined text-white text-lg">add</span>
                  </div>
                </button>
              ))}
            </>
          ) : (
            <div className="space-y-3">
              {blueprint.features.map((func) => (
                <button
                  type="button"
                  key={func.title}
                  onClick={() => void sendStageMessage('brainstorm', `请围绕“${func.title}”帮我补齐目标、限制条件和后续验证方式。`)}
                  className="w-full bg-white p-4 rounded-2xl border border-slate-100 hover:border-yellow-400 hover:shadow-md transition-all cursor-pointer group flex items-start gap-4 text-left"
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
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl border border-slate-200 overflow-hidden relative flex flex-col shadow-sm">
        <div className="p-5 border-b border-slate-100 flex justify-between items-start gap-4">
          <div>
            <h3 className="font-bold text-gray-800 text-lg">课程深化画板</h3>
            <p className="text-xs text-slate-500 mt-1">{blueprint.learningBridge}</p>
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
            className="absolute top-[9%] left-[9%] bg-[#FFF9C4] p-6 rounded-xl shadow-lg cursor-move w-80 border border-[#FFF59D] group z-10"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-3 bg-yellow-200/50 rounded-sm" />
            <p className="font-bold text-gray-800 text-lg leading-snug">{blueprint.physicalTarget}</p>
            <p className="text-xs mt-2 text-slate-600 leading-6">课程中的学习线索要在这里继续转成清晰的项目目标、用户场景和验证边界。</p>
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
            className="absolute top-[17%] right-[9%] bg-white p-3 pb-4 rounded-xl shadow-md cursor-move w-72 border border-slate-100 group z-20"
          >
            <div className="relative overflow-hidden rounded-lg bg-slate-100 aspect-video mb-3">
              <img src={projectMeta?.image ?? IMAGES.hexapod} className="w-full h-full object-cover" alt="Ref" />
            </div>
            <p className="text-sm font-bold text-gray-700">课程参考图像</p>
            <p className="text-[11px] text-slate-500 mt-1">从课程场景进入 IDE 深化，不是停留在概念展示。</p>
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
            className="absolute bottom-[28%] left-[12%] w-72 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur p-4 shadow-lg"
          >
            <div className="text-xs font-black text-slate-400">课程证据</div>
            <div className="mt-3 space-y-2">
              {evidenceCards.length > 0 ? evidenceCards.map((item) => (
                <div key={item.key} className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600 leading-6">
                  {item.text}
                </div>
              )) : (
                <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 px-3 py-3 text-xs text-slate-400">
                  还没有课程提交，先在课程页面完成一条学习记录，IDE 会自动接入这些内容。
                </div>
              )}
            </div>
          </motion.div>

          <div className="absolute bottom-0 left-0 right-0 z-30 p-6 flex flex-col items-center justify-end pointer-events-none" style={{ maxHeight: '60%' }}>
            <div className="w-full max-w-3xl flex flex-col gap-3 mb-4 overflow-y-auto px-4 pointer-events-auto scrollbar-hide">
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
                    <div className="flex flex-col gap-2 max-w-[80%]">
                      <div className={`p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm backdrop-blur-md ${msg.role === 'ai' ? 'bg-white/95 text-slate-700 rounded-tl-none border border-slate-200/60' : 'bg-primary/95 text-white rounded-tr-none shadow-md'}`}>
                        {msg.text}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={brainstormChatEndRef} />
            </div>

            <div className="w-full max-w-3xl pointer-events-auto flex items-end gap-3">
              <div className="flex-1 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-2 flex items-center gap-2">
                <input
                  value={brainstormInput}
                  onChange={(event) => setBrainstormInput(event.target.value)}
                  onKeyDown={(event) => event.key === 'Enter' && void sendStageMessage('brainstorm', brainstormInput)}
                  type="text"
                  placeholder="把课程中的一个想法、问题或观察，继续推成开题目标..."
                  className="flex-1 bg-transparent border-none text-sm text-slate-700 placeholder:text-slate-400 focus:ring-0 px-3 outline-none"
                />
                <button
                  onClick={() => void sendStageMessage('brainstorm', brainstormInput)}
                  className="p-2 bg-primary hover:bg-primary-dark text-white rounded-xl transition-colors shadow-sm flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-lg">send</span>
                </button>
              </div>

              <button className="w-12 h-12 rounded-full bg-primary text-white shadow-xl shadow-primary/30 flex items-center justify-center border-4 border-white/50">
                <span className="material-symbols-outlined text-2xl">smart_toy</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderModeling = () => (
    <div className="h-full flex gap-4">
      <div className="w-1/3 min-w-[336px] bg-white rounded-3xl border border-slate-200 flex flex-col overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 bg-blue-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-500">
              <span className="material-symbols-outlined text-lg">design_services</span>
            </div>
            <h3 className="font-bold text-gray-800">造型与结构助手</h3>
          </div>
          <div className="mt-3 rounded-2xl border border-blue-100 bg-white p-4 text-sm text-slate-600 leading-7">
            根据课程里的结构认知和审美方向，把方案继续落到三视图、模块层级和材质表达。
          </div>
          <div className="mt-3">
            {renderQuickActions(
              blueprint.quickActions.modeling,
              (prompt) => void sendStageMessage('modeling', prompt),
              'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100',
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/60">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-[11px] font-black uppercase tracking-[0.24em] text-slate-400">课程导入约束</div>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <div>已完成课时：{lessonCount} 节</div>
              <div>已接入学习提交：{submissionEntries.length} 条</div>
              <div>当前准备度：{stageReadyMap.modeling}%</div>
            </div>
          </div>

          {modelingMessages.map((msg, idx) => (
            <div key={`${msg.role}-${idx}`} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-primary/10 text-primary' : 'bg-slate-200 text-slate-500'}`}>
                <span className="material-symbols-outlined text-sm">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
              </div>
              <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-blue-500 text-white rounded-tr-none' : 'bg-white text-gray-700 rounded-tl-none border border-slate-200'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isGeneratingDesign ? (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-primary/10 text-primary">
                <span className="material-symbols-outlined text-sm">smart_toy</span>
              </div>
              <div className="bg-white text-gray-500 p-3 rounded-2xl rounded-tl-none border border-slate-200 text-xs flex items-center gap-2">
                正在根据课程输入生成造型结构建议...
              </div>
            </div>
          ) : null}
          <div ref={modelingChatEndRef} />
        </div>

        <div className="p-4 border-t border-slate-100 bg-white">
          <div className="relative">
            <input
              value={inputMsg}
              onChange={(event) => setInputMsg(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void sendStageMessage('modeling', inputMsg);
              }}
              placeholder="描述形态、结构、材质或模块..."
              className="w-full bg-slate-50 border-none rounded-xl py-3 pl-4 pr-12 text-sm focus:ring-2 focus:ring-blue-100"
            />
            <button
              onClick={() => void sendStageMessage('modeling', inputMsg)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors shadow-sm flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-lg">send</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col shadow-sm relative">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Design Board</div>
            <h3 className="text-lg font-black text-slate-900 mt-1">结构与视图深化</h3>
          </div>
          <button
            type="button"
            onClick={() => void sendStageMessage('modeling', blueprint.quickActions.modeling[0].prompt)}
            className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-black text-primary hover:bg-primary/10"
          >
            继续生成草案
          </button>
        </div>

        {!designGenerated ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-gray-400 bg-slate-50">
            <div className="w-24 h-24 rounded-3xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-4xl opacity-50">architecture</span>
            </div>
            <p className="text-sm font-medium">等待把课程内容转成造型草案</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col p-4 gap-4 bg-slate-50">
            <div className="flex-[3] bg-white rounded-2xl border border-slate-200 relative overflow-hidden">
              <div className="absolute top-4 left-4 bg-slate-100 px-2 py-1 rounded text-[10px] font-bold text-gray-500">透视图 (Perspective)</div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#eff6ff_0%,#f8fafc_55%,#ffffff_100%)]" />
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <img src={projectMeta?.image ?? IMAGES.hexapod} className="max-h-full w-auto object-contain" alt="Main Design" />
              </div>
              <div className="absolute bottom-4 left-4 rounded-2xl bg-white/90 border border-slate-200 px-4 py-3 text-xs text-slate-600 max-w-sm">
                当前输出重点：先保留仿生方向，再把机身、电源舱、舵机层和足端支撑做出层级。
              </div>
            </div>

            <div className="flex-1 grid grid-cols-3 gap-4 h-48 min-h-[12rem]">
              {['顶视图', '正视图', '侧视图'].map((label, index) => (
                <div key={label} className="bg-white rounded-xl border border-slate-200 relative overflow-hidden flex items-center justify-center">
                  <div className="absolute top-2 left-2 text-[10px] font-bold text-blue-400">{label}</div>
                  <div className="absolute inset-0 bg-slate-50" />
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
      <div className="w-full lg:w-[410px] flex flex-col border-r border-slate-200 bg-slate-50">
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-lg">smart_toy</span>
            </div>
            <h3 className="font-bold text-gray-800 text-sm">工程深化助手</h3>
          </div>
          <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 leading-7">
            这里不再只是展示代码，而是把课程中的结构理解继续推向舵机映射、动作逻辑、检查清单和实际调试顺序。
          </div>
          <div className="mt-3">
            {renderQuickActions(
              blueprint.quickActions.engineering,
              (prompt) => void sendStageMessage('engineering', prompt),
              'border-cyan-200 bg-cyan-50 text-cyan-700 hover:bg-cyan-100',
            )}
          </div>
        </div>

        <div className="px-4 pt-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">准备度</div>
              <div className="mt-2 text-2xl font-black text-slate-900">{stageReadyMap.engineering}%</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">课程输入</div>
              <div className="mt-2 text-sm font-black text-slate-900">{lessonCount} 节 / {submissionEntries.length} 条</div>
            </div>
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
              placeholder="描述你要继续实现的动作逻辑、硬件问题或调试步骤..."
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
            <span className="material-symbols-outlined text-sm">code</span>
            motion_logic.py
          </button>
          <button
            onClick={() => setEngineeringTab('hardware')}
            className={`px-4 py-1.5 rounded-t-lg text-xs font-bold flex items-center gap-2 transition-colors ${engineeringTab === 'hardware' ? 'bg-[#1e1e1e] text-green-400 border-t-2 border-green-400' : 'text-slate-500 hover:bg-[#3e3e3e] hover:text-slate-300'}`}
          >
            <span className="material-symbols-outlined text-sm">cable</span>
            hardware_config.json
          </button>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-[10px] text-slate-500">课程驱动深度工具</span>
            <button
              type="button"
              onClick={() => setCurrentStage('simulation')}
              className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-xs font-bold transition-colors"
            >
              <span className="material-symbols-outlined text-sm">rocket_launch</span>
              去模拟验证
            </button>
          </div>
        </div>

        <div className="border-b border-[#3e3e3e] bg-[#252526] px-5 py-4 grid grid-cols-1 lg:grid-cols-3 gap-3">
          {[
            { title: '本阶段目标', value: '把结构认知转成舵机映射与动作控制逻辑' },
            { title: '真实动手前', value: '先核对接线、零位、动作顺序、重心与限位' },
            { title: '下一个出口', value: '带着当前逻辑去做模拟跑通和异常排查' },
          ].map((item) => (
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
                  {Array.from({ length: engineeringCode.split('\n').length }).map((_, index) => (
                    <span key={index}>{index + 1}</span>
                  ))}
                </div>
                <div className="whitespace-pre text-[#d4d4d4]">
                  {engineeringCode.split('\n').map((line, index) => {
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
            <div className="absolute inset-0 p-6 whitespace-pre text-[#9CDCFE]">{hardwareConfig}</div>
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

          <div className="relative w-[420px] h-[420px] bg-white rounded-full shadow-2xl flex items-center justify-center border-8 border-white">
            <motion.img
              src={projectMeta?.image ?? IMAGES.hexapod}
              animate={{ rotate: rotation }}
              transition={{ type: 'spring', stiffness: 60 }}
              className="w-80 object-contain relative z-10"
              alt="Robot Sim"
            />
            {isRunning ? <div className="absolute inset-0 rounded-full border-[8px] border-primary border-t-transparent animate-spin" /> : null}
          </div>

          <div className="absolute left-6 top-6 rounded-3xl border border-slate-200 bg-white/95 px-5 py-4 shadow-lg max-w-sm">
            <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">Simulation Goal</div>
            <div className="mt-2 text-sm font-semibold leading-7 text-slate-700">
              这里负责把课程中的立项和工程逻辑继续跑通，验证它是否真的可以稳定执行。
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
            {isRunning ? '模拟中...' : '开始模拟'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRotation(0);
              setSimulationLogs(['已重置模拟场景。现在可以重新调整参数再运行一次。']);
            }}
            className="h-14 w-14 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-primary hover:border-primary/30 transition-colors"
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
            <h3 className="font-bold text-slate-900">模拟分析台</h3>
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
        </div>

        <div className="p-4 space-y-3 border-b border-slate-100">
          {[
            { label: '稳定性', value: simulationOutput.stabilityScore },
            { label: '速度', value: simulationOutput.speedScore },
            { label: '综合控制', value: simulationOutput.controlScore },
          ].map((metric) => (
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
          <AikeGradientTitle title="Aike IDE" size="sm" />
          <p className="text-xs text-gray-400 mt-1 pl-8">沉浸式AI交互板</p>
        </div>

        <div className="px-4 pt-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">课程接入</div>
            <div className="mt-2 text-sm font-black text-slate-900">{blueprint.title}</div>
            <div className="mt-2 text-xs leading-6 text-slate-500">{blueprint.learningBridge}</div>
            <div className="mt-4">
              <div className="text-[10px] uppercase tracking-[0.24em] font-black text-slate-400">课程码</div>
              <select
                value={projectIdSafe}
                onChange={(event) => onProjectChange?.(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition-colors focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
              >
                {PROJECTS.map((project) => (
                  <option key={project.id} value={project.id}>
                    {`${project.id} · ${project.title}`}
                  </option>
                ))}
              </select>
              <div className="mt-2 text-[11px] leading-5 text-slate-400">
                切换后会直接接入对应课程的学习进度、学习提交和 IDE 深化记录。
              </div>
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
