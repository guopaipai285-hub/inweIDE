import React from 'react';
import { fetchProjectProgress, fetchProjectSubmissions, requestIDETextChat, saveProjectProgress, saveProjectSubmissions } from '../../../api';
import { Header } from '../Header';
import { StepIndicator } from '../StepIndicator';
import { CourseDraft, CourseType, useCourseDraft } from '../CourseDraftContext';
import { COURSE_CREATOR_THEME } from '../courseCreatorTheme';
import { convertDraftToCourseConfig } from '../../../utils/courseConverter';
import { getCourseById, publishCourse } from '../../../api/courses';
import { CourseVisibility, getCourseVisibilityLabel } from '../../../types/course';
import { readJson, writeJson } from '../../../storage';
import { LearningProgressStore, SubmissionsStore, User, UserRole } from '../../../types';
import { InPageExternalViewer, useInPageExternalViewer } from '../../../components/course/InPageExternalViewer';
import { getUserSchoolScope } from '../../../utils/userScope';
import {
  buildCourseWaterfallTemplate,
  createEmptyTemplateOverrides,
  mergeTemplateOverrides,
  modeLabels,
  ModuleTone,
  StandardReference,
  TemplateGenerationEnhancement,
  TemplateOverridePatch,
  typeLabels,
  WaterfallLesson,
  WaterfallModule,
} from '../preview/waterfallTemplate';

type ChatMessage = { id: string; role: 'ai' | 'user'; text: string };
type SegmentView = WaterfallLesson['segments'][number];
type AnnotationConfig = NonNullable<NonNullable<SegmentView['practiceCard']>['annotate']>;
type AnnotationPoint = { x: number; y: number };
type AnnotationDraft = {
  imageName: string;
  imageSrc: string;
  note: string;
  strokes: AnnotationPoint[][];
};

type CanvasDraft = {
  note: string;
  strokes: AnnotationPoint[][];
};

type PromptBuilderDraft = {
  selections: Record<string, string>;
  note: string;
};

type DraftPatches = {
  basicInfo?: Partial<CourseDraft['basicInfo']>;
  coreDesign?: Partial<CourseDraft['coreDesign']>;
  quickDesign?: Partial<CourseDraft['quickDesign']>;
  preferences?: Partial<CourseDraft['preferences']>;
};

type InstructionResult = {
  reply: string;
  patches: DraftPatches;
  overridePatch?: TemplateOverridePatch;
  resetOverrides?: boolean;
};

type AiCourseSynthesisPayload = {
  summary?: string;
  module_titles?: Record<string, string>;
  lesson_titles?: Record<string, string>;
  lesson_objectives?: Record<string, string>;
  standards?: Array<{
    title: string;
    source: string;
    key_point: string;
    url: string;
  }>;
  resources?: Array<{
    title: string;
    note: string;
    url: string;
  }>;
};

type PublishedRuntimeState = {
  worksheetDrafts: Record<string, string[]>;
  homeworkDrafts: Record<string, string>;
  homeworkPhotos: Record<string, string[]>;
  annotationDrafts: Record<string, AnnotationDraft>;
  canvasDrafts: Record<string, CanvasDraft>;
  promptBuilderDrafts: Record<string, PromptBuilderDraft>;
  practiceSaved: Record<string, boolean>;
  submissionDrafts: Record<string, string>;
  submissionUploads: Record<string, string[]>;
  submittedSegments: Record<string, boolean>;
  qaAnswers: Record<string, number>;
  checklistState: Record<string, boolean[]>;
};

const moduleToneClass: Record<ModuleTone, string> = {
  teal: 'border-primary-teal/30 bg-primary-teal/5',
  emerald: 'border-emerald-300 bg-emerald-50',
  slate: 'border-slate-300 bg-slate-50',
  amber: 'border-amber-300 bg-amber-50',
};

const moduleToneChipClass: Record<ModuleTone, string> = {
  teal: 'bg-primary-teal/15 text-primary-teal',
  emerald: 'bg-emerald-100 text-emerald-700',
  slate: 'bg-slate-200 text-slate-700',
  amber: 'bg-amber-100 text-amber-700',
};

const moduleToneDotClass: Record<ModuleTone, string> = {
  teal: 'bg-primary-teal',
  emerald: 'bg-emerald-500',
  slate: 'bg-slate-500',
  amber: 'bg-amber-500',
};

const seedImage = (seed: string, width = 1400, height = 900) => `https://picsum.photos/seed/${encodeURIComponent(seed)}/${width}/${height}`;

const courseHeroSeed: Record<CourseType, string> = {
  pbl: 'futureide-pbl-hero',
  standard: 'futureide-standard-hero',
  activity: 'futureide-activity-hero',
  club: 'futureide-club-hero',
};

const moduleImageSeed: Record<CourseType, string[]> = {
  pbl: ['pbl-phase-1', 'pbl-phase-2', 'pbl-phase-3'],
  standard: ['standard-phase-1', 'standard-phase-2', 'standard-phase-3'],
  activity: ['activity-phase-1', 'activity-phase-2', 'activity-phase-3'],
  club: ['club-phase-1', 'club-phase-2', 'club-phase-3'],
};

const lessonImageSeed = ['lesson-river', 'lesson-forest', 'lesson-micro', 'lesson-ai', 'lesson-team', 'lesson-map'];
const resourceImageSeed = ['resource-map', 'resource-scope', 'resource-data', 'resource-ai'];
const PUBLISHED_RUNTIME_STORAGE_KEY = 'futureide_published_course_runtime_v1';

const foodHeroImage = '/pbl-assets/food/hero-food-packaging.svg';
const foodModuleImages = [
  '/pbl-assets/food/module-research.svg',
  '/pbl-assets/food/module-packaging.svg',
  '/pbl-assets/food/module-sharing.svg',
  '/pbl-assets/food/module-showcase.svg',
];
const foodLessonImages = [
  '/pbl-assets/food/lesson-worksheet.svg',
  '/pbl-assets/food/module-research.svg',
  '/pbl-assets/food/module-packaging.svg',
  '/pbl-assets/food/module-sharing.svg',
];
const foodResourceImages = [
  '/pbl-assets/food/resource-packaging.svg',
  '/pbl-assets/food/resource-food-photo.svg',
];

const activityHeroImage = '/塘桥公园/俯瞰塘桥公园全景.JPG';
const activityModuleImages = [
  '/塘桥公园/巡河.JPG',
  '/塘桥公园/水质监测.JPG',
  '/塘桥公园/科普画廊.JPG',
];
const activityLessonImages = [
  '/塘桥公园/6张家浜河.png',
  '/塘桥公园/巡河.JPG',
  '/塘桥公园/水质观察.JPG',
  '/塘桥公园/填写学习单.JPG',
];
const activityResourceImages = [
  '/塘桥公园/张家浜河故事.JPG',
  '/塘桥公园/提问河长.JPG',
  '/塘桥公园/试纸对比.JPG',
];

const emptyPublishedRuntimeState = (): PublishedRuntimeState => ({
  worksheetDrafts: {},
  homeworkDrafts: {},
  homeworkPhotos: {},
  annotationDrafts: {},
  canvasDrafts: {},
  promptBuilderDrafts: {},
  practiceSaved: {},
  submissionDrafts: {},
  submissionUploads: {},
  submittedSegments: {},
  qaAnswers: {},
  checklistState: {},
});

type KidVisualThemeId = 'food' | 'activity' | 'eco' | 'default';
type KidVisualTheme = {
  id: KidVisualThemeId;
  pageBgClass: string;
  previewShellClass: string;
  heroOverlayClass: string;
  heroBadgeClass: string;
  statCardClass: string;
  lessonCardClass: string;
  knowledgeCardClass: string;
  practiceCardClass: string;
  checklistCardClass: string;
  submissionCardClass: string;
  resourceCardClass: string;
  lessonNavActiveClass: string;
  lessonNavIdleClass: string;
  lessonSwitchButtonClass: string;
  helperText: string;
};

const kidVisualThemes: Record<KidVisualThemeId, KidVisualTheme> = {
  food: {
    id: 'food',
    pageBgClass: 'bg-[#f9f7f2]',
    previewShellClass: 'border-[#6a8a97] bg-gradient-to-br from-[#fffdf7] via-[#fff5df] to-[#ffeef3]',
    heroOverlayClass: 'bg-gradient-to-r from-[#073b4c]/90 via-[#118ab2]/60 to-[#ef476f]/45',
    heroBadgeClass: 'bg-white text-[#073b4c] border border-[#6a8a97]',
    statCardClass: 'border-[#9eb7c1] bg-gradient-to-br from-white via-[#fffdf3] to-[#fff2da]',
    lessonCardClass: 'border-[#9eb7c1] bg-gradient-to-b from-white via-[#fffaf0] to-[#ffefd2]',
    knowledgeCardClass: 'border-[#aec3cc] bg-[#fff8de]',
    practiceCardClass: 'border-[#aec3cc] bg-[#fff0f6]',
    checklistCardClass: 'border-[#aec3cc] bg-[#f0fffb]',
    submissionCardClass: 'border-[#aec3cc] bg-[#edf9ff]',
    resourceCardClass: 'border-[#aec3cc] bg-gradient-to-b from-white to-[#f7fbff]',
    lessonNavActiveClass: 'border-[#6a8a97] bg-[#118ab2] text-white',
    lessonNavIdleClass: 'border-[#aec3cc] bg-white text-[#355765] hover:bg-[#fff8e6]',
    lessonSwitchButtonClass: 'border-[#aec3cc] bg-white text-[#355765] hover:bg-[#fff8e6]',
    helperText: '',
  },
  activity: {
    id: 'activity',
    pageBgClass: 'bg-[#edf8f0]',
    previewShellClass: 'border-[#76a58d] bg-gradient-to-br from-[#f7fff8] via-[#eef9f2] to-[#e5f7ef]',
    heroOverlayClass: 'bg-gradient-to-r from-[#0f3f2f]/80 via-[#1f7a50]/55 to-[#3aa66b]/35',
    heroBadgeClass: 'bg-[#e8f7ed]/92 text-[#145338] border border-[#9cc9ad]',
    statCardClass: 'border-[#b7d9c2] bg-gradient-to-br from-white via-[#f3fbf5] to-[#ebf7ef]',
    lessonCardClass: 'border-[#b7d9c2] bg-gradient-to-b from-white via-[#f5fcf6] to-[#ebf8ef]',
    knowledgeCardClass: 'border-[#9fd4b6] bg-[#ecfaef]',
    practiceCardClass: 'border-[#9fd4b6] bg-[#f2fcf3]',
    checklistCardClass: 'border-[#9fd4b6] bg-[#f8fff8]',
    submissionCardClass: 'border-[#9fd4b6] bg-[#f0faf4]',
    resourceCardClass: 'border-[#9fd4b6] bg-gradient-to-b from-white to-[#f2fbf5]',
    lessonNavActiveClass: 'border-[#2e7d57] bg-[#2e7d57] text-white',
    lessonNavIdleClass: 'border-[#b7d9c2] bg-white text-[#1f6b48] hover:bg-[#f2fbf4]',
    lessonSwitchButtonClass: 'border-[#b7d9c2] bg-white text-[#1f6b48] hover:bg-[#f2fbf4]',
    helperText: '',
  },
  eco: {
    id: 'eco',
    pageBgClass: 'bg-emerald-50',
    previewShellClass: 'border-emerald-200 bg-emerald-50/70',
    heroOverlayClass: 'bg-gradient-to-r from-emerald-950/80 via-teal-700/55 to-cyan-500/35',
    heroBadgeClass: 'bg-emerald-100/90 text-emerald-900 border border-emerald-200',
    statCardClass: 'border-emerald-200 bg-emerald-50',
    lessonCardClass: 'border-emerald-200 bg-emerald-50/80',
    knowledgeCardClass: 'border-cyan-200 bg-cyan-50',
    practiceCardClass: 'border-teal-200 bg-teal-50',
    checklistCardClass: 'border-emerald-200 bg-white',
    submissionCardClass: 'border-emerald-200 bg-emerald-50',
    resourceCardClass: 'border-emerald-200 bg-white',
    lessonNavActiveClass: 'border-emerald-500 bg-emerald-100 text-emerald-900',
    lessonNavIdleClass: 'border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50',
    lessonSwitchButtonClass: 'border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50',
    helperText: '',
  },
  default: {
    id: 'default',
    pageBgClass: 'bg-background-light',
    previewShellClass: 'border-slate-200 bg-white',
    heroOverlayClass: 'bg-gradient-to-r from-slate-900/75 via-slate-900/45 to-primary-teal/35',
    heroBadgeClass: 'bg-white/20 text-white',
    statCardClass: 'border-slate-200 bg-slate-50',
    lessonCardClass: 'border-slate-200 bg-white',
    knowledgeCardClass: 'border-sky-200 bg-sky-50',
    practiceCardClass: 'border-violet-200 bg-violet-50',
    checklistCardClass: 'border-slate-200 bg-slate-50',
    submissionCardClass: 'border-slate-200 bg-slate-50',
    resourceCardClass: 'border-slate-200 bg-white',
    lessonNavActiveClass: 'border-primary-teal bg-primary-teal/10 text-primary-teal',
    lessonNavIdleClass: 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
    lessonSwitchButtonClass: 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
    helperText: '',
  },
};

const detectKidVisualTheme = (draft: CourseDraft): KidVisualTheme => {
  if (draft.courseType === 'activity') return kidVisualThemes.activity;

  const source = [
    draft.basicInfo.title,
    draft.basicInfo.summary,
    draft.basicInfo.subject,
    draft.quickDesign.coreTask,
    draft.coreDesign.drivingQuestion,
  ].join(' ').toLowerCase();

  if (/(美食|舌尖|食品|包装|品牌|城隍庙|设计)/.test(source)) return kidVisualThemes.food;
  if (/(生态|湿地|水质|鸟类|自然|河长|林长)/.test(source)) return kidVisualThemes.eco;
  return kidVisualThemes.default;
};

const pickShortLines = (items: string[], expanded: boolean) => (expanded ? items : items.slice(0, 2));

const simplifyText = (value: string, fallback: string) => {
  const source = (value || fallback).replace(/\s+/g, ' ').trim();
  const split = source.split(/[。！？!?；;\n]/).map((s) => s.trim()).filter(Boolean);
  return (split.slice(0, 2).join('；') || source).slice(0, 90);
};

const expandText = (value: string, addon: string) => {
  const base = value.trim();
  if (!base) return addon;
  if (base.includes(addon)) return base;
  return `${base}；${addon}`;
};

const getSegmentIcon = (segment: SegmentView) => {
  if (segment.practiceCard?.mode === 'game') return 'sports_esports';
  if (segment.practiceCard?.mode === 'worksheet') return 'assignment';
  if (segment.practiceCard?.mode === 'homework') return 'photo_camera';
  if (segment.practiceCard?.mode === 'annotate') return 'draw';
  if (segment.practiceCard?.mode === 'canvas') return 'palette';
  if (segment.practiceCard?.mode === 'prompt_builder') return 'auto_awesome';
  if (segment.qa) return 'quiz';
  if (segment.submission) return 'upload_file';
  if (segment.knowledgeCard) return 'lightbulb';
  return 'auto_awesome';
};

function SegmentCanvasBoard({
  draft,
  onChange,
}: {
  draft?: CanvasDraft;
  onChange: (next: CanvasDraft) => void;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const drawingRef = React.useRef(false);
  const currentStrokeRef = React.useRef<AnnotationPoint[]>([]);
  const CANVAS_WIDTH = 560;
  const CANVAS_HEIGHT = 320;

  const drawStrokes = React.useCallback((ctx: CanvasRenderingContext2D, strokes: AnnotationPoint[][]) => {
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#14b8a6';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    strokes.forEach((stroke) => {
      if (!stroke.length) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      stroke.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
      ctx.stroke();
    });
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.strokeStyle = '#dbeafe';
    ctx.lineWidth = 1;
    for (let x = 32; x < CANVAS_WIDTH; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 32; y < CANVAS_HEIGHT; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    drawStrokes(ctx, draft?.strokes ?? []);
  }, [CANVAS_HEIGHT, CANVAS_WIDTH, draft?.strokes, drawStrokes]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const point = getPoint(e);
    if (!point) return;
    drawingRef.current = true;
    currentStrokeRef.current = [point];
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const point = getPoint(e);
    if (!point) return;
    currentStrokeRef.current = [...currentStrokeRef.current, point];

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const stroke = currentStrokeRef.current;
    const prev = stroke[stroke.length - 2];
    if (!prev) return;
    ctx.beginPath();
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (currentStrokeRef.current.length) {
      onChange({
        note: draft?.note ?? '',
        strokes: [...(draft?.strokes ?? []), currentStrokeRef.current],
      });
    }
    currentStrokeRef.current = [];
  };

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-2xl border-2 border-dashed border-teal-300 bg-white shadow-inner">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="block h-[220px] w-full touch-none bg-white md:h-[280px]"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />
      </div>
      <div className="flex items-center justify-between gap-3 text-[11px] text-slate-500">
        <span>先画大大的主角，再补背景。</span>
        <button
          type="button"
          onClick={() => onChange({ note: draft?.note ?? '', strokes: [] })}
          className="rounded-full border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-600 hover:bg-slate-50"
        >
          清空画板
        </button>
      </div>
    </div>
  );
}

const CANVAS_IDEA_LIBRARY = [
  { match: /白鹭|夜鹭|鸟/, focus: '飞过河面的鸟', addOns: ['远处的小桥', '岸边的树影', '会发光的水面', '小朋友的观察站'] },
  { match: /树|花|植物|草/, focus: '会呼吸的树和花', addOns: ['彩色的小花园', '会浇水的小机器人', '树下的休息角', '风吹动的叶子'] },
  { match: /桥|步道|路/, focus: '未来步道和小桥', addOns: ['会发光的路灯', '环保提示牌', '安静看鸟的平台', '水边的长椅'] },
  { match: /机器人|ai|智能/, focus: '会帮忙守护环境的小机器人', addOns: ['自动捡垃圾的机械手', '提醒节水的小屏幕', '会记录天气的小灯塔', '给花草浇水的小车'] },
  { match: /水|河|波浪/, focus: '清清的河水', addOns: ['倒映天空的水面', '小鱼和水草', '岸边慢慢走的白鹭', '水上的阳光亮点'] },
];

const buildPromptBuilderText = (
  config: NonNullable<NonNullable<SegmentView['practiceCard']>['promptBuilder']>,
  draft?: PromptBuilderDraft,
) => {
  const selections = draft?.selections ?? {};
  const orderedValues = config.categories
    .map((category) => selections[category.id]?.trim())
    .filter(Boolean);
  const note = draft?.note?.trim() ?? '';
  const base = orderedValues.join('，');
  if (!base && !note) return '';
  if (!note) return `${base}，儿童插画风格，适合低年级海报。`;
  if (!base) return note;
  return `${base}，${note}`;
};

const isPromptBuilderComplete = (
  config: NonNullable<NonNullable<SegmentView['practiceCard']>['promptBuilder']>,
  draft?: PromptBuilderDraft,
) => config.categories.every((category) => Boolean(draft?.selections?.[category.id])) && Boolean(draft?.note?.trim());

const buildCanvasIdea = (segmentTitle: string, draft?: CanvasDraft, seed = 0) => {
  const note = draft?.note.trim() ?? '';
  const strokeCount = draft?.strokes.reduce((total, stroke) => total + stroke.length, 0) ?? 0;
  const match = CANVAS_IDEA_LIBRARY.find((item) => item.match.test(note));
  const fallback = {
    focus: '你最想保护的张家浜一角',
    addOns: ['更多绿色植物', '更亮的天空', '一条会讲故事的小路', '愿意停下来观察的小朋友'],
  };
  const focus = match?.focus ?? fallback.focus;
  const addOns = match?.addOns ?? fallback.addOns;
  const pick = addOns[seed % addOns.length];
  const next = addOns[(seed + 1) % addOns.length];
  const strokeHint = strokeCount >= 80
    ? '你已经画了很多细节，真像一张未来海报。'
    : strokeCount >= 24
      ? '你的画面已经有主要角色了，可以继续加环境。'
      : '先把最想保护的东西画大一点，会更醒目。';
  const noteHint = note
    ? `AI 看到你写的是：${note.slice(0, 20)}${note.length > 20 ? '…' : ''}`
    : '再补一句话，AI 会更懂你想画什么。';

  return {
    title: 'AI 灵感星星',
    strokeHint,
    noteHint,
    suggestions: [
      `可以把“${focus}”画得更大一点。`,
      `再加上“${pick}”，画面会更热闹。`,
      `最后补一个“${next}”，故事就更完整了。`,
    ],
    prompt: `试试看：在未来的张家浜，${focus}旁边再加上${pick}，你的画会不会更像一张会讲故事的海报？`,
  };
};

function SegmentAnnotator({
  segmentId,
  config,
  draft,
  onChange,
}: {
  segmentId: string;
  config: AnnotationConfig;
  draft?: AnnotationDraft;
  onChange: (next: AnnotationDraft) => void;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const drawingRef = React.useRef(false);
  const currentStrokeRef = React.useRef<AnnotationPoint[]>([]);
  const CANVAS_WIDTH = 520;
  const CANVAS_HEIGHT = 280;

  const drawStrokes = React.useCallback((ctx: CanvasRenderingContext2D, strokes: AnnotationPoint[][]) => {
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#ec4899';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    strokes.forEach((stroke) => {
      if (!stroke.length) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      stroke.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
      ctx.stroke();
    });
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      drawStrokes(ctx, draft?.strokes ?? []);
      if (!draft?.imageSrc) {
        ctx.fillStyle = '#64748b';
        ctx.font = '13px sans-serif';
        ctx.fillText('请先上传照片，再用画笔标注。', 14, 26);
      }
    };

    if (draft?.imageSrc) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        drawStrokes(ctx, draft.strokes ?? []);
      };
      img.src = draft.imageSrc;
    } else {
      render();
    }
  }, [CANVAS_HEIGHT, CANVAS_WIDTH, draft?.imageSrc, draft?.strokes, drawStrokes]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  return (
    <div className="mt-2 space-y-2">
      <div className="text-[11px] text-slate-700 mb-1">上传标注照片</div>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const imageSrc = typeof reader.result === 'string' ? reader.result : '';
            onChange({
              imageName: file.name,
              imageSrc,
              note: draft?.note ?? '',
              strokes: [],
            });
          };
          reader.readAsDataURL(file);
        }}
        className="block w-full text-[11px] text-slate-600 file:mr-2 file:h-7 file:px-2 file:rounded-md file:border file:border-violet-300 file:bg-white file:text-violet-700"
      />
      {draft?.imageName ? (
        <div className="text-[11px] text-violet-700">已上传：{draft.imageName}</div>
      ) : null}
      <div className="rounded-lg border border-violet-200 bg-white p-2">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onPointerDown={(e) => {
            if (!draft?.imageSrc) return;
            const point = getPoint(e);
            if (!point) return;
            drawingRef.current = true;
            currentStrokeRef.current = [point];
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current || !draft?.imageSrc) return;
            const point = getPoint(e);
            const canvas = canvasRef.current;
            const ctx = canvas?.getContext('2d');
            if (!point || !ctx) return;
            const currentStroke = currentStrokeRef.current;
            const lastPoint = currentStroke[currentStroke.length - 1];
            currentStroke.push(point);
            if (lastPoint) {
              ctx.lineWidth = 2.5;
              ctx.strokeStyle = '#ec4899';
              ctx.lineJoin = 'round';
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(lastPoint.x, lastPoint.y);
              ctx.lineTo(point.x, point.y);
              ctx.stroke();
            }
          }}
          onPointerUp={() => {
            if (!drawingRef.current) return;
            drawingRef.current = false;
            const stroke = currentStrokeRef.current;
            currentStrokeRef.current = [];
            if (!stroke.length) return;
            onChange({
              imageName: draft?.imageName ?? '',
              imageSrc: draft?.imageSrc ?? '',
              note: draft?.note ?? '',
              strokes: [...(draft?.strokes ?? []), stroke],
            });
          }}
          onPointerLeave={() => {
            if (!drawingRef.current) return;
            drawingRef.current = false;
            const stroke = currentStrokeRef.current;
            currentStrokeRef.current = [];
            if (!stroke.length) return;
            onChange({
              imageName: draft?.imageName ?? '',
              imageSrc: draft?.imageSrc ?? '',
              note: draft?.note ?? '',
              strokes: [...(draft?.strokes ?? []), stroke],
            });
          }}
          className="w-full h-auto rounded-md border border-slate-200 touch-none"
        />
        <div className="mt-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (!draft?.imageSrc) return;
              onChange({
                imageName: draft.imageName,
                imageSrc: draft.imageSrc,
                note: draft.note,
                strokes: [],
              });
            }}
            className="h-7 px-2.5 rounded-md border border-slate-300 text-slate-700 text-[11px] hover:bg-slate-50"
          >
            清空标注
          </button>
          <span className="text-[11px] text-slate-500">标注笔画：{draft?.strokes?.length ?? 0}</span>
        </div>
      </div>

      <div className="rounded-lg border border-violet-200 bg-white p-2">
        <div className="text-[11px] text-slate-700 mb-1">{config.noteLabel}</div>
        <textarea
          rows={3}
          value={draft?.note ?? ''}
          onChange={(e) => {
            onChange({
              imageName: draft?.imageName ?? '',
              imageSrc: draft?.imageSrc ?? '',
              strokes: draft?.strokes ?? [],
              note: e.target.value,
            });
          }}
          placeholder={config.notePlaceholder}
          className="w-full rounded-lg border border-violet-200 bg-white px-2 py-2 text-xs text-slate-700 outline-none focus:border-primary-teal resize-y"
        />
      </div>

      <div className="rounded-lg border border-violet-200 bg-white p-2">
        <div className="text-[11px] font-semibold text-violet-800 mb-1">标注目标提示</div>
        <div className="space-y-1">
          {config.targetHints.map((hint) => (
            <div key={`${segmentId}-${hint}`} className="text-[11px] text-slate-700 flex items-start gap-1.5">
              <span className="material-symbols-outlined text-[13px] leading-none mt-[1px] text-primary-teal">draw</span>
              <span>{hint}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const mergeDraftWithPatches = (draft: CourseDraft, patches: DraftPatches): CourseDraft => ({
  ...draft,
  preferences: { ...draft.preferences, ...(patches.preferences ?? {}) },
  basicInfo: { ...draft.basicInfo, ...(patches.basicInfo ?? {}) },
  coreDesign: { ...draft.coreDesign, ...(patches.coreDesign ?? {}) },
  quickDesign: { ...draft.quickDesign, ...(patches.quickDesign ?? {}) },
});

function buildAutoPatches(draft: CourseDraft): DraftPatches {
  const subject = draft.basicInfo.subject || '综合实践';
  const grade = draft.basicInfo.grade || '本学段';
  const title = draft.basicInfo.title || `${subject}创意任务`;

  if (draft.courseType === 'pbl') {
    return {
      coreDesign: {
        drivingQuestion: draft.coreDesign.drivingQuestion || `我们如何在${grade}的${subject}学习中，通过「${title}」解决一个真实问题？`,
        scenario: draft.coreDesign.scenario || `${grade}学生在${subject}学习中常遇到“会做题但不会应用”的问题，本课程通过项目任务推动知识迁移与真实表达。`,
        milestones: draft.coreDesign.milestones || '第1课时：问题导入与分组\n第2课时：方案设计与验证\n第3课时：制作迭代\n第4课时：展示反思',
      },
    };
  }

  const quickPatch: Partial<CourseDraft['quickDesign']> = {
    coreTask: draft.quickDesign.coreTask || `围绕「${title}」完成一个可展示的${subject}学习任务。`,
    activityFlow: draft.quickDesign.activityFlow || '导入与目标对齐（10分钟）\n任务实践（20分钟）\n展示反馈（10分钟）\n复盘与迁移（5分钟）',
    expectedOutcome: draft.quickDesign.expectedOutcome || `学生能够在${subject}学习中完成任务产出，并清晰说明自己的思路与方法。`,
    assessment: draft.quickDesign.assessment || '过程观察 + 小组互评 + 成果展示',
  };

  if (draft.preferences.entryDifficulty === 'advanced') {
    quickPatch.supportPlan = draft.quickDesign.supportPlan || '对基础薄弱学生提供任务清单，对学有余力学生提供挑战包。';
    quickPatch.extension = draft.quickDesign.extension || '可拓展为跨学科微项目并组织班级公开展示。';
  }

  return { quickDesign: quickPatch };
}

const stringifyDraftForAi = (draft: CourseDraft) => [
  `课程类型：${typeLabels[draft.courseType]}`,
  `录入模式：${modeLabels[draft.preferences.entryDifficulty]}`,
  `课程标题：${draft.basicInfo.title || '未填写'}`,
  `学科：${draft.basicInfo.subject || '未填写'}`,
  `年级：${draft.basicInfo.grade || '未填写'}`,
  `课时数：${draft.basicInfo.classHours || '未填写'}`,
  `课程概述：${draft.basicInfo.summary || '未填写'}`,
  `课程目标：${draft.basicInfo.objectives || '未填写'}`,
  `驱动问题：${draft.coreDesign.drivingQuestion || '未填写'}`,
  `真实情境：${draft.coreDesign.scenario || '未填写'}`,
  `最终产品：${draft.coreDesign.finalProduct || '未填写'}`,
  `里程碑：${draft.coreDesign.milestones || '未填写'}`,
  `核心任务：${draft.quickDesign.coreTask || '未填写'}`,
  `活动流程：${draft.quickDesign.activityFlow || '未填写'}`,
  `预期成果：${draft.quickDesign.expectedOutcome || '未填写'}`,
  `评价方式：${draft.quickDesign.assessment || '未填写'}`,
  `分层支持：${draft.quickDesign.supportPlan || '未填写'}`,
  `拓展任务：${draft.quickDesign.extension || '未填写'}`,
  `标准学科补充：${[
    draft.typedQuickDesign.standard.unitTopic,
    draft.typedQuickDesign.standard.keyKnowledge,
    draft.typedQuickDesign.standard.misconceptions,
    draft.typedQuickDesign.standard.practiceArrangement,
    draft.typedQuickDesign.standard.homeworkBridge,
  ].filter(Boolean).join('；') || '无'}`,
  `活动体验补充：${[
    draft.typedQuickDesign.activity.experienceTheme,
    draft.typedQuickDesign.activity.warmup,
    draft.typedQuickDesign.activity.challengeTask,
    draft.typedQuickDesign.activity.safetyNotice,
    draft.typedQuickDesign.activity.reflectionPrompt,
  ].filter(Boolean).join('；') || '无'}`,
  `社团课程补充：${[
    draft.typedQuickDesign.club.clubTopic,
    draft.typedQuickDesign.club.toolList,
    draft.typedQuickDesign.club.creationSprint,
    draft.typedQuickDesign.club.showcasePlan,
    draft.typedQuickDesign.club.operationPlan,
  ].filter(Boolean).join('；') || '无'}`,
  `已录入资源：${draft.resources.map((item) => `${item.name} / ${item.type} / ${item.url || '无链接'} / ${item.notes || '无备注'}`).join('；') || '无'}`,
].join('\n');

const extractJsonPayload = (value: string): AiCourseSynthesisPayload | null => {
  const cleaned = value.trim();
  const fenced = cleaned.match(/```json\s*([\s\S]+?)\s*```/i) || cleaned.match(/```\s*([\s\S]+?)\s*```/i);
  const source = (fenced?.[1] || cleaned).trim();
  const start = source.indexOf('{');
  const end = source.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;

  try {
    return JSON.parse(source.slice(start, end + 1)) as AiCourseSynthesisPayload;
  } catch {
    return null;
  }
};

const buildAiPreviewSystemPrompt = () => [
  '你是 Aike 教研中心的课程整合引擎。',
  '你的任务是：基于老师录入的课程信息，输出一版适合学生互动学习页的结构化整合方案。',
  '必须优先遵循“未来校园设计师”这套结构化课程骨架，但不要拘泥于固定模块名称。',
  '你需要根据课程主题、学科、年级、任务内容，重组更合适的模块名称、课时标题、课时目标、课程标准建议与资源入口。',
  '输出内容必须面向中小学课程使用场景，避免开发者语言。',
  '资源链接可以给出合适的官方平台、案例检索入口或主题检索链接。',
  '课程标准建议优先给出国家课程标准、上海项目化学习或课程实施相关依据。',
  '只输出 JSON，不要输出任何解释。',
  'JSON 结构必须为：{"summary":"...","module_titles":{"1":"..."},"lesson_titles":{"1":"..."},"lesson_objectives":{"1":"..."},"standards":[{"title":"...","source":"...","key_point":"...","url":"..."}],"resources":[{"title":"...","note":"...","url":"..."}]}',
  '模块标题最多 4 个，课时标题最多 8 个，课时目标最多 8 个，standards 最多 3 条，resources 最多 4 条。',
].join('\n');

const toAiEnhancement = (payload: AiCourseSynthesisPayload | null): {
  overrides: ReturnType<typeof createEmptyTemplateOverrides>;
  enhancement: TemplateGenerationEnhancement;
} => {
  const overrides = createEmptyTemplateOverrides();
  const enhancement: TemplateGenerationEnhancement = {};

  if (!payload) return { overrides, enhancement };

  if (payload.summary?.trim()) {
    enhancement.summary = payload.summary.trim();
  }

  Object.entries(payload.module_titles || {}).forEach(([key, value]) => {
    const index = Number(key);
    if (index > 0 && value?.trim()) overrides.moduleTitles[index] = value.trim();
  });

  Object.entries(payload.lesson_titles || {}).forEach(([key, value]) => {
    const index = Number(key);
    if (index > 0 && value?.trim()) overrides.lessonTitles[index] = value.trim();
  });

  Object.entries(payload.lesson_objectives || {}).forEach(([key, value]) => {
    const index = Number(key);
    if (index > 0 && value?.trim()) overrides.lessonObjectives[index] = value.trim();
  });

  const standards: StandardReference[] = (payload.standards || [])
    .filter((item) => item.title?.trim() && item.key_point?.trim() && item.url?.trim())
    .slice(0, 3)
    .map((item, index) => ({
      id: `ai-standard-${index + 1}`,
      title: item.title.trim(),
      source: item.source?.trim() || 'AI整合建议',
      keyPoint: item.key_point.trim(),
      url: item.url.trim(),
    }));

  if (standards.length) enhancement.standards = standards;

  const resources = (payload.resources || [])
    .filter((item) => item.title?.trim() && item.url?.trim())
    .slice(0, 4)
    .map((item) => ({
      title: item.title.trim(),
      note: item.note?.trim() || 'AI整合建议资源',
      url: item.url.trim(),
    }));

  if (resources.length) enhancement.extraResources = resources;

  return { overrides, enhancement };
};

export default function PreviewPage({
  displayMode = 'author',
  user,
  progressStore,
  setProgressStore,
  submissionsStore,
  setSubmissionsStore,
}: {
  displayMode?: 'author' | 'published';
  user?: User;
  progressStore?: LearningProgressStore;
  setProgressStore?: React.Dispatch<React.SetStateAction<LearningProgressStore>>;
  submissionsStore?: SubmissionsStore;
  setSubmissionsStore?: React.Dispatch<React.SetStateAction<SubmissionsStore>>;
}) {
  const { viewer, closeViewer, handleExternalLinkCapture } = useInPageExternalViewer();
  const handleGoHome = () => {
    window.dispatchEvent(new CustomEvent('futureide:course-creator-home-request'));
  };

  const {
    draft,
    activeTopicId,
    updateBasicInfo,
    updateCoreDesign,
    updateQuickDesign,
    updatePreferences,
    markPublished,
  } = useCourseDraft();

  const [input, setInput] = React.useState('');
  const [overrides, setOverrides] = React.useState(createEmptyTemplateOverrides);
  const [autoOverrides, setAutoOverrides] = React.useState(createEmptyTemplateOverrides);
  const [autoEnhancement, setAutoEnhancement] = React.useState<TemplateGenerationEnhancement>({});
  const [isSynthesizing, setIsSynthesizing] = React.useState(false);
  const [lastSynthesisKey, setLastSynthesisKey] = React.useState('');
  const synthesisPendingKeyRef = React.useRef('');
  const [activeModuleId, setActiveModuleId] = React.useState('');
  const [activeLessonId, setActiveLessonId] = React.useState('');
  const [expandedLessons, setExpandedLessons] = React.useState<Record<string, boolean>>({});
  const [expandedKnowledge, setExpandedKnowledge] = React.useState<Record<string, boolean>>({});
  const [checklistState, setChecklistState] = React.useState<Record<string, boolean[]>>({});
  const [qaAnswers, setQaAnswers] = React.useState<Record<string, number>>({});
  const [worksheetDrafts, setWorksheetDrafts] = React.useState<Record<string, string[]>>({});
  const [homeworkDrafts, setHomeworkDrafts] = React.useState<Record<string, string>>({});
  const [homeworkPhotos, setHomeworkPhotos] = React.useState<Record<string, string[]>>({});
  const [annotationDrafts, setAnnotationDrafts] = React.useState<Record<string, AnnotationDraft>>({});
  const [canvasDrafts, setCanvasDrafts] = React.useState<Record<string, CanvasDraft>>({});
  const [promptBuilderDrafts, setPromptBuilderDrafts] = React.useState<Record<string, PromptBuilderDraft>>({});
  const [canvasIdeaSeeds, setCanvasIdeaSeeds] = React.useState<Record<string, number>>({});
  const [practiceSaved, setPracticeSaved] = React.useState<Record<string, boolean>>({});
  const [submissionDrafts, setSubmissionDrafts] = React.useState<Record<string, string>>({});
  const [submissionUploads, setSubmissionUploads] = React.useState<Record<string, string[]>>({});
  const [submittedSegments, setSubmittedSegments] = React.useState<Record<string, boolean>>({});
  const [selectedKnowledgeImage, setSelectedKnowledgeImage] = React.useState<{ src: string; title: string } | null>(null);
  const [publishHint, setPublishHint] = React.useState('');
  const [isPublishing, setIsPublishing] = React.useState(false);
  const isPublishedView = displayMode === 'published';
  const currentUser = user ?? (
    readJson<User | null>('futureide_user_v2', null) ||
    readJson<User | null>('futureide_user_v1', null)
  );
  const publishedCourseId = React.useMemo(
    () => draft.integration.projectId.trim() || `course-topic-${activeTopicId}`,
    [activeTopicId, draft.integration.projectId],
  );
  const existingPublishedCourse = React.useMemo(
    () => getCourseById(publishedCourseId),
    [publishedCourseId, publishHint],
  );
  const publishedRuntimeKey = React.useMemo(
    () => `${PUBLISHED_RUNTIME_STORAGE_KEY}:${currentUser?.studentId || currentUser?.id || 'guest'}:${publishedCourseId}`,
    [currentUser?.id, currentUser?.studentId, publishedCourseId],
  );
  const isVisibilityLocked = existingPublishedCourse?.status === 'published';
  const canAdminOverridePublishedCourse = currentUser?.role === UserRole.ADMIN;
  const isPublishedCourseImmutable = isVisibilityLocked && !canAdminOverridePublishedCourse;
  const [publishVisibility, setPublishVisibility] = React.useState<CourseVisibility>(CourseVisibility.SCHOOL);
  const [showVisibilityMenu, setShowVisibilityMenu] = React.useState(false);
  const visibilityMenuRef = React.useRef<HTMLDivElement | null>(null);

  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: 'ai-1',
      role: 'ai',
      text: '这里是学生会看到的课程预览。你可以继续告诉我：哪里太难、哪里字太多、哪一段想换成更简单的互动。',
    },
    {
      id: 'ai-2',
      role: 'ai',
      text: '例如可以说：第二次活动改成画板 / 把学习单再缩短一点 / 低年级再简单一些。',
    },
  ]);

  const effectiveOverrides = React.useMemo(
    () => ({
      moduleTitles: { ...autoOverrides.moduleTitles, ...overrides.moduleTitles },
      lessonTitles: { ...autoOverrides.lessonTitles, ...overrides.lessonTitles },
      lessonObjectives: { ...autoOverrides.lessonObjectives, ...overrides.lessonObjectives },
    }),
    [autoOverrides, overrides],
  );

  const synthesisFingerprint = React.useMemo(
    () => JSON.stringify({
      courseType: draft.courseType,
      mode: draft.preferences.entryDifficulty,
      basicInfo: draft.basicInfo,
      coreDesign: draft.coreDesign,
      quickDesign: draft.quickDesign,
      typedQuickDesign: draft.typedQuickDesign,
      resources: draft.resources,
    }),
    [draft],
  );

  const template = React.useMemo(
    () => buildCourseWaterfallTemplate(draft, effectiveOverrides, autoEnhancement),
    [draft, effectiveOverrides, autoEnhancement],
  );

  const moduleIdKey = React.useMemo(() => template.modules.map((module) => module.id).join('|'), [template]);
  const lessonFlow = React.useMemo(
    () => template.modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson }))),
    [template],
  );
  const publishedCourseConfig = React.useMemo(
    () => (isPublishedView ? (existingPublishedCourse ?? getCourseById(publishedCourseId)) : null),
    [existingPublishedCourse, isPublishedView, publishedCourseId],
  );
  const publishedLessonPositions = React.useMemo(() => {
    if (!publishedCourseConfig?.weeks?.length) return new Map<string, { week: number; lesson: number }>();

    const flatCourseLessons = publishedCourseConfig.weeks.flatMap((week) =>
      week.lessons.map((lesson, lessonIndex) => ({
        week: week.weekNumber,
        lesson: lessonIndex + 1,
        title: lesson.title,
      })),
    );

    return new Map(
      lessonFlow.map(({ lesson }, index) => [
        lesson.id,
        flatCourseLessons[index]
          ? { week: flatCourseLessons[index].week, lesson: flatCourseLessons[index].lesson }
          : { week: 1, lesson: index + 1 },
      ]),
    );
  }, [lessonFlow, publishedCourseConfig]);

  React.useEffect(() => {
    if (!template.modules.length) return;
    const found = template.modules.some((module) => module.id === activeModuleId);
    if (!found) setActiveModuleId(template.modules[0].id);
  }, [moduleIdKey, template.modules, activeModuleId]);

  const activeModule = React.useMemo(
    () => template.modules.find((module) => module.id === activeModuleId) ?? template.modules[0] ?? null,
    [template, activeModuleId],
  );
  const activeLessons = activeModule?.lessons ?? [];
  const activeLesson = React.useMemo(
    () => activeLessons.find((lesson) => lesson.id === activeLessonId) ?? activeLessons[0] ?? null,
    [activeLessons, activeLessonId],
  );
  const activeLessonIndex = React.useMemo(
    () => (activeLesson ? activeLessons.findIndex((lesson) => lesson.id === activeLesson.id) : -1),
    [activeLesson, activeLessons],
  );

  const visualTheme = React.useMemo(() => detectKidVisualTheme(draft), [draft]);
  const isFoodTheme = visualTheme.id === 'food';
  const isActivityTheme = visualTheme.id === 'activity';
  const isPlayfulTheme = isFoodTheme || isActivityTheme;

  React.useEffect(() => {
    if (isVisibilityLocked && existingPublishedCourse) {
      setPublishVisibility(existingPublishedCourse.visibility);
      return;
    }

    if (existingPublishedCourse?.visibility && existingPublishedCourse.visibility !== CourseVisibility.DRAFT) {
      setPublishVisibility(existingPublishedCourse.visibility);
      return;
    }

    setPublishVisibility(CourseVisibility.SCHOOL);
  }, [existingPublishedCourse, isVisibilityLocked]);

  React.useEffect(() => {
    if (!showVisibilityMenu) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!visibilityMenuRef.current?.contains(event.target as Node)) {
        setShowVisibilityMenu(false);
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
    };
  }, [showVisibilityMenu]);

  React.useEffect(() => {
    if (!selectedKnowledgeImage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedKnowledgeImage(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedKnowledgeImage]);

  React.useEffect(() => {
    if (!isPublishedView) return;

    const runtimeState = readJson<PublishedRuntimeState>(publishedRuntimeKey, emptyPublishedRuntimeState());
    const storedSubmissions = submissionsStore?.projects?.[publishedCourseId] ?? {};
    const restoredWorksheetDrafts = { ...(runtimeState.worksheetDrafts ?? {}) };
    const restoredHomeworkDrafts = { ...(runtimeState.homeworkDrafts ?? {}) };
    const restoredAnnotationDrafts = { ...(runtimeState.annotationDrafts ?? {}) };
    const restoredCanvasDrafts = { ...(runtimeState.canvasDrafts ?? {}) };
    const restoredPromptBuilderDrafts = { ...(runtimeState.promptBuilderDrafts ?? {}) };
    const restoredSubmissionDrafts = { ...(runtimeState.submissionDrafts ?? {}) };
    const restoredSubmissionUploads = { ...(runtimeState.submissionUploads ?? {}) };
    const restoredSubmittedSegments = { ...(runtimeState.submittedSegments ?? {}) };

    Object.entries(storedSubmissions).forEach(([key, value]) => {
      const match = key.match(/^\d+\.\d+\.([^.]+)\.(worksheet|homework|annotate|canvas|prompt_builder|submission|submission_files)$/);
      if (!match) return;
      const segmentId = match[1];
      const fieldType = match[2];
      const textValue = String(value ?? '');

      if (fieldType === 'worksheet') {
        restoredWorksheetDrafts[segmentId] = textValue.split('\n');
      } else if (fieldType === 'homework') {
        restoredHomeworkDrafts[segmentId] = textValue;
      } else if (fieldType === 'annotate') {
        restoredAnnotationDrafts[segmentId] = {
          imageName: restoredAnnotationDrafts[segmentId]?.imageName ?? '',
          imageSrc: restoredAnnotationDrafts[segmentId]?.imageSrc ?? '',
          note: textValue,
          strokes: restoredAnnotationDrafts[segmentId]?.strokes ?? [],
        };
      } else if (fieldType === 'canvas') {
        restoredCanvasDrafts[segmentId] = {
          note: textValue,
          strokes: restoredCanvasDrafts[segmentId]?.strokes ?? [],
        };
      } else if (fieldType === 'prompt_builder') {
        try {
          const parsed = JSON.parse(textValue) as PromptBuilderDraft;
          restoredPromptBuilderDrafts[segmentId] = {
            selections: parsed?.selections ?? {},
            note: parsed?.note ?? '',
          };
        } catch {
          restoredPromptBuilderDrafts[segmentId] = {
            selections: {},
            note: textValue,
          };
        }
      } else if (fieldType === 'submission') {
        restoredSubmissionDrafts[segmentId] = textValue;
        restoredSubmittedSegments[segmentId] = true;
      } else if (fieldType === 'submission_files') {
        restoredSubmissionUploads[segmentId] = textValue.split('\n').map((item) => item.trim()).filter(Boolean);
        restoredSubmittedSegments[segmentId] = true;
      }
    });

    setWorksheetDrafts(restoredWorksheetDrafts);
    setHomeworkDrafts(restoredHomeworkDrafts);
    setHomeworkPhotos(runtimeState.homeworkPhotos ?? {});
    setAnnotationDrafts(restoredAnnotationDrafts);
    setCanvasDrafts(restoredCanvasDrafts);
    setPromptBuilderDrafts(restoredPromptBuilderDrafts);
    setPracticeSaved(runtimeState.practiceSaved ?? {});
    setSubmissionDrafts(restoredSubmissionDrafts);
    setSubmissionUploads(restoredSubmissionUploads);
    setSubmittedSegments(restoredSubmittedSegments);
    setQaAnswers(runtimeState.qaAnswers ?? {});
    setChecklistState(runtimeState.checklistState ?? {});
  }, [isPublishedView, publishedCourseId, publishedRuntimeKey, submissionsStore]);

  React.useEffect(() => {
    if (!isPublishedView || !publishedCourseConfig || !currentUser) return;

    let cancelled = false;
    const userId = currentUser.studentId?.trim() || currentUser.id;

    const hydratePublishedLearningData = async () => {
      const [remoteProgressResult, remoteSubmissionsResult] = await Promise.allSettled([
        fetchProjectProgress(userId, publishedCourseConfig.id),
        fetchProjectSubmissions(userId, publishedCourseConfig.id),
      ]);

      if (!cancelled && remoteProgressResult.status === 'fulfilled' && setProgressStore) {
        const remoteProgress = remoteProgressResult.value as LearningProgressStore['projects'][string];
        if (Object.keys(remoteProgress?.weeks ?? {}).length > 0) {
          setProgressStore((prev) => ({
            ...prev,
            projects: {
              ...prev.projects,
              [publishedCourseConfig.id]: remoteProgress,
            },
          }));
        }
      }

      if (!cancelled && remoteSubmissionsResult.status === 'fulfilled' && setSubmissionsStore) {
        const remoteSubmissions = remoteSubmissionsResult.value as Record<string, string>;
        if (Object.keys(remoteSubmissions).length > 0) {
          setSubmissionsStore((prev) => ({
            ...prev,
            projects: {
              ...prev.projects,
              [publishedCourseConfig.id]: {
                ...(prev.projects[publishedCourseConfig.id] ?? {}),
                ...remoteSubmissions,
              },
            },
          }));
        }
      }
    };

    void hydratePublishedLearningData();

    return () => {
      cancelled = true;
    };
  }, [currentUser, isPublishedView, publishedCourseConfig, setProgressStore, setSubmissionsStore]);

  React.useEffect(() => {
    if (!activeLessons.length) {
      setActiveLessonId('');
      return;
    }
    const found = activeLessons.some((lesson) => lesson.id === activeLessonId);
    if (!found) setActiveLessonId(activeLessons[0].id);
  }, [activeLessonId, activeLessons]);

  React.useEffect(() => {
    if (!activeLesson) return;
    setExpandedLessons((prev) => (prev[activeLesson.id] ? prev : { ...prev, [activeLesson.id]: true }));
  }, [activeLesson]);

  React.useEffect(() => {
    let cancelled = false;

    const shouldRun = synthesisFingerprint !== lastSynthesisKey
      && synthesisPendingKeyRef.current !== synthesisFingerprint
      && (
        draft.basicInfo.title.trim()
        || draft.basicInfo.summary.trim()
        || draft.coreDesign.drivingQuestion.trim()
        || draft.quickDesign.coreTask.trim()
      );

    if (!shouldRun) return;

    const run = async () => {
      synthesisPendingKeyRef.current = synthesisFingerprint;
      setIsSynthesizing(true);

      try {
        const response = await requestIDETextChat({
          projectId: draft.integration.projectId || `course-preview-${draft.basicInfo.title.trim() || draft.courseType}`,
          stage: 'engineering',
          systemPrompt: buildAiPreviewSystemPrompt(),
          messages: [
            {
              role: 'user',
              text: `请根据以下课程录入内容，输出结构化课程整合 JSON：\n${stringifyDraftForAi(draft)}`,
            },
          ],
        });

        if (cancelled) return;

        const payload = extractJsonPayload(response.text);
        const { overrides: nextAutoOverrides, enhancement } = toAiEnhancement(payload);

        setAutoOverrides(nextAutoOverrides);
        setAutoEnhancement(enhancement);
        setLastSynthesisKey(synthesisFingerprint);
        setMessages((prev) => {
          const filtered = prev.filter((item) => item.id !== 'ai-auto-synthesis');
          return [
            ...filtered,
            {
              id: 'ai-auto-synthesis',
              role: 'ai',
              text: '已根据录入内容完成一轮 AI 课程整合，模块命名、课时目标、课程标准和资源入口已刷新。',
            },
          ];
        });
      } catch (error) {
        if (cancelled) return;
        console.error('Preview synthesis error:', error);
        setAutoOverrides(createEmptyTemplateOverrides());
        setAutoEnhancement({});
        setLastSynthesisKey(synthesisFingerprint);
      } finally {
        synthesisPendingKeyRef.current = '';
        if (!cancelled) setIsSynthesizing(false);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [draft, lastSynthesisKey, synthesisFingerprint]);

  const resolveSegmentQa = (segment: SegmentView) => {
    if (segment.practiceCard?.mode === 'game' && segment.practiceCard.game) {
      return segment.practiceCard.game;
    }
    return segment.qa;
  };

  const isPracticeDone = React.useCallback((segment: SegmentView) => {
    const practice = segment.practiceCard;
    if (!practice) return false;

    if (practice.mode === 'worksheet') {
      const prompts = practice.worksheetPrompts ?? [];
      const answers = worksheetDrafts[segment.id] ?? [];
      return prompts.length > 0 && prompts.every((_, index) => (answers[index] ?? '').trim().length > 0);
    }

    if (practice.mode === 'game') {
      return qaAnswers[segment.id] !== undefined;
    }

    if (practice.mode === 'homework') {
      const text = (homeworkDrafts[segment.id] ?? '').trim();
      const photos = homeworkPhotos[segment.id] ?? [];
      if (!practice.homework?.requirePhoto) return text.length > 0;
      return text.length > 0 && photos.length > 0;
    }

    if (practice.mode === 'annotate' && practice.annotate) {
      const draft = annotationDrafts[segment.id];
      const requireImage = practice.annotate.requireImage ?? true;
      const requireText = practice.annotate.requireText ?? true;
      const minStrokes = practice.annotate.minStrokes ?? 1;
      const hasImage = requireImage ? Boolean(draft?.imageSrc) : true;
      const hasText = requireText ? Boolean(draft?.note?.trim()) : true;
      const strokeCount = draft?.strokes?.length ?? 0;
      return hasImage && hasText && strokeCount >= minStrokes;
    }

    if (practice.mode === 'canvas') {
      const draft = canvasDrafts[segment.id];
      const strokeCount = draft?.strokes?.reduce((total, stroke) => total + stroke.length, 0) ?? 0;
      return strokeCount > 0 && Boolean(draft?.note?.trim());
    }

    if (practice.mode === 'prompt_builder' && practice.promptBuilder) {
      return isPromptBuilderComplete(practice.promptBuilder, promptBuilderDrafts[segment.id]);
    }

    return false;
  }, [annotationDrafts, canvasDrafts, homeworkDrafts, homeworkPhotos, promptBuilderDrafts, qaAnswers, worksheetDrafts]);

  const getLessonProgress = (lesson: WaterfallLesson) => {
    let total = 0;
    let done = 0;

    lesson.segments.forEach((segment) => {
      if (segment.practiceCard) {
        total += 1;
        if (isPracticeDone(segment)) done += 1;
      }

      if (segment.checklist && !segment.practiceCard) {
        total += 1;
        const current = checklistState[segment.id] ?? [];
        if (segment.checklist.items.length > 0 && current.length === segment.checklist.items.length && current.every(Boolean)) {
          done += 1;
        }
      }

      if (segment.qa && !segment.practiceCard) {
        total += 1;
        if (qaAnswers[segment.id] !== undefined) done += 1;
      }

      if (segment.submission) {
        total += 1;
        if (submittedSegments[segment.id]) done += 1;
      }
    });

    return {
      total,
      done,
      ratio: total > 0 ? done / total : 1,
    };
  };

  const getModuleProgress = (module: WaterfallModule) => {
    const lessons = module.lessons.map((lesson) => getLessonProgress(lesson));
    const total = lessons.reduce((sum, item) => sum + item.total, 0);
    const done = lessons.reduce((sum, item) => sum + item.done, 0);
    return {
      total,
      done,
      ratio: total > 0 ? done / total : 0,
    };
  };

  const quizStats = React.useMemo(() => {
    let total = 0;
    let answered = 0;
    let correct = 0;
    template.modules.forEach((module) => {
      module.lessons.forEach((lesson) => {
        lesson.segments.forEach((segment) => {
          const quiz = resolveSegmentQa(segment);
          if (!quiz) return;
          total += 1;
          const picked = qaAnswers[segment.id];
          if (picked === undefined) return;
          answered += 1;
          if (picked === quiz.answerIndex) correct += 1;
        });
      });
    });
    return { total, answered, correct };
  }, [template, qaAnswers]);

  const submissionStats = React.useMemo(() => {
    let total = 0;
    let submitted = 0;
    template.modules.forEach((module) => {
      module.lessons.forEach((lesson) => {
        lesson.segments.forEach((segment) => {
          if (!segment.submission) return;
          total += 1;
          if (submittedSegments[segment.id]) submitted += 1;
        });
      });
    });
    return { total, submitted };
  }, [template, submittedSegments]);

  React.useEffect(() => {
    if (!isPublishedView) return;

    writeJson(publishedRuntimeKey, {
      worksheetDrafts,
      homeworkDrafts,
      homeworkPhotos,
      annotationDrafts,
      canvasDrafts,
      promptBuilderDrafts,
      practiceSaved,
      submissionDrafts,
      submissionUploads,
      submittedSegments,
      qaAnswers,
      checklistState,
    } satisfies PublishedRuntimeState);
  }, [
    annotationDrafts,
    canvasDrafts,
    checklistState,
    promptBuilderDrafts,
    homeworkDrafts,
    homeworkPhotos,
    isPublishedView,
    practiceSaved,
    publishedRuntimeKey,
    qaAnswers,
    submissionDrafts,
    submissionUploads,
    submittedSegments,
    worksheetDrafts,
  ]);

  const publishedProgressSnapshot = React.useMemo(() => {
    if (!isPublishedView || !publishedCourseConfig) return null;

    const weeks: Record<string, { lessonsCompleted: number[] }> = {};
    template.modules.forEach((module) => {
      module.lessons.forEach((lesson) => {
        const position = publishedLessonPositions.get(lesson.id);
        if (!position) return;
        const lessonProgress = getLessonProgress(lesson);
        if (lessonProgress.ratio < 1) return;
        const weekKey = String(position.week);
        const current = weeks[weekKey]?.lessonsCompleted ?? [];
        if (!current.includes(position.lesson)) {
          weeks[weekKey] = {
            lessonsCompleted: [...current, position.lesson].sort((a, b) => a - b),
          };
        }
      });
    });

    return { weeks };
  }, [getLessonProgress, isPublishedView, publishedCourseConfig, publishedLessonPositions, template.modules]);

  const publishedSubmissionsSnapshot = React.useMemo(() => {
    if (!isPublishedView || !publishedCourseConfig) return null;

    const nextEntries: Record<string, string> = {};
    template.modules.forEach((module) => {
      module.lessons.forEach((lesson) => {
        const position = publishedLessonPositions.get(lesson.id);
        if (!position) return;

        lesson.segments.forEach((segment) => {
          const keyPrefix = `${position.week}.${position.lesson}.${segment.id}`;
          const worksheetText = (worksheetDrafts[segment.id] ?? []).map((item) => item.trim()).filter(Boolean).join('\n');
          const homeworkText = (homeworkDrafts[segment.id] ?? '').trim();
          const annotateText = annotationDrafts[segment.id]?.note?.trim() ?? '';
          const canvasText = canvasDrafts[segment.id]?.note?.trim() ?? '';
          const promptBuilderText = promptBuilderDrafts[segment.id]
            ? JSON.stringify(promptBuilderDrafts[segment.id])
            : '';
          const submissionText = (submissionDrafts[segment.id] ?? '').trim();
          const submissionFilesText = (submissionUploads[segment.id] ?? []).map((item) => item.trim()).filter(Boolean).join('\n');

          if (worksheetText) nextEntries[`${keyPrefix}.worksheet`] = worksheetText;
          if (homeworkText) nextEntries[`${keyPrefix}.homework`] = homeworkText;
          if (annotateText) nextEntries[`${keyPrefix}.annotate`] = annotateText;
          if (canvasText) nextEntries[`${keyPrefix}.canvas`] = canvasText;
          if (promptBuilderText) nextEntries[`${keyPrefix}.prompt_builder`] = promptBuilderText;
          if (submissionText) nextEntries[`${keyPrefix}.submission`] = submissionText;
          if (submissionFilesText) nextEntries[`${keyPrefix}.submission_files`] = submissionFilesText;
        });
      });
    });

    return nextEntries;
  }, [
    annotationDrafts,
    canvasDrafts,
    homeworkDrafts,
    isPublishedView,
    promptBuilderDrafts,
    publishedCourseConfig,
    publishedLessonPositions,
    submissionDrafts,
    submissionUploads,
    template.modules,
    worksheetDrafts,
  ]);

  React.useEffect(() => {
    if (!isPublishedView || !publishedCourseConfig || !currentUser || !publishedProgressSnapshot || !setProgressStore) return;

    setProgressStore((prev) => {
      const prevProject = prev.projects[publishedCourseConfig.id];
      const nextProject = publishedProgressSnapshot;
      if (JSON.stringify(prevProject ?? { weeks: {} }) === JSON.stringify(nextProject)) {
        return prev;
      }
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [publishedCourseConfig.id]: nextProject,
        },
      };
    });

    const timeoutId = window.setTimeout(() => {
      saveProjectProgress(currentUser.studentId?.trim() || currentUser.id, publishedCourseConfig.id, publishedProgressSnapshot).catch(() => undefined);
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [currentUser, isPublishedView, publishedCourseConfig, publishedProgressSnapshot, setProgressStore]);

  React.useEffect(() => {
    if (!isPublishedView || !publishedCourseConfig || !currentUser || !publishedSubmissionsSnapshot || !setSubmissionsStore) return;

    setSubmissionsStore((prev) => {
      const prevProject = prev.projects[publishedCourseConfig.id] ?? {};
      const same = JSON.stringify(prevProject) === JSON.stringify(publishedSubmissionsSnapshot);
      if (same) return prev;
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [publishedCourseConfig.id]: publishedSubmissionsSnapshot,
        },
      };
    });

    const timeoutId = window.setTimeout(() => {
      saveProjectSubmissions(
        currentUser.studentId?.trim() || currentUser.id,
        publishedCourseConfig.id,
        publishedSubmissionsSnapshot,
      ).catch(() => undefined);
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [currentUser, isPublishedView, publishedCourseConfig, publishedSubmissionsSnapshot, setSubmissionsStore]);

  const applyPatches = (patches: DraftPatches) => {
    if (patches.preferences) updatePreferences(patches.preferences);
    if (patches.basicInfo) updateBasicInfo(patches.basicInfo);
    if (patches.coreDesign) updateCoreDesign(patches.coreDesign);
    if (patches.quickDesign) updateQuickDesign(patches.quickDesign);
  };

  const processInstruction = (content: string): InstructionResult => {
    const cmd = content.trim();
    const lower = cmd.toLowerCase();
    let patches: DraftPatches = {};

    const titleMatch = cmd.match(/改标题[:：]\s*(.+)$/);
    const dqMatch = cmd.match(/改驱动问题[:：]\s*(.+)$/);
    const taskMatch = cmd.match(/改核心任务[:：]\s*(.+)$/);
    const flowMatch = cmd.match(/改活动流程[:：]\s*(.+)$/);
    const outcomeMatch = cmd.match(/改预期成果[:：]\s*(.+)$/);
    const evalMatch = cmd.match(/改评价[:：]\s*(.+)$/);
    const supportMatch = cmd.match(/改分层[:：]\s*(.+)$/);
    const extMatch = cmd.match(/改拓展[:：]\s*(.+)$/);

    const moduleTitleMatch = cmd.match(/改模块\s*(\d+)\s*标题[:：]\s*(.+)$/);
    const lessonTitleMatch = cmd.match(/改课时\s*(\d+)\s*(?:标题|主题)[:：]\s*(.+)$/);
    const lessonObjectiveMatch = cmd.match(/改课时\s*(\d+)\s*目标[:：]\s*(.+)$/);

    if (/清除自定义|重置模板/.test(cmd)) {
      return { reply: '已重置模块与课时自定义命名。', patches: {}, resetOverrides: true };
    }

    if (moduleTitleMatch) {
      return {
        reply: `已更新模块 ${moduleTitleMatch[1]} 标题。`,
        patches: {},
        overridePatch: {
          moduleTitles: { [Number(moduleTitleMatch[1])]: moduleTitleMatch[2].trim() },
        },
      };
    }

    if (lessonTitleMatch) {
      return {
        reply: `已更新课时 ${lessonTitleMatch[1]} 标题。`,
        patches: {},
        overridePatch: {
          lessonTitles: { [Number(lessonTitleMatch[1])]: lessonTitleMatch[2].trim() },
        },
      };
    }

    if (lessonObjectiveMatch) {
      return {
        reply: `已更新课时 ${lessonObjectiveMatch[1]} 的最小模板目标。`,
        patches: {},
        overridePatch: {
          lessonObjectives: { [Number(lessonObjectiveMatch[1])]: lessonObjectiveMatch[2].trim() },
        },
      };
    }

    if (titleMatch) {
      patches.basicInfo = { title: titleMatch[1].trim() };
      return { reply: '已更新课程标题，并刷新学生展示页。', patches };
    }
    if (dqMatch) {
      patches.coreDesign = { drivingQuestion: dqMatch[1].trim() };
      return { reply: '已更新驱动问题。', patches };
    }
    if (taskMatch) {
      patches.quickDesign = { coreTask: taskMatch[1].trim() };
      return { reply: '已更新核心任务。', patches };
    }
    if (flowMatch) {
      patches.quickDesign = { activityFlow: flowMatch[1].trim() };
      return { reply: '已更新活动流程。', patches };
    }
    if (outcomeMatch) {
      patches.quickDesign = { expectedOutcome: outcomeMatch[1].trim() };
      return { reply: '已更新预期成果。', patches };
    }
    if (evalMatch) {
      patches.quickDesign = { assessment: evalMatch[1].trim() };
      return { reply: '已更新评价方式。', patches };
    }
    if (supportMatch) {
      patches.quickDesign = { supportPlan: supportMatch[1].trim() };
      return { reply: '已更新分层支持方案。', patches };
    }
    if (extMatch) {
      patches.quickDesign = { extension: extMatch[1].trim() };
      return { reply: '已更新拓展任务。', patches };
    }

    if (/一键补全|自动补全|生成课程|生成预览/.test(cmd)) {
      patches = buildAutoPatches(draft);
      return { reply: '已完成一键补全，并刷新互动学习页。', patches };
    }

    if (/更简洁|太长|简短/.test(cmd)) {
      if (draft.courseType === 'pbl') {
        patches.coreDesign = {
          drivingQuestion: simplifyText(draft.coreDesign.drivingQuestion, '我们如何通过本课程解决一个真实问题？'),
          scenario: simplifyText(draft.coreDesign.scenario, '围绕真实场景开展任务，重在实践与表达。'),
          milestones: simplifyText(draft.coreDesign.milestones, '导入；实践；展示'),
        };
      } else {
        patches.quickDesign = {
          coreTask: simplifyText(draft.quickDesign.coreTask, '完成一个可展示的学习任务。'),
          activityFlow: simplifyText(draft.quickDesign.activityFlow, '导入；实践；展示'),
          expectedOutcome: simplifyText(draft.quickDesign.expectedOutcome, '学生完成任务并表达思路。'),
        };
      }
      return { reply: '已压缩为简洁表达。', patches };
    }

    if (/更详细|展开|丰富/.test(cmd)) {
      if (draft.courseType === 'pbl') {
        patches.coreDesign = {
          scenario: expandText(
            draft.coreDesign.scenario,
            '可加入调研、分工协作与阶段复盘，确保过程证据可追溯。',
          ),
          milestones: expandText(
            draft.coreDesign.milestones,
            '建议每个里程碑都配一个可观测成果。',
          ),
        };
      } else {
        patches.quickDesign = {
          activityFlow: expandText(
            draft.quickDesign.activityFlow,
            '建议加入中途反馈点与时间提醒。',
          ),
          expectedOutcome: expandText(
            draft.quickDesign.expectedOutcome,
            '同时关注知识掌握、过程参与与成果表达。',
          ),
        };
      }
      return { reply: '已扩展为详细版本。', patches };
    }

    if (lower.includes('轻量')) {
      patches.preferences = { entryDifficulty: 'easy' };
      return { reply: '已切换到轻量录入模式。', patches };
    }
    if (lower.includes('标准')) {
      patches.preferences = { entryDifficulty: 'normal' };
      return { reply: '已切换到标准录入模式。', patches };
    }
    if (lower.includes('进阶')) {
      patches.preferences = { entryDifficulty: 'advanced' };
      return { reply: '已切换到进阶录入模式。', patches };
    }

    return {
      reply: '已记录。你可以继续改模块名、课时名或课时目标。',
      patches: {},
    };
  };

  const handleInstruction = (content: string) => {
    if (!content.trim()) return;
    const next = [...messages, { id: `user-${Date.now()}`, role: 'user', text: content } as ChatMessage];
    const { reply, patches, overridePatch, resetOverrides } = processInstruction(content);
    const draftAfter = mergeDraftWithPatches(draft, patches);
    const nextManualOverrides = resetOverrides
      ? createEmptyTemplateOverrides()
      : overridePatch
        ? mergeTemplateOverrides(overrides, overridePatch)
        : overrides;
    const mergedPreviewOverrides = {
      moduleTitles: { ...autoOverrides.moduleTitles, ...nextManualOverrides.moduleTitles },
      lessonTitles: { ...autoOverrides.lessonTitles, ...nextManualOverrides.lessonTitles },
      lessonObjectives: { ...autoOverrides.lessonObjectives, ...nextManualOverrides.lessonObjectives },
    };

    if (resetOverrides) {
      setOverrides(createEmptyTemplateOverrides());
    } else if (overridePatch) {
      setOverrides((prev) => mergeTemplateOverrides(prev, overridePatch));
    }

    applyPatches(patches);
    const expectedModuleCount = buildCourseWaterfallTemplate(
      draftAfter,
      mergedPreviewOverrides,
      autoEnhancement,
    ).modules.length;

    setMessages([
      ...next,
      {
        id: `ai-${Date.now()}`,
        role: 'ai',
        text: `${reply} 当前共 ${expectedModuleCount} 个阶段模块。`,
      },
    ]);
    setInput('');
  };

  const handlePublishCourse = async () => {
    const courseTitle = draft.basicInfo.title.trim() || template.title;
    const existingCourse = getCourseById(publishedCourseId);
    if (existingCourse?.status === 'published' && currentUser?.role !== UserRole.ADMIN) {
      setPublishHint('该课程已发布，不能直接覆盖修改；如需调整，请先删除后重新发布。');
      return;
    }
    const nextVisibility = publishVisibility;
    const baseCourse = convertDraftToCourseConfig(
      {
        ...draft,
        integration: {
          ...draft.integration,
          projectId: publishedCourseId,
          userName: currentUser?.name || draft.integration.userName || existingCourse?.authorName || '未命名教师',
        },
      },
      template,
      currentUser?.id || currentUser?.studentId || existingCourse?.authorId || 'anonymous-user',
    );

    setIsPublishing(true);

    try {
      const publishedCourse = await publishCourse({
        ...existingCourse,
        ...baseCourse,
        id: publishedCourseId,
        title: courseTitle,
        description: draft.basicInfo.summary.trim() || template.summary,
        image: heroImage,
        author: currentUser?.name || existingCourse?.author || draft.integration.userName || '未命名教师',
        authorId: currentUser?.id || currentUser?.studentId || existingCourse?.authorId || 'anonymous-user',
        authorName: currentUser?.name || existingCourse?.authorName || draft.integration.userName || '未命名教师',
        schoolScope: existingCourse?.schoolScope || getUserSchoolScope(currentUser),
        visibility: nextVisibility,
        status: 'published',
        publishedAt: Date.now(),
        createdAt: existingCourse?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
        enrolledCount: existingCourse?.enrolledCount ?? 0,
        viewCount: existingCourse?.viewCount ?? 0,
        sourceTopicId: activeTopicId,
        sourceCourseType: draft.courseType,
        sourceViewPath: '/preview',
      });

      markPublished({ projectId: publishedCourse.id, projectTitle: courseTitle });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('futureide:courses-updated', {
            detail: { courseId: publishedCourse.id, title: courseTitle },
          }),
        );
      }
      if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
        window.parent.postMessage({
          type: 'futureide:course-published',
          payload: {
            projectId: publishedCourse.id,
            projectTitle: draft.integration.projectTitle || courseTitle,
            courseTitle,
          },
        }, '*');
      }
      const publishPrefix = publishedCourse.publishMode === 'local' ? '已保存到本机课程库' : '已发布到云端';
      setPublishHint(`${publishPrefix}：${courseTitle} · ${getCourseVisibilityLabel(nextVisibility)}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : '发布失败';
      setPublishHint(`发布未成功：${message}`);
    } finally {
      setIsPublishing(false);
    }
  };

  const heroImage = isFoodTheme
    ? foodHeroImage
    : isActivityTheme
      ? activityHeroImage
      : (template.heroImage || seedImage(courseHeroSeed[draft.courseType], 1600, 800));

  const rootThemeClass = isFoodTheme
    ? 'kid-theme-paper kid-theme-food'
    : isActivityTheme
      ? 'activity-theme-paper kid-theme-activity'
      : '';

  return (
    <>
    <div
      className={`${COURSE_CREATOR_THEME.pageClass} ${visualTheme.pageBgClass} ${rootThemeClass}`}
      onClickCapture={handleExternalLinkCapture}
    >
      {isPublishedView ? null : <Header themeColor="teal" onBack={handleGoHome} />}

      <main className={`mx-auto w-full flex-1 px-4 md:px-8 ${isPublishedView ? 'max-w-[1320px] py-6' : 'max-w-[1500px] py-8'}`}>
        {isPublishedView ? null : <StepIndicator currentStep={4} />}

        <div className={`grid grid-cols-1 gap-6 ${isPublishedView ? '' : 'xl:grid-cols-[minmax(300px,360px)_minmax(0,1fr)] xl:items-start'}`}>
          {isPublishedView ? null : (
          <aside className="xl:sticky xl:top-24 xl:self-start">
            <section className={`flex min-h-[560px] flex-col rounded-[2rem] border-4 border-steam-dark bg-white p-5 shadow-cartoon lg:min-h-[640px] xl:h-[calc(100vh-7.5rem)] xl:min-h-[calc(100vh-7.5rem)] xl:max-h-[calc(100vh-7.5rem)] xl:overflow-hidden ${isPlayfulTheme ? 'kid-panel' : ''}`}>
            <div className="mb-4">
              <h2 className={`text-xl font-black text-steam-dark flex items-center gap-2 ${isPlayfulTheme ? 'kid-section-title' : ''}`}>
                <span className="material-symbols-outlined text-[22px] text-steam-blue">chat</span>
                课程设计AI助手
              </h2>
              <p className="text-sm font-medium text-gray-500 mt-1">左侧微调设计，右侧实时生成学生端互动学习页。</p>
              {isSynthesizing ? (
                <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-steam-blue/10 px-3 py-1 text-xs font-black text-steam-blue">
                  <span className="size-2 rounded-full bg-steam-blue animate-pulse" />
                  正在根据录入内容整合课程结构...
                </div>
              ) : null}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto space-y-3 pr-1">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? (isPlayfulTheme ? 'kid-chat-user' : 'bg-primary-teal text-white')
                      : (isPlayfulTheme ? 'kid-chat-ai' : 'bg-slate-100 text-slate-700')
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleInstruction(input);
                  }}
                  placeholder="例如：改模块1标题：生态科考；改课时2目标：..."
                  className={`flex-1 h-11 px-4 rounded-2xl border-2 border-steam-dark/10 bg-white text-steam-dark outline-none focus:border-steam-blue ${isPlayfulTheme ? 'kid-input' : ''}`}
                />
                <button
                  onClick={() => handleInstruction(input)}
                  className={`px-4 h-11 rounded-2xl border-2 border-steam-dark bg-steam-yellow text-steam-dark font-black shadow-cartoon-sm hover:brightness-105 ${isPlayfulTheme ? 'kid-send-btn' : ''}`}
                >
                  发送
                </button>
              </div>
            </div>
            </section>
          </aside>
          )}

          <section className={`relative overflow-hidden rounded-[2rem] border-4 border-steam-dark p-5 md:p-6 shadow-cartoon ${visualTheme.previewShellClass} ${isPlayfulTheme ? 'kid-shell' : ''}`}>
            {isFoodTheme ? (
              <>
                <div className="pointer-events-none absolute -top-14 -right-14 h-40 w-40 rounded-full bg-[#118ab2]/30 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-14 -left-14 h-44 w-44 rounded-full bg-[#ef476f]/30 blur-2xl" />
                <div className="pointer-events-none absolute top-3 right-5 text-2xl kid-sticker rounded-full px-2 py-1">🍜</div>
                <div className="pointer-events-none absolute top-16 right-16 text-xl kid-sticker rounded-full px-2 py-1" style={{ animationDelay: '0.7s' }}>🍓</div>
              </>
            ) : isActivityTheme ? (
              <>
                <div className="pointer-events-none absolute -top-14 -right-14 h-44 w-44 rounded-full bg-emerald-300/35 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-14 -left-14 h-44 w-44 rounded-full bg-lime-300/30 blur-2xl" />
                <div className="pointer-events-none absolute top-3 right-5 text-2xl kid-sticker rounded-full px-2 py-1">🌿</div>
                <div className="pointer-events-none absolute top-16 right-16 text-xl kid-sticker rounded-full px-2 py-1" style={{ animationDelay: '0.7s' }}>🦆</div>
              </>
            ) : null}
            <div className="relative overflow-hidden rounded-2xl min-h-[220px]">
              <img
                src={heroImage}
                alt={template.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className={`absolute inset-0 ${visualTheme.heroOverlayClass}`} />
              <div className="relative z-10 p-5 md:p-6 text-white">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full backdrop-blur text-xs font-semibold ${visualTheme.heroBadgeClass} ${isPlayfulTheme ? 'kid-badge -rotate-1' : ''}`}>
                  <span className="material-symbols-outlined text-sm text-primary-teal">school</span>
                  学生互动学习页
                </div>
                <h2 className={`mt-3 text-2xl md:text-3xl font-bold leading-tight ${isPlayfulTheme ? 'kid-hero-title' : ''}`}>{template.title}</h2>
                <p className="mt-2 text-sm md:text-base text-white/90 max-w-3xl">{template.summary}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className={`px-2.5 py-1 rounded-md bg-white/20 ${isPlayfulTheme ? 'kid-chip' : ''}`}>{template.courseTypeLabel}</span>
                  <span className={`px-2.5 py-1 rounded-md bg-white/20 ${isPlayfulTheme ? 'kid-chip' : ''}`}>{template.difficultyLabel}</span>
                  <span className={`px-2.5 py-1 rounded-md bg-white/20 ${isPlayfulTheme ? 'kid-chip' : ''}`}>{lessonFlow.length} 课时</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
              <div className={`rounded-xl border p-3 ${visualTheme.statCardClass} ${isPlayfulTheme ? 'kid-card kid-highlight' : ''}`}>
                <div className="text-xs text-slate-500 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-primary-teal">quiz</span>
                  互动问答
                </div>
                <div className={`mt-1 text-lg font-bold text-slate-900 ${isPlayfulTheme ? 'kid-number' : ''}`}>{quizStats.answered}/{quizStats.total}</div>
                <div className="text-xs text-slate-500">已回答，正确 {quizStats.correct}</div>
              </div>
              <div className={`rounded-xl border p-3 ${visualTheme.statCardClass} ${isPlayfulTheme ? 'kid-card' : ''}`}>
                <div className="text-xs text-slate-500 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-primary-teal">upload</span>
                  学习提交
                </div>
                <div className={`mt-1 text-lg font-bold text-slate-900 ${isPlayfulTheme ? 'kid-number' : ''}`}>{submissionStats.submitted}/{submissionStats.total}</div>
                <div className="text-xs text-slate-500">已完成提交记录</div>
              </div>
              <div className={`rounded-xl border p-3 ${visualTheme.statCardClass} ${isPlayfulTheme ? 'kid-card' : ''}`}>
                <div className="text-xs text-slate-500 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-primary-teal">menu_book</span>
                  课程标准
                </div>
                <div className={`mt-1 text-lg font-bold text-slate-900 ${isPlayfulTheme ? 'kid-number' : ''}`}>{template.standards.length} 条</div>
                <div className="text-xs text-slate-500">已自动对齐</div>
              </div>
            </div>
            {visualTheme.helperText ? (
              <div className={`mt-3 rounded-xl border border-dashed border-slate-300/70 bg-white/70 px-3 py-2 text-xs text-slate-600 ${isPlayfulTheme ? 'kid-card kid-shimmer-strip' : ''}`}>
                {visualTheme.helperText}
              </div>
            ) : null}

            <div className="mt-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className={`text-base font-bold text-slate-900 flex items-center gap-1.5 ${isPlayfulTheme ? 'kid-section-title' : ''}`}>
                  <span className="material-symbols-outlined text-[18px] text-primary-teal">map</span>
                  阶段导航（横向）
                </h3>
                <span className="text-xs text-slate-500">点击切换阶段</span>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2">
                {template.modules.map((module, index) => {
                  const progress = getModuleProgress(module);
                  const selected = module.id === activeModule?.id;
                  const moduleImage = isFoodTheme
                    ? foodModuleImages[index % foodModuleImages.length]
                    : isActivityTheme
                      ? activityModuleImages[index % activityModuleImages.length]
                      : (module.image || seedImage(moduleImageSeed[draft.courseType][index] || `${draft.courseType}-module-${index + 1}`, 640, 360));
                  const moduleIcon = isActivityTheme
                    ? (module.icon || 'forest')
                    : ['travel_explore', 'inventory_2', 'campaign', 'emoji_events'][index % 4];

                  return (
                    <button
                      key={module.id}
                      type="button"
                      onClick={() => setActiveModuleId(module.id)}
                      className={`w-[220px] shrink-0 rounded-2xl border overflow-hidden text-left transition-all duration-300 sm:w-[250px] ${
                        isPlayfulTheme
                          ? `kid-module-card ${selected ? 'kid-module-card-active' : 'kid-module-card-idle'} ${index % 2 === 0 ? 'kid-tilt-left' : 'kid-tilt-right'}`
                          : ''
                      } ${
                        !isPlayfulTheme
                          ? selected
                            ? 'border-primary-teal shadow-lg shadow-primary-teal/20 -translate-y-0.5'
                            : 'border-slate-200 hover:border-primary-teal/40 hover:-translate-y-0.5'
                          : ''
                      }`}
                    >
                      <div className="relative h-28">
                        <img src={moduleImage} alt={module.title} className="absolute inset-0 w-full h-full object-cover" />
                        <div className="absolute left-2 top-2 rounded-full bg-white/90 px-1.5 py-1 text-primary-teal">
                          <span className="material-symbols-outlined text-[14px] leading-none">{moduleIcon}</span>
                        </div>
                        <div className="absolute right-2 top-2 rounded-full bg-white/92 px-2 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">
                          {module.lessons.length} 课时
                        </div>
                        <div className="absolute bottom-2 left-3">
                          <span className="inline-flex rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">
                            {module.phase}
                          </span>
                        </div>
                      </div>
                      <div className="p-3">
                        <div className={`font-bold text-slate-900 line-clamp-1 ${isPlayfulTheme ? 'kid-card-title' : ''}`}>{module.title}</div>
                        <div className="mt-2 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div className={`h-full ${moduleToneDotClass[module.tone]}`} style={{ width: `${Math.round(progress.ratio * 100)}%` }} />
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">互动完成 {progress.done}/{progress.total || 0}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {activeModule ? (
              <div className={`mt-5 rounded-2xl border p-4 ${moduleToneClass[activeModule.tone]} ${isPlayfulTheme ? 'kid-card' : ''}`}>
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(180px,230px)_1fr]">
                  <div className="relative h-36 lg:h-full min-h-[140px] rounded-xl overflow-hidden">
                    <img
                      src={isFoodTheme
                        ? foodModuleImages[template.modules.findIndex((item) => item.id === activeModule.id) % foodModuleImages.length]
                        : isActivityTheme
                          ? activityModuleImages[template.modules.findIndex((item) => item.id === activeModule.id) % activityModuleImages.length]
                        : (activeModule.image || seedImage(moduleImageSeed[draft.courseType][template.modules.findIndex((item) => item.id === activeModule.id)] || `${draft.courseType}-active`, 640, 360))}
                      alt={activeModule.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute left-3 bottom-3 rounded-full bg-white/92 px-3 py-1 text-sm font-semibold text-slate-700 shadow-sm">
                      {activeModule.phase}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center flex-wrap gap-2">
                      <h4 className={`text-xl font-bold text-slate-900 ${isPlayfulTheme ? 'kid-card-title' : ''}`}>{activeModule.title}</h4>
                      <span className={`text-xs px-2 py-1 rounded-md ${moduleToneChipClass[activeModule.tone]} ${isPlayfulTheme ? 'kid-chip' : ''}`}>{activeModule.duration}</span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeModule.objectives.slice(0, 4).map((item) => (
                        <div key={item} className={`rounded-lg border border-white/70 bg-white/70 px-3 py-2 text-sm text-slate-700 ${isPlayfulTheme ? 'kid-card' : ''}`}>
                          <span className="material-symbols-outlined text-sm align-[-2px] mr-1 text-primary-teal">check_circle</span>
                          {item}
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {activeModule.tools.slice(0, 4).map((tool) => (
                        <span key={tool} className={`text-xs px-2 py-1 rounded-md bg-white border border-slate-200 text-slate-600 ${isPlayfulTheme ? 'kid-chip' : ''}`}>{tool}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className={`text-base font-bold text-slate-900 flex items-center gap-1.5 ${isPlayfulTheme ? 'kid-section-title' : ''}`}>
                  <span className="material-symbols-outlined text-[18px] text-primary-teal">auto_stories</span>
                  课时学习面板
                </h3>
                <span className="text-xs text-slate-500">每次只看 1 个课时</span>
              </div>

              {activeLessons.length > 1 ? (
                <div className="mb-3 flex flex-wrap gap-2">
                  {activeLessons.map((lesson) => {
                    const selected = lesson.id === activeLesson?.id;
                    return (
                      <button
                        key={`lesson-tab-${lesson.id}`}
                        type="button"
                        onClick={() => setActiveLessonId(lesson.id)}
                        className={`h-9 px-3 rounded-lg border text-xs font-semibold transition-colors ${isPlayfulTheme ? 'kid-tab-btn' : ''} ${selected ? visualTheme.lessonNavActiveClass : visualTheme.lessonNavIdleClass}`}
                      >
                        第{lesson.order}课时
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {activeLessons.length > 1 ? (
                <div className="mb-3 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={activeLessonIndex <= 0}
                    onClick={() => {
                      if (activeLessonIndex <= 0) return;
                      setActiveLessonId(activeLessons[activeLessonIndex - 1].id);
                    }}
                    className={`h-8 px-3 rounded-lg border text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed ${isPlayfulTheme ? 'kid-action-btn' : ''} ${visualTheme.lessonSwitchButtonClass}`}
                  >
                    上一课时
                  </button>
                  <div className="text-xs text-slate-500">
                    第 {activeLessonIndex + 1} / {activeLessons.length} 课时
                  </div>
                  <button
                    type="button"
                    disabled={activeLessonIndex >= activeLessons.length - 1}
                    onClick={() => {
                      if (activeLessonIndex >= activeLessons.length - 1) return;
                      setActiveLessonId(activeLessons[activeLessonIndex + 1].id);
                    }}
                    className={`h-8 px-3 rounded-lg border text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed ${isPlayfulTheme ? 'kid-action-btn' : ''} ${visualTheme.lessonSwitchButtonClass}`}
                  >
                    下一课时
                  </button>
                </div>
              ) : null}

              <div>
                {activeLessons.filter((lesson) => lesson.id === activeLesson?.id).map((lesson, lessonIndex) => {
                  const lessonImage = isFoodTheme
                    ? foodLessonImages[(activeLessonIndex >= 0 ? activeLessonIndex : lesson.order) % foodLessonImages.length]
                    : isActivityTheme
                      ? activityLessonImages[(activeLessonIndex >= 0 ? activeLessonIndex : lesson.order) % activityLessonImages.length]
                    : (lesson.image || seedImage(
                      `${lessonImageSeed[(activeLessonIndex >= 0 ? activeLessonIndex : lesson.order) % lessonImageSeed.length]}-${draft.courseType}-${lesson.order}`,
                      640,
                      360,
                    ));
                  const expanded = Boolean(expandedLessons[lesson.id]);
                  const progress = getLessonProgress(lesson);

                  return (
                    <article
                      key={lesson.id}
                      className={`w-full rounded-2xl border shadow-sm hover:shadow-lg transition-all duration-300 ${visualTheme.lessonCardClass} ${isPlayfulTheme ? 'kid-card' : ''}`}
                    >
                      <div className="relative h-36 rounded-t-2xl overflow-hidden">
                        <img src={lessonImage} alt={lesson.title} className="absolute inset-0 w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/5" />
                        <div className="absolute left-3 right-3 bottom-2 text-white">
                          <div className="text-[11px] uppercase tracking-wider">第 {lesson.order} 课时 · {lesson.duration}</div>
                          <div className={`text-base font-bold line-clamp-1 ${isPlayfulTheme ? 'kid-card-title' : ''}`}>{lesson.title}</div>
                        </div>
                      </div>

                      <div className="p-4">
                        <p className="text-sm text-slate-700 leading-relaxed">{lesson.description}</p>

                        <div className="mt-3 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div className={`h-full ${isFoodTheme ? 'bg-[#06d6a0]' : isActivityTheme ? 'bg-[#2e7d57]' : 'bg-primary-teal'}`} style={{ width: `${Math.round(progress.ratio * 100)}%` }} />
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">本课互动完成 {progress.done}/{progress.total || 0}</div>

                        <button
                          type="button"
                          onClick={() => setExpandedLessons((prev) => ({ ...prev, [lesson.id]: !prev[lesson.id] }))}
                          className={`mt-3 w-full h-10 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 ${isPlayfulTheme ? 'kid-action-btn' : ''}`}
                        >
                          {expanded ? '收起本课详情' : '展开本课详情'}
                        </button>

                        {expanded ? (
                          <div className="mt-3 space-y-3">
                            {lesson.segments.map((segment, segmentIndex) => {
                              const knowledgeCard = segment.knowledgeCard;
                              const practiceCard = segment.practiceCard;
                              const checklist = segment.checklist;
                              const qa = segment.qa;
                              const practiceGame = practiceCard?.mode === 'game' ? practiceCard.game : undefined;
                              const submission = segment.submission;
                              const resources = segment.resources;

                              const checklistValues = checklist ? (checklistState[segment.id] ?? Array(checklist.items.length).fill(false)) : [];
                              const checklistDone = checklistValues.filter(Boolean).length;
                              const selectedAnswer = qa ? qaAnswers[segment.id] : undefined;
                              const selectedPracticeAnswer = practiceGame ? qaAnswers[segment.id] : undefined;
                              const practiceDone = practiceCard ? isPracticeDone(segment) : false;
                              const worksheetAnswers = practiceCard?.mode === 'worksheet'
                                ? (worksheetDrafts[segment.id] ?? Array(practiceCard.worksheetPrompts?.length ?? 0).fill(''))
                                : [];
                              const homeworkText = homeworkDrafts[segment.id] ?? '';
                              const homeworkPhotoList = homeworkPhotos[segment.id] ?? [];
                              const annotationDraft = annotationDrafts[segment.id];
                              const canvasDraft = canvasDrafts[segment.id];
                              const promptBuilderDraft = promptBuilderDrafts[segment.id];
                              const promptBuilderText = practiceCard?.mode === 'prompt_builder' && practiceCard.promptBuilder
                                ? buildPromptBuilderText(practiceCard.promptBuilder, promptBuilderDraft)
                                : '';
                              const canvasIdea = practiceCard?.mode === 'canvas'
                                ? buildCanvasIdea(segment.title, canvasDraft, canvasIdeaSeeds[segment.id] ?? 0)
                                : null;
                              const submissionFiles = submissionUploads[segment.id] ?? [];
                              const submitted = Boolean(submittedSegments[segment.id]);

                              const expandedKnowledgePoints = Boolean(expandedKnowledge[segment.id]);
                              const visibleKnowledgePoints = knowledgeCard?.points
                                ? pickShortLines(knowledgeCard.points, expandedKnowledgePoints)
                                : [];

                              return (
                                <section key={segment.id} className={`rounded-xl border border-slate-200 bg-white p-3 ${isPlayfulTheme ? 'kid-card' : ''}`}>
                                  <div className="flex items-center justify-between gap-2">
                                    <div className={`text-sm font-semibold text-slate-800 flex items-center gap-1.5 ${isPlayfulTheme ? 'kid-card-title' : ''}`}>
                                      <span className="material-symbols-outlined text-[16px] text-primary-teal">{getSegmentIcon(segment)}</span>
                                      {segment.title}
                                    </div>
                                  <div className="text-[11px] text-slate-500">{segment.duration}</div>
                                  </div>
                                  <p className="text-xs text-slate-600 mt-1">{segment.description}</p>

                                  {knowledgeCard?.points?.length ? (
                                    <div className={`mt-3 rounded-lg border p-2.5 ${visualTheme.knowledgeCardClass} ${isPlayfulTheme ? 'kid-card' : ''}`}>
                                      <div className="text-xs font-semibold text-sky-800">{knowledgeCard.title}</div>
                                      <div className="mt-2 space-y-1.5">
                                        {visibleKnowledgePoints.map((point) => (
                                          <div key={`${segment.id}-knowledge-${point}`} className="text-xs text-sky-900 flex items-start gap-1.5">
                                            <span className="material-symbols-outlined text-[14px] leading-none mt-[1px] text-primary-teal">lightbulb</span>
                                            <span>{point}</span>
                                          </div>
                                        ))}
                                      </div>
                                      {knowledgeCard.points.length > 2 ? (
                                        <button
                                          type="button"
                                          onClick={() => setExpandedKnowledge((prev) => ({ ...prev, [segment.id]: !prev[segment.id] }))}
                                          className={`mt-2 text-[11px] font-semibold text-primary-teal hover:underline ${isPlayfulTheme ? 'kid-card-title' : ''}`}
                                        >
                                          {expandedKnowledgePoints ? '收起文字说明' : `展开剩余 ${knowledgeCard.points.length - 2} 条说明`}
                                        </button>
                                      ) : null}
                                      {knowledgeCard.media?.length ? (
                                        <div className="mt-2 space-y-2">
                                          {knowledgeCard.media.map((media, mediaIndex) => {
                                            const cover = media.type === 'video'
                                              ? (media.thumbnail || seedImage(`knowledge-video-${segment.id}-${mediaIndex}`, 420, 240))
                                              : media.url;
                                            return media.type === 'image' ? (
                                              <button
                                                key={`${segment.id}-knowledge-media-${media.title}-${mediaIndex}`}
                                                type="button"
                                                onClick={() => setSelectedKnowledgeImage({ src: cover, title: media.title })}
                                                className={`block w-full overflow-hidden rounded-[20px] border border-sky-200 bg-white text-left transition hover:border-primary-teal/50 ${isPlayfulTheme ? 'kid-card' : ''}`}
                                              >
                                                <div className="relative h-48">
                                                  <img src={cover} alt={media.title} className="absolute inset-0 h-full w-full object-cover" />
                                                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/20 to-transparent" />
                                                </div>
                                              </button>
                                            ) : (
                                              <a
                                                key={`${segment.id}-knowledge-media-${media.title}-${mediaIndex}`}
                                                href={media.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`block w-full rounded-[20px] border border-sky-200 bg-white overflow-hidden hover:border-primary-teal/40 ${isPlayfulTheme ? 'kid-card' : ''}`}
                                              >
                                                <div className="relative h-40">
                                                  <img src={cover} alt={media.title} className="absolute inset-0 h-full w-full object-cover" />
                                                </div>
                                                <div className="px-3 pt-2 text-[13px] font-semibold text-slate-800">{media.title}</div>
                                                {media.note ? (
                                                  <div className="px-3 py-2 text-[12px] leading-6 text-slate-600">{media.note}</div>
                                                ) : null}
                                              </a>
                                            );
                                          })}
                                        </div>
                                      ) : null}
                                    </div>
                                  ) : null}

                                  {practiceCard ? (
                                    <div className={`mt-3 rounded-lg border p-2.5 ${visualTheme.practiceCardClass} ${isPlayfulTheme ? 'kid-card' : ''}`}>
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="text-xs font-semibold text-violet-800">{practiceCard.title}</div>
                                        <span className={`text-[11px] ${practiceDone ? 'text-emerald-700 font-semibold' : 'text-violet-700'}`}>
                                          {practiceDone ? '已达成' : '进行中'}
                                        </span>
                                      </div>
                                      <div className="mt-1 text-[11px] text-violet-700">{practiceCard.guide}</div>

                                      {practiceCard.mode === 'worksheet' ? (
                                        <div className="mt-2 space-y-2">
                                          {(practiceCard.worksheetPrompts ?? []).map((prompt, promptIndex) => (
                                            <div key={`${segment.id}-worksheet-${prompt}`}>
                                              <div className="text-[11px] text-slate-700 mb-1">{prompt}</div>
                                              <textarea
                                                rows={2}
                                                value={worksheetAnswers[promptIndex] ?? ''}
                                                onChange={(e) => {
                                                  const value = e.target.value;
                                                  setWorksheetDrafts((prev) => {
                                                    const current = prev[segment.id] ?? Array(practiceCard.worksheetPrompts?.length ?? 0).fill('');
                                                    const next = [...current];
                                                    next[promptIndex] = value;
                                                    return { ...prev, [segment.id]: next };
                                                  });
                                                  setPracticeSaved((prev) => ({ ...prev, [segment.id]: false }));
                                                }}
                                                placeholder="请输入你的学习单答案..."
                                                className="w-full rounded-lg border border-violet-200 bg-white px-2 py-1.5 text-xs text-slate-700 outline-none focus:border-primary-teal resize-y"
                                              />
                                            </div>
                                          ))}
                                          <div className="flex items-center justify-between">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (!isPracticeDone(segment)) return;
                                                setPracticeSaved((prev) => ({ ...prev, [segment.id]: true }));
                                              }}
                                              className={`h-8 px-3 rounded-lg text-xs font-semibold ${
                                                isFoodTheme
                                                  ? 'kid-action-btn bg-[#118ab2] text-white hover:bg-[#0f7b9d]'
                                                  : isActivityTheme
                                                    ? 'kid-action-btn bg-[#2e7d57] text-white hover:bg-[#236446]'
                                                  : 'bg-violet-600 text-white hover:bg-violet-700'
                                              }`}
                                            >
                                              保存学习单
                                            </button>
                                            <span className={`text-[11px] ${practiceSaved[segment.id] ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                              {practiceSaved[segment.id] ? '已保存' : '未保存'}
                                            </span>
                                          </div>
                                        </div>
                                      ) : null}

                                      {practiceCard.mode === 'game' && practiceGame ? (
                                        <div className="mt-2">
                                          <div className="text-xs text-slate-700">{practiceGame.question}</div>
                                          <div className="mt-2 grid grid-cols-1 gap-1.5">
                                            {practiceGame.options.map((option, optionIndex) => {
                                              const selected = selectedPracticeAnswer === optionIndex;
                                              return (
                                                <button
                                                  key={`${segment.id}-practice-game-${option}`}
                                                  type="button"
                                                  onClick={() => setQaAnswers((prev) => ({ ...prev, [segment.id]: optionIndex }))}
                                                  className={`text-left rounded-lg border px-2 py-1.5 text-xs transition-colors ${
                                                    selected
                                                      ? 'border-violet-500 bg-violet-100 text-violet-800 font-semibold'
                                                      : 'border-violet-200 bg-white text-slate-700 hover:bg-slate-50'
                                                  }`}
                                                >
                                                  {option}
                                                </button>
                                              );
                                            })}
                                          </div>
                                          {selectedPracticeAnswer !== undefined ? (
                                            <div className={`mt-2 rounded-lg border px-2 py-1.5 text-[11px] ${
                                              selectedPracticeAnswer === practiceGame.answerIndex
                                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                                : 'border-amber-300 bg-amber-50 text-amber-800'
                                            }`}>
                                              {selectedPracticeAnswer === practiceGame.answerIndex ? '闯关成功。' : '已作答。'} {practiceGame.explanation}
                                            </div>
                                          ) : null}
                                        </div>
                                      ) : null}

                                      {practiceCard.mode === 'prompt_builder' && practiceCard.promptBuilder ? (
                                        <div className="mt-2 space-y-3">
                                          <div className="flex flex-wrap gap-1.5">
                                            {practiceCard.promptBuilder.searchSuggestions.map((keyword) => (
                                              <button
                                                key={`${segment.id}-prompt-search-${keyword}`}
                                                type="button"
                                                onClick={() => {
                                                  const previous = promptBuilderDraft?.note?.trim() ?? '';
                                                  const nextNote = previous ? `${previous} ${keyword}` : keyword;
                                                  setPromptBuilderDrafts((prev) => ({
                                                    ...prev,
                                                    [segment.id]: {
                                                      selections: prev[segment.id]?.selections ?? {},
                                                      note: nextNote,
                                                    },
                                                  }));
                                                  setPracticeSaved((prev) => ({ ...prev, [segment.id]: false }));
                                                }}
                                                className="rounded-full border border-amber-200 bg-white px-3 py-1 text-[11px] font-semibold text-amber-700 hover:bg-amber-50"
                                              >
                                                {keyword}
                                              </button>
                                            ))}
                                          </div>
                                          <div className="space-y-2">
                                            {practiceCard.promptBuilder.categories.map((category) => (
                                              <div key={`${segment.id}-prompt-category-${category.id}`}>
                                                <div className="mb-1 text-[11px] font-semibold text-slate-700">{category.label}</div>
                                                <div className="flex flex-wrap gap-1.5">
                                                  {category.options.map((option) => {
                                                    const selected = promptBuilderDraft?.selections?.[category.id] === option;
                                                    return (
                                                      <button
                                                        key={`${segment.id}-prompt-option-${category.id}-${option}`}
                                                        type="button"
                                                        onClick={() => {
                                                          setPromptBuilderDrafts((prev) => ({
                                                            ...prev,
                                                            [segment.id]: {
                                                              selections: {
                                                                ...(prev[segment.id]?.selections ?? {}),
                                                                [category.id]: option,
                                                              },
                                                              note: prev[segment.id]?.note ?? '',
                                                            },
                                                          }));
                                                          setPracticeSaved((prev) => ({ ...prev, [segment.id]: false }));
                                                        }}
                                                        className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                                                          selected
                                                            ? 'border-teal-500 bg-teal-100 text-teal-800'
                                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                        }`}
                                                      >
                                                        {option}
                                                      </button>
                                                    );
                                                  })}
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                          <div>
                                            <div className="mb-1 text-[11px] text-slate-700">{practiceCard.promptBuilder.noteLabel || '再补一句话'}</div>
                                            <textarea
                                              rows={2}
                                              value={promptBuilderDraft?.note ?? ''}
                                              onChange={(e) => {
                                                setPromptBuilderDrafts((prev) => ({
                                                  ...prev,
                                                  [segment.id]: {
                                                    selections: prev[segment.id]?.selections ?? {},
                                                    note: e.target.value,
                                                  },
                                                }));
                                                setPracticeSaved((prev) => ({ ...prev, [segment.id]: false }));
                                              }}
                                              placeholder={practiceCard.promptBuilder.notePlaceholder}
                                              className="w-full rounded-xl border border-teal-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-primary-teal resize-y"
                                            />
                                          </div>
                                          <div className="rounded-2xl border border-teal-200 bg-white px-3 py-3 shadow-sm">
                                            <div className="text-[11px] font-semibold text-teal-800">我拼好的提示词</div>
                                            <div className="mt-2 text-xs leading-relaxed text-slate-700">{promptBuilderText || '先点一点击词卡，下面会自动拼出一版提示词。'}</div>
                                          </div>
                                          <div className="flex items-center justify-between gap-2">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (!isPracticeDone(segment)) return;
                                                setPracticeSaved((prev) => ({ ...prev, [segment.id]: true }));
                                              }}
                                              className={`h-8 px-3 rounded-lg text-xs font-semibold ${
                                                isActivityTheme
                                                  ? 'kid-action-btn bg-[#0f766e] text-white hover:bg-[#0b5e59]'
                                                  : 'bg-violet-600 text-white hover:bg-violet-700'
                                              }`}
                                            >
                                              保存提示词
                                            </button>
                                            <span className={`text-[11px] ${practiceSaved[segment.id] ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                              {practiceSaved[segment.id] ? '已保存' : '点满词卡，再补一句话'}
                                            </span>
                                          </div>
                                        </div>
                                      ) : null}

                                      {practiceCard.mode === 'homework' && practiceCard.homework ? (
                                        <div className="mt-2 space-y-2">
                                          <div>
                                            <div className="text-[11px] text-slate-700 mb-1">{practiceCard.homework.textLabel}</div>
                                            <textarea
                                              rows={3}
                                              value={homeworkText}
                                              onChange={(e) => {
                                                setHomeworkDrafts((prev) => ({ ...prev, [segment.id]: e.target.value }));
                                                setPracticeSaved((prev) => ({ ...prev, [segment.id]: false }));
                                              }}
                                              placeholder={practiceCard.homework.textPlaceholder}
                                              className="w-full rounded-lg border border-violet-200 bg-white px-2 py-2 text-xs text-slate-700 outline-none focus:border-primary-teal resize-y"
                                            />
                                          </div>
                                          <div>
                                            <div className="text-[11px] text-slate-700 mb-1">{practiceCard.homework.photoLabel || '上传照片（可选）'}</div>
                                            <input
                                              type="file"
                                              accept="image/*"
                                              multiple
                                              onChange={(e) => {
                                                const fileList = e.target.files;
                                                const files = fileList ? Array.from(fileList).map((file: File) => file.name) : [];
                                                setHomeworkPhotos((prev) => ({ ...prev, [segment.id]: files }));
                                                setPracticeSaved((prev) => ({ ...prev, [segment.id]: false }));
                                              }}
                                              className="block w-full text-[11px] text-slate-600 file:mr-2 file:h-7 file:px-2 file:rounded-md file:border file:border-violet-300 file:bg-white file:text-violet-700"
                                            />
                                            {homeworkPhotoList.length > 0 ? (
                                              <div className="mt-1 flex flex-wrap gap-1">
                                                {homeworkPhotoList.map((name) => (
                                                  <span key={`${segment.id}-photo-${name}`} className="text-[10px] px-2 py-0.5 rounded bg-white border border-violet-200 text-violet-700">{name}</span>
                                                ))}
                                              </div>
                                            ) : null}
                                          </div>
                                          <div className="flex items-center justify-between">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (!isPracticeDone(segment)) return;
                                                setPracticeSaved((prev) => ({ ...prev, [segment.id]: true }));
                                              }}
                                              className={`h-8 px-3 rounded-lg text-xs font-semibold ${
                                                isFoodTheme
                                                  ? 'kid-action-btn bg-[#06d6a0] text-[#073b4c] hover:bg-[#04c494]'
                                                  : isActivityTheme
                                                    ? 'kid-action-btn bg-[#3aa66b] text-white hover:bg-[#2f8f58]'
                                                  : 'bg-violet-600 text-white hover:bg-violet-700'
                                              }`}
                                            >
                                              提交作业
                                            </button>
                                            <span className={`text-[11px] ${practiceSaved[segment.id] ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                              {practiceSaved[segment.id]
                                                ? '已提交'
                                                : practiceCard.homework.requirePhoto
                                                  ? '需文字+照片'
                                                  : '需文字说明'}
                                            </span>
                                          </div>
                                        </div>
                                      ) : null}

                                      {practiceCard.mode === 'annotate' && practiceCard.annotate ? (
                                        <div className="mt-2 space-y-2">
                                          <SegmentAnnotator
                                            segmentId={segment.id}
                                            config={practiceCard.annotate}
                                            draft={annotationDraft}
                                            onChange={(next) => {
                                              setAnnotationDrafts((prev) => ({ ...prev, [segment.id]: next }));
                                              setPracticeSaved((prev) => ({ ...prev, [segment.id]: false }));
                                            }}
                                          />
                                          <div className="flex items-center justify-between">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (!isPracticeDone(segment)) return;
                                                setPracticeSaved((prev) => ({ ...prev, [segment.id]: true }));
                                              }}
                                              className={`h-8 px-3 rounded-lg text-xs font-semibold ${
                                                isFoodTheme
                                                  ? 'kid-action-btn bg-[#ffd166] text-[#073b4c] hover:bg-[#ffc74f]'
                                                  : isActivityTheme
                                                    ? 'kid-action-btn bg-[#8ecf8f] text-[#15593b] hover:bg-[#7bc27c]'
                                                  : 'bg-violet-600 text-white hover:bg-violet-700'
                                              }`}
                                            >
                                              提交标注成果
                                            </button>
                                            <span className={`text-[11px] ${practiceSaved[segment.id] ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                              {practiceSaved[segment.id]
                                                ? '已提交'
                                                : `需上传+标注${practiceCard.annotate.requireText ? '+说明' : ''}`}
                                            </span>
                                          </div>
                                        </div>
                                      ) : null}


                                      {practiceCard.mode === 'canvas' && practiceCard.canvas ? (
                                        <div className="mt-2 space-y-3">
                                          <SegmentCanvasBoard
                                            draft={canvasDraft}
                                            onChange={(next) => {
                                              setCanvasDrafts((prev) => ({ ...prev, [segment.id]: next }));
                                              setPracticeSaved((prev) => ({ ...prev, [segment.id]: false }));
                                            }}
                                          />
                                          <div className="flex flex-wrap gap-1.5">
                                            {practiceCard.canvas.inspirationPrompts.map((prompt) => (
                                              <button
                                                key={`${segment.id}-canvas-chip-${prompt}`}
                                                type="button"
                                                onClick={() => {
                                                  const previous = canvasDraft?.note?.trim() ?? '';
                                                  const nextNote = previous ? `${previous} ${prompt}` : prompt;
                                                  setCanvasDrafts((prev) => ({
                                                    ...prev,
                                                    [segment.id]: {
                                                      note: nextNote,
                                                      strokes: prev[segment.id]?.strokes ?? canvasDraft?.strokes ?? [],
                                                    },
                                                  }));
                                                  setPracticeSaved((prev) => ({ ...prev, [segment.id]: false }));
                                                }}
                                                className="rounded-full border border-teal-200 bg-white px-3 py-1 text-[11px] font-semibold text-teal-700 hover:bg-teal-50"
                                              >
                                                {prompt}
                                              </button>
                                            ))}
                                          </div>
                                          <div>
                                            <div className="mb-1 text-[11px] text-slate-700">{practiceCard.canvas.textLabel}</div>
                                            <textarea
                                              rows={3}
                                              value={canvasDraft?.note ?? ''}
                                              onChange={(e) => {
                                                const value = e.target.value;
                                                setCanvasDrafts((prev) => ({
                                                  ...prev,
                                                  [segment.id]: {
                                                    note: value,
                                                    strokes: prev[segment.id]?.strokes ?? canvasDraft?.strokes ?? [],
                                                  },
                                                }));
                                                setPracticeSaved((prev) => ({ ...prev, [segment.id]: false }));
                                              }}
                                              placeholder={practiceCard.canvas.textPlaceholder}
                                              className="w-full rounded-xl border border-teal-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-primary-teal resize-y"
                                            />
                                          </div>
                                          <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex flex-wrap gap-2">
                                              <button
                                                type="button"
                                                onClick={() => setCanvasIdeaSeeds((prev) => ({ ...prev, [segment.id]: (prev[segment.id] ?? 0) + 1 }))}
                                                className={`h-9 px-4 rounded-xl text-xs font-semibold ${
                                                  isActivityTheme
                                                    ? 'kid-action-btn bg-[#0f766e] text-white hover:bg-[#0b5e59]'
                                                    : 'bg-teal-600 text-white hover:bg-teal-700'
                                                }`}
                                              >
                                                {practiceCard.canvas.aiActionLabel || 'AI 一起续画'}
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  if (!isPracticeDone(segment)) return;
                                                  setPracticeSaved((prev) => ({ ...prev, [segment.id]: true }));
                                                }}
                                                className={`h-9 px-4 rounded-xl text-xs font-semibold ${
                                                  isActivityTheme
                                                    ? 'kid-action-btn bg-[#3aa66b] text-white hover:bg-[#2f8f58]'
                                                    : 'bg-violet-600 text-white hover:bg-violet-700'
                                                }`}
                                              >
                                                保存画板
                                              </button>
                                            </div>
                                            <span className={`text-[11px] ${practiceSaved[segment.id] ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                              {practiceSaved[segment.id] ? '已保存' : '先画一画，再写一句话'}
                                            </span>
                                          </div>
                                          {(canvasIdeaSeeds[segment.id] ?? 0) > 0 && canvasIdea ? (
                                            <div className="rounded-2xl border border-teal-200 bg-white px-3 py-3 shadow-sm">
                                              <div className="flex items-center gap-2 text-sm font-semibold text-teal-800">
                                                <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                                                {canvasIdea.title}
                                              </div>
                                              <div className="mt-2 text-xs text-slate-600">{canvasIdea.strokeHint}</div>
                                              <div className="mt-1 text-xs text-slate-600">{canvasIdea.noteHint}</div>
                                              <div className="mt-3 space-y-1.5">
                                                {canvasIdea.suggestions.map((item) => (
                                                  <div key={`${segment.id}-canvas-idea-${item}`} className="flex items-start gap-2 text-xs text-slate-700">
                                                    <span className="mt-[2px] size-1.5 rounded-full bg-teal-500" />
                                                    <span>{item}</span>
                                                  </div>
                                                ))}
                                              </div>
                                              <div className="mt-3 rounded-xl bg-teal-50 px-3 py-2 text-xs text-teal-900">{canvasIdea.prompt}</div>
                                            </div>
                                          ) : null}
                                        </div>
                                      ) : null}
                                    </div>
                                  ) : null}

                                  {checklist ? (
                                    <div className={`mt-3 rounded-lg border p-2.5 ${visualTheme.checklistCardClass} ${isPlayfulTheme ? 'kid-card' : ''}`}>
                                      <div className="flex items-center justify-between">
                                        <div className="text-xs font-semibold text-slate-700">{checklist.title || '任务清单'}</div>
                                        <div className="text-[11px] text-slate-500">
                                          {practiceCard ? (practiceDone ? checklist.items.length : 0) : checklistDone}/{checklist.items.length}
                                        </div>
                                      </div>
                                      {checklist.note ? (
                                        <div className="mt-1 text-[11px] text-slate-500">{checklist.note}</div>
                                      ) : null}
                                      <div className="mt-2 space-y-1.5">
                                        {checklist.items.map((item, itemIndex) => {
                                          if (practiceCard) {
                                            return (
                                              <div
                                                key={`${segment.id}-${item}`}
                                                className={`w-full text-left rounded-lg border px-2 py-1.5 text-xs flex items-center gap-2 ${
                                                  practiceDone
                                                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                                    : 'border-slate-200 bg-white text-slate-700'
                                                }`}
                                              >
                                                <span className={`size-4 rounded-full border flex items-center justify-center ${practiceDone ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300 bg-white'}`}>
                                                  {practiceDone ? <span className="material-symbols-outlined text-[11px] text-white">check</span> : null}
                                                </span>
                                                <span>{item}</span>
                                              </div>
                                            );
                                          }

                                          const checked = checklistValues[itemIndex];
                                          return (
                                            <button
                                              key={`${segment.id}-${item}`}
                                              type="button"
                                              onClick={() => {
                                                setChecklistState((prev) => {
                                                  const current = prev[segment.id] ?? Array(checklist.items.length).fill(false);
                                                  const next = [...current];
                                                  next[itemIndex] = !next[itemIndex];
                                                  return { ...prev, [segment.id]: next };
                                                });
                                              }}
                                              className={`w-full text-left rounded-lg border px-2 py-1.5 text-xs flex items-center gap-2 transition-colors ${
                                                checked
                                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                              }`}
                                            >
                                              <span className={`size-4 rounded-full border flex items-center justify-center ${checked ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300 bg-white'}`}>
                                                {checked ? <span className="material-symbols-outlined text-[11px] text-white">check</span> : null}
                                              </span>
                                              <span>{item}</span>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  ) : null}

                                  {qa && !practiceCard ? (
                                    <div className={`mt-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5 ${isPlayfulTheme ? 'kid-card' : ''}`}>
                                      <div className="text-xs font-semibold text-slate-700">互动提问</div>
                                      <div className="text-xs text-slate-700 mt-1">{qa.question}</div>
                                      <div className="mt-2 grid grid-cols-1 gap-1.5">
                                        {qa.options.map((option, optionIndex) => {
                                          const selected = selectedAnswer === optionIndex;
                                          return (
                                            <button
                                              key={`${segment.id}-qa-${option}`}
                                              type="button"
                                              onClick={() => setQaAnswers((prev) => ({ ...prev, [segment.id]: optionIndex }))}
                                              className={`text-left rounded-lg border px-2 py-1.5 text-xs transition-colors ${
                                                selected
                                                  ? 'border-primary-teal bg-primary-teal/10 text-primary-teal font-semibold'
                                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                              }`}
                                            >
                                              {option}
                                            </button>
                                          );
                                        })}
                                      </div>

                                      {selectedAnswer !== undefined ? (
                                        <div className={`mt-2 rounded-lg border px-2 py-1.5 text-[11px] ${
                                          selectedAnswer === qa.answerIndex
                                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                            : 'border-amber-300 bg-amber-50 text-amber-800'
                                        }`}>
                                          {selectedAnswer === qa.answerIndex ? '回答正确。' : '已作答。'} {qa.explanation}
                                        </div>
                                      ) : null}
                                    </div>
                                  ) : null}

                                  {submission ? (
                                    <div className={`mt-3 rounded-lg border p-2.5 ${visualTheme.submissionCardClass} ${isPlayfulTheme ? 'kid-card' : ''}`}>
                                      <div className="text-xs font-semibold text-slate-700">{submission.label}</div>
                                      {submission.helperText ? (
                                        <div className="mt-1 text-[11px] text-slate-500">{submission.helperText}</div>
                                      ) : null}
                                      {submission.allowUpload ? (
                                        <div className="mt-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-3">
                                          <div className="text-[11px] font-semibold text-slate-700">{submission.uploadLabel || '上传作品'}</div>
                                          <input
                                            type="file"
                                            accept="image/*,.pdf,.ppt,.pptx"
                                            multiple
                                            onChange={(e) => {
                                              const fileList = e.target.files;
                                              const files = fileList ? Array.from(fileList).map((file: File) => file.name) : [];
                                              setSubmissionUploads((prev) => ({ ...prev, [segment.id]: files }));
                                              setSubmittedSegments((prev) => ({ ...prev, [segment.id]: false }));
                                            }}
                                            className="mt-2 block w-full text-[11px] text-slate-600 file:mr-2 file:h-7 file:px-2 file:rounded-md file:border file:border-slate-300 file:bg-white file:text-slate-700"
                                          />
                                          {submissionFiles.length > 0 ? (
                                            <div className="mt-2 flex flex-wrap gap-1.5">
                                              {submissionFiles.map((name, fileIndex) => (
                                                <button
                                                  key={`${segment.id}-submission-file-${name}-${fileIndex}`}
                                                  type="button"
                                                  onClick={() => {
                                                    setSubmissionUploads((prev) => ({
                                                      ...prev,
                                                      [segment.id]: (prev[segment.id] ?? []).filter((_, index) => index !== fileIndex),
                                                    }));
                                                    setSubmittedSegments((prev) => ({ ...prev, [segment.id]: false }));
                                                  }}
                                                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] text-slate-700"
                                                >
                                                  <span className="line-clamp-1 max-w-[160px]">{name}</span>
                                                  <span className="material-symbols-outlined text-[12px]">close</span>
                                                </button>
                                              ))}
                                            </div>
                                          ) : null}
                                        </div>
                                      ) : null}
                                      <textarea
                                        rows={submission.allowUpload ? 2 : 3}
                                        value={submissionDrafts[segment.id] ?? ''}
                                        onChange={(e) => {
                                          setSubmissionDrafts((prev) => ({ ...prev, [segment.id]: e.target.value }));
                                          setSubmittedSegments((prev) => ({ ...prev, [segment.id]: false }));
                                        }}
                                        placeholder={submission.placeholder}
                                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700 outline-none focus:border-primary-teal resize-y"
                                      />
                                      <div className="mt-2 flex items-center justify-between gap-2">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const text = (submissionDrafts[segment.id] ?? '').trim();
                                            const hasUpload = (submissionUploads[segment.id] ?? []).length > 0;
                                            if (!text) return;
                                            if (submission.requireUpload && !hasUpload) return;
                                            setSubmittedSegments((prev) => ({ ...prev, [segment.id]: true }));
                                          }}
                                          className={`h-8 px-3 rounded-lg text-xs font-semibold ${
                                            isFoodTheme
                                              ? 'kid-action-btn bg-[#ef476f] text-white hover:bg-[#dd3f65]'
                                              : isActivityTheme
                                                ? 'kid-action-btn bg-[#1f7a50] text-white hover:bg-[#16623f]'
                                                : 'bg-primary-teal text-white hover:bg-primary-teal/90'
                                          }`}
                                        >
                                          提交作品
                                        </button>
                                        <span className={`text-[11px] ${submitted ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                                          {submitted
                                            ? '已完成提交'
                                            : submission.requireUpload
                                              ? '需上传作品 + 写一句话'
                                              : '写一句话后提交'}
                                        </span>
                                      </div>
                                    </div>
                                  ) : null}

                                  {resources?.length ? (
                                    <div className="mt-3">
                                      <div className="text-xs font-semibold text-slate-700 mb-2">视频与参考资源</div>
                                      <div className="flex gap-2 overflow-x-auto pb-1">
                                        {resources.map((resource, resourceIndex) => {
                                          const resourceImage = resource.image || seedImage(
                                            `${resourceImageSeed[(segmentIndex + resourceIndex) % resourceImageSeed.length]}-${lessonIndex}-${resourceIndex}`,
                                            420,
                                            240,
                                          );
                                          const finalResourceImage = isFoodTheme
                                            ? (resource.image || foodResourceImages[(segmentIndex + resourceIndex) % foodResourceImages.length])
                                            : isActivityTheme
                                              ? (resource.image || activityResourceImages[(segmentIndex + resourceIndex) % activityResourceImages.length])
                                            : resourceImage;
                                          return (
                                            <a
                                              key={`${segment.id}-resource-${resource.title}`}
                                              href={resource.url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className={`min-w-[185px] rounded-lg border overflow-hidden hover:border-primary-teal/40 ${visualTheme.resourceCardClass} ${isPlayfulTheme ? 'kid-card' : ''}`}
                                            >
                                              <div className="relative h-20">
                                                <img src={finalResourceImage} alt={resource.title} className="absolute inset-0 w-full h-full object-cover" />
                                              </div>
                                              <div className="px-2 pt-1.5 text-[11px] font-semibold text-slate-800 line-clamp-1">{resource.title}</div>
                                              {resource.note ? (
                                                <div className="px-2 py-1.5 text-[11px] text-slate-600 line-clamp-2">{resource.note}</div>
                                              ) : null}
                                            </a>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  ) : null}
                                </section>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3">
              {template.standards.map((standard, index) => (
                <a
                  key={standard.id}
                  href={standard.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`rounded-xl border overflow-hidden hover:border-primary-teal/40 transition-colors ${visualTheme.statCardClass} ${isPlayfulTheme ? 'kid-card' : ''}`}
                >
                  <div className="relative h-20">
                    <img src={standard.image || seedImage(`standard-${index}-${standard.id}`, 520, 240)} alt={standard.title} className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute left-2 top-2 rounded-full bg-white/92 px-2 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">课程标准链接</div>
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-semibold text-slate-800 line-clamp-2">{standard.title}</div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{standard.keyPoint}</p>
                  </div>
                </a>
              ))}
            </div>

            {isPublishedView ? null : (
            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
              {publishHint ? (
                <span className={`max-w-[360px] text-xs font-semibold leading-6 ${publishHint.startsWith('发布未成功') ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {publishHint.startsWith('已发布到云端') || publishHint.startsWith('已更新发布到云端')
                    ? publishHint.replace('已发布到云端：', '').replace('已更新发布到云端：', '')
                    : publishHint}
                </span>
              ) : null}
              <div className="relative" ref={visibilityMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    if (isPublishedCourseImmutable || isPublishing) return;
                    setShowVisibilityMenu((value) => !value);
                  }}
                  disabled={isPublishedCourseImmutable || isPublishing}
                  className="flex h-10 min-w-[132px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-primary/30 hover:text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <span>公开范围</span>
                  <span className="material-symbols-outlined text-lg text-slate-400">
                    {showVisibilityMenu ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {showVisibilityMenu ? (
                  <div className="absolute bottom-[calc(100%+8px)] right-0 z-20 w-[196px] rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                    {[
                      { value: CourseVisibility.PUBLIC, label: '完全公开' },
                      { value: CourseVisibility.SCHOOL, label: '仅本校师生可见' },
                      { value: CourseVisibility.PRIVATE, label: '仅发布者个人可见' },
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          setPublishVisibility(option.value);
                          setShowVisibilityMenu(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] font-semibold transition-colors ${
                          publishVisibility === option.value
                            ? 'bg-primary/10 text-primary'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{option.label}</span>
                        {publishVisibility === option.value ? (
                          <span className="material-symbols-outlined text-base">check</span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                onClick={handlePublishCourse}
                disabled={isPublishing || isPublishedCourseImmutable}
                className={`h-11 px-6 rounded-xl text-sm font-bold ${
                  isFoodTheme
                    ? 'kid-action-btn bg-[#ef476f] text-white hover:bg-[#dd3f65]'
                    : isActivityTheme
                      ? 'kid-action-btn bg-[#1f7a50] text-white hover:bg-[#16623f]'
                      : 'bg-primary-teal text-white hover:bg-primary-teal/90'
                } ${isPublishing ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isPublishedCourseImmutable ? '已发布' : isPublishing ? '正在发布...' : '发布课程'}
              </button>
            </div>
            )}
          </section>
        </div>

      </main>
    </div>
    {selectedKnowledgeImage ? (
      <div
        className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-950/72 px-4 py-8"
        onClick={() => setSelectedKnowledgeImage(null)}
      >
        <div
          className="relative w-full max-w-5xl overflow-hidden rounded-[28px] bg-white shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setSelectedKnowledgeImage(null)}
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/92 text-slate-700 shadow-sm transition hover:bg-white"
            aria-label="关闭图片预览"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
          <img
            src={selectedKnowledgeImage.src}
            alt={selectedKnowledgeImage.title}
            className="block max-h-[85vh] w-full object-contain bg-slate-100"
          />
        </div>
      </div>
    ) : null}
    <InPageExternalViewer viewer={viewer} onClose={closeViewer} />
    </>
  );
}
