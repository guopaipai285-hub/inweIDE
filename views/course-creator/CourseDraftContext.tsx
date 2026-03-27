import React, { createContext, useContext, useMemo, useState } from 'react';
import { CourseConfig } from '../../types/course';
import { getCourseById } from '../../api/courses';

export type CourseType = 'pbl' | 'standard' | 'activity' | 'club';
export type NonPblCourseType = Exclude<CourseType, 'pbl'>;
export type EntryDifficulty = 'easy' | 'normal' | 'advanced';
export type ProductType = '实物模型' | '研究报告' | '多媒体展示' | '软件/APP原型' | '社区行动方案';
export type ResourceType = '文档' | '视频' | '图片' | '链接' | '工具';
export type ResourceStage = '课前' | '课中' | '课后';

const COURSE_TYPES: CourseType[] = ['pbl', 'standard', 'activity', 'club'];

export interface ResourceItem {
  id: string;
  name: string;
  type: ResourceType;
  stage: ResourceStage;
  url: string;
  notes: string;
}

export interface StandardDesignFields {
  unitTopic: string;
  keyKnowledge: string;
  misconceptions: string;
  practiceArrangement: string;
  homeworkBridge: string;
}

export interface ActivityDesignFields {
  experienceTheme: string;
  warmup: string;
  challengeTask: string;
  safetyNotice: string;
  reflectionPrompt: string;
}

export interface ClubDesignFields {
  clubTopic: string;
  toolList: string;
  creationSprint: string;
  showcasePlan: string;
  operationPlan: string;
}

export interface CourseDraft {
  integration: {
    source: 'standalone' | 'main-platform';
    projectId: string;
    projectTitle: string;
    returnTo: string;
    userName: string;
  };
  courseType: CourseType;
  preferences: {
    entryDifficulty: EntryDifficulty;
  };
  basicInfo: {
    title: string;
    subject: string;
    grade: string;
    classHours: string;
    summary: string;
    objectives: string;
  };
  coreDesign: {
    drivingQuestion: string;
    scenario: string;
    finalProduct: ProductType;
    milestones: string;
  };
  quickDesign: {
    coreTask: string;
    expectedOutcome: string;
    activityFlow: string;
    assessment: string;
    supportPlan: string;
    extension: string;
  };
  typedQuickDesign: {
    standard: StandardDesignFields;
    activity: ActivityDesignFields;
    club: ClubDesignFields;
  };
  resources: ResourceItem[];
  meta: {
    status: 'draft' | 'published';
    lastSavedAt: string;
    publishedAt: string;
  };
}

export interface CourseTopicSummary {
  id: string;
  title: string;
  lastSavedAt: string;
  status: 'draft' | 'published';
}

interface CourseDraftPointer {
  courseType: CourseType;
  topicId: string;
}

interface CourseDraftStore {
  version: 2;
  active: CourseDraftPointer | null;
  topicsByType: Record<CourseType, CourseTopicSummary[]>;
  draftsByType: Record<CourseType, Record<string, CourseDraft>>;
}

interface RuntimeContext {
  preset: string;
  bridgePatch: Partial<CourseDraft['integration']>;
}

interface CourseDraftContextValue {
  draft: CourseDraft;
  activeTopicId: string;
  activeTopic: CourseTopicSummary | null;
  hasUnsavedChanges: boolean;
  topicsByType: Record<CourseType, CourseTopicSummary[]>;
  getTopicDraft: (courseType: CourseType, topicId: string) => CourseDraft | null;
  setCourseType: (courseType: CourseType) => void;
  createTopic: (courseType: CourseType) => void;
  openTopic: (courseType: CourseType, topicId: string) => void;
  restorePublishedCourse: (
    course: CourseConfig,
    options?: { preferredCourseType?: CourseType; preferredTopicId?: string },
  ) => { courseType: CourseType; topicId: string };
  deleteTopic: (courseType: CourseType, topicId: string) => void;
  revertPublishedTopic: (courseType: CourseType, topicId: string) => void;
  updatePreferences: (patch: Partial<CourseDraft['preferences']>) => void;
  updateBasicInfo: (patch: Partial<CourseDraft['basicInfo']>) => void;
  updateCoreDesign: (patch: Partial<CourseDraft['coreDesign']>) => void;
  updateQuickDesign: (patch: Partial<CourseDraft['quickDesign']>) => void;
  updateTypedQuickDesign: <T extends NonPblCourseType>(
    courseType: T,
    patch: Partial<CourseDraft['typedQuickDesign'][T]>,
  ) => void;
  saveDraft: () => void;
  addResource: (item: Omit<ResourceItem, 'id'>) => void;
  removeResource: (id: string) => void;
  markPublished: (payload?: { projectId?: string; projectTitle?: string }) => void;
}

const STORAGE_KEY = 'futureide_course_creator_workspace_v2';
const LEGACY_STORAGE_KEY = 'futureide_course_creator_v1';

const emptyDraft: CourseDraft = {
  integration: {
    source: 'standalone',
    projectId: '',
    projectTitle: '',
    returnTo: '',
    userName: '',
  },
  courseType: 'pbl',
  preferences: {
    entryDifficulty: 'easy',
  },
  basicInfo: {
    title: '',
    subject: '',
    grade: '',
    classHours: '',
    summary: '',
    objectives: '',
  },
  coreDesign: {
    drivingQuestion: '',
    scenario: '',
    finalProduct: '实物模型',
    milestones: '',
  },
  quickDesign: {
    coreTask: '',
    expectedOutcome: '',
    activityFlow: '',
    assessment: '',
    supportPlan: '',
    extension: '',
  },
  typedQuickDesign: {
    standard: {
      unitTopic: '',
      keyKnowledge: '',
      misconceptions: '',
      practiceArrangement: '',
      homeworkBridge: '',
    },
    activity: {
      experienceTheme: '',
      warmup: '',
      challengeTask: '',
      safetyNotice: '',
      reflectionPrompt: '',
    },
    club: {
      clubTopic: '',
      toolList: '',
      creationSprint: '',
      showcasePlan: '',
      operationPlan: '',
    },
  },
  resources: [],
  meta: {
    status: 'draft',
    lastSavedAt: '',
    publishedAt: '',
  },
};

const ECO_ACTIVITY_DOC_URL = '/activity-assets/生态文明实践系列赛方案整合.docx';
const ECO_REFERENCE_TITLE = '国家水网 世纪画卷：数字河长科创实践系列赛';

const CourseDraftContext = createContext<CourseDraftContextValue | null>(null);

const createTypeRecord = <T,>(factory: () => T): Record<CourseType, T> => ({
  pbl: factory(),
  standard: factory(),
  activity: factory(),
  club: factory(),
});

const normalizeEntryDifficulty = (courseType: CourseType, next: EntryDifficulty): EntryDifficulty => {
  if (courseType === 'activity' || courseType === 'club') return 'normal';
  return next;
};

const isCourseType = (value: unknown): value is CourseType =>
  typeof value === 'string' && (COURSE_TYPES as string[]).includes(value);

const safeJsonParse = <T,>(value: string | null): T | null => {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
};

const ensureEcoReferenceResource = (resources: ResourceItem[]): ResourceItem[] => {
  const exists = resources.some((item) => item.url === ECO_ACTIVITY_DOC_URL);
  if (exists) return resources;
  return [
    ...resources,
    {
      id: 'preset_activity_eco_series_doc',
      name: '生态文明实践系列赛方案整合',
      type: '文档',
      stage: '课前',
      url: ECO_ACTIVITY_DOC_URL,
      notes: '塘桥街道活动资料',
    },
  ];
};

const normalizePublishedReferenceStatus = (draft: CourseDraft): CourseDraft => {
  if (draft.meta.status !== 'published') return draft;

  const linkedCourseId = draft.integration.projectId?.trim();
  if (!linkedCourseId) {
    return {
      ...draft,
      meta: {
        ...draft.meta,
        status: 'draft',
        publishedAt: '',
      },
    };
  }

  const linkedCourse = getCourseById(linkedCourseId);
  if (linkedCourse?.status === 'published') return draft;

  return {
    ...draft,
    integration: {
      ...draft.integration,
      projectId: '',
    },
    meta: {
      ...draft.meta,
      status: 'draft',
      publishedAt: '',
    },
  };
};

const mergeDraft = (draft: Partial<CourseDraft> | null): CourseDraft => {
  const courseType = isCourseType(draft?.courseType) ? draft.courseType : emptyDraft.courseType;
  return {
    ...emptyDraft,
    ...draft,
    courseType,
    integration: { ...emptyDraft.integration, ...(draft?.integration ?? {}) },
    preferences: { ...emptyDraft.preferences, ...(draft?.preferences ?? {}) },
    basicInfo: { ...emptyDraft.basicInfo, ...(draft?.basicInfo ?? {}) },
    coreDesign: { ...emptyDraft.coreDesign, ...(draft?.coreDesign ?? {}) },
    quickDesign: { ...emptyDraft.quickDesign, ...(draft?.quickDesign ?? {}) },
    typedQuickDesign: {
      standard: { ...emptyDraft.typedQuickDesign.standard, ...(draft?.typedQuickDesign?.standard ?? {}) },
      activity: { ...emptyDraft.typedQuickDesign.activity, ...(draft?.typedQuickDesign?.activity ?? {}) },
      club: { ...emptyDraft.typedQuickDesign.club, ...(draft?.typedQuickDesign?.club ?? {}) },
    },
    resources: Array.isArray(draft?.resources) ? draft.resources : [],
    meta: { ...emptyDraft.meta, ...(draft?.meta ?? {}) },
  };
};

const normalizeDraftForType = (courseType: CourseType, draft: Partial<CourseDraft> | CourseDraft | null): CourseDraft => {
  const merged = mergeDraft(draft);
  const normalized = {
    ...merged,
    courseType,
    preferences: {
      ...merged.preferences,
      entryDifficulty: normalizeEntryDifficulty(courseType, merged.preferences.entryDifficulty),
    },
  };
  return normalizePublishedReferenceStatus(normalized);
};

const mapCourseDifficultyToEntry = (difficulty: CourseConfig['difficulty']): EntryDifficulty => {
  if (difficulty === '高级' || difficulty === '挑战') return 'advanced';
  if (difficulty === '中级') return 'normal';
  return 'easy';
};

const inferCourseTypeFromCourse = (course: CourseConfig): CourseType => {
  if (isCourseType(course.sourceCourseType)) return course.sourceCourseType;

  const source = `${course.category} ${course.title} ${course.description}`.toLowerCase();
  if (/(标准|学科|语文|数学|科学|英语|物理|化学|生物|历史|地理)/.test(source)) return 'standard';
  if (/(活动|体验|营地|实践|研学|赛事|挑战赛)/.test(source)) return 'activity';
  if (/(社团|兴趣|工作坊|俱乐部)/.test(source)) return 'club';
  return 'pbl';
};

const inferCourseSubject = (course: CourseConfig) => {
  const source = `${course.category} ${course.title} ${course.description}`.toLowerCase();
  if (/(语文|阅读|写作)/.test(source)) return '语文';
  if (/(数学|几何|计算)/.test(source)) return '数学';
  if (/(科学|物理|化学|生物|实验)/.test(source)) return '科学';
  if (/(美术|艺术|设计|审美|造型)/.test(source)) return '艺术';
  if (/(编程|机器人|工程|技术|ai|智能)/.test(source)) return '信息科技';
  if (/(生态|社会|社区|综合实践)/.test(source)) return '综合实践';
  return '综合实践';
};

const inferCourseGrade = (course: CourseConfig) => {
  const source = `${course.title} ${course.description}`.toLowerCase();
  if (/(小学|启蒙|低段|高段)/.test(source)) return '小学';
  if (/(初中|中学|初阶)/.test(source)) return '初中';
  if (/(高中)/.test(source)) return '高中';
  return '小学高段';
};

const inferFinalProduct = (course: CourseConfig): ProductType => {
  const source = `${course.title} ${course.description}`.toLowerCase();
  if (/(模型|机器人|装置|原型|硬件)/.test(source)) return '实物模型';
  if (/(报告|研究|分析|调研)/.test(source)) return '研究报告';
  if (/(软件|app|程序|平台|系统)/.test(source)) return '软件/APP原型';
  if (/(方案|行动|倡议|社区)/.test(source)) return '社区行动方案';
  return '多媒体展示';
};

const flattenCourseLessonTitles = (course: CourseConfig) =>
  course.weeks.flatMap((week) => week.lessons.map((lesson) => lesson.title.trim()).filter(Boolean));

const flattenCourseSectionTitles = (course: CourseConfig) =>
  course.weeks.flatMap((week) =>
    week.lessons.flatMap((lesson) => lesson.sections.map((section) => section.title.trim()).filter(Boolean)),
  );

const collectCourseResources = (course: CourseConfig): ResourceItem[] => {
  const collected: ResourceItem[] = [];
  const seen = new Set<string>();

  course.weeks.forEach((week) => {
    week.lessons.forEach((lesson) => {
      lesson.sections.forEach((section) => {
        section.blocks.forEach((block) => {
          if (block.type === 'link' && block.url && !seen.has(block.url)) {
            seen.add(block.url);
            collected.push({
              id: createResourceId(),
              name: block.title || '课程链接',
              type: '链接',
              stage: '课中',
              url: block.url,
              notes: block.description || '',
            });
          }

          if (block.type === 'image' && block.src && !seen.has(block.src)) {
            seen.add(block.src);
            collected.push({
              id: createResourceId(),
              name: block.alt || block.caption || '课程图片',
              type: '图片',
              stage: '课中',
              url: block.src,
              notes: block.caption || '',
            });
          }

          if (block.type === 'video' && block.src && !seen.has(block.src)) {
            seen.add(block.src);
            collected.push({
              id: createResourceId(),
              name: block.title || '课程视频',
              type: '视频',
              stage: '课中',
              url: block.src,
              notes: '',
            });
          }
        });
      });
    });
  });

  return collected.slice(0, 8);
};

const buildDraftFromPublishedCourse = (
  course: CourseConfig,
  runtime: RuntimeContext,
  options?: { preferredCourseType?: CourseType },
): CourseDraft => {
  const courseType = options?.preferredCourseType ?? inferCourseTypeFromCourse(course);
  const weekTitles = course.weeks
    .map((week) => `第${week.weekNumber}周：${week.title}`.trim())
    .filter(Boolean);
  const lessonTitles = flattenCourseLessonTitles(course);
  const sectionTitles = flattenCourseSectionTitles(course);
  const resources = collectCourseResources(course);
  const assessmentSource = sectionTitles.slice(0, 4).join('；');
  const lessonFlow = lessonTitles.slice(0, 8).join(' → ');
  const objectives = [
    course.description.trim(),
    ...course.weeks.map((week) => week.description.trim()).filter(Boolean),
  ]
    .filter(Boolean)
    .slice(0, 4)
    .join('\n');

  let draft = normalizeDraftForType(courseType, {
    courseType,
    integration: {
      source: 'main-platform',
      projectId: course.id,
      projectTitle: course.title,
      returnTo: '/library',
      userName: course.authorName || course.author || '',
    },
    preferences: {
      entryDifficulty: mapCourseDifficultyToEntry(course.difficulty),
    },
    basicInfo: {
      title: course.title,
      subject: inferCourseSubject(course),
      grade: inferCourseGrade(course),
      classHours: `${course.totalLessons || lessonTitles.length || Math.max(course.totalWeeks * 4, 4)}课时`,
      summary: course.description || `${course.title}课程发布稿`,
      objectives,
    },
    coreDesign: {
      drivingQuestion: course.description || `围绕“${course.title}”继续推进课程设计与课堂实施。`,
      scenario: course.weeks[0]?.description || course.description || '',
      finalProduct: inferFinalProduct(course),
      milestones: weekTitles.join('\n'),
    },
    quickDesign: {
      coreTask: course.description || `继续完善《${course.title}》的课程任务链路。`,
      expectedOutcome: course.weeks.at(-1)?.description || `形成《${course.title}》的完整课堂成果与发布内容。`,
      activityFlow: lessonFlow || weekTitles.join(' → '),
      assessment: assessmentSource || lessonTitles.slice(0, 4).join('；'),
      supportPlan: '',
      extension: '',
    },
    typedQuickDesign: {
      ...emptyDraft.typedQuickDesign,
      standard: {
        unitTopic: course.title,
        keyKnowledge: lessonTitles.slice(0, 4).join('；'),
        misconceptions: '',
        practiceArrangement: lessonFlow,
        homeworkBridge: '',
      },
      activity: {
        experienceTheme: course.title,
        warmup: course.weeks[0]?.description || '',
        challengeTask: weekTitles.join('\n'),
        safetyNotice: '',
        reflectionPrompt: lessonTitles.at(-1) || '',
      },
      club: {
        clubTopic: course.title,
        toolList: resources.map((item) => item.name).join('；'),
        creationSprint: weekTitles.join('\n'),
        showcasePlan: course.weeks.at(-1)?.title || '',
        operationPlan: '',
      },
    },
    resources,
    meta: {
      status: course.status === 'published' ? 'published' : 'draft',
      lastSavedAt: new Date(course.updatedAt || Date.now()).toISOString(),
      publishedAt: course.publishedAt ? new Date(course.publishedAt).toISOString() : '',
    },
  });

  draft = withBridgePatch(draft, runtime.bridgePatch);
  return withSavedTime(draft);
};

const withSavedTime = (next: CourseDraft): CourseDraft => ({
  ...next,
  meta: {
    ...next.meta,
    lastSavedAt: new Date().toISOString(),
  },
});

const withBridgePatch = (
  draft: CourseDraft,
  patch: Partial<CourseDraft['integration']>,
): CourseDraft => {
  if (!Object.keys(patch).length) return draft;
  return {
    ...draft,
    integration: {
      ...draft.integration,
      ...patch,
    },
  };
};

const createEcoActivityReferenceDraft = (runtime: RuntimeContext): CourseDraft => {
  let draft = normalizeDraftForType('activity', {
    courseType: 'activity',
    preferences: { entryDifficulty: 'normal' },
    basicInfo: {
      title: ECO_REFERENCE_TITLE,
      subject: '综合实践',
      grade: '小学1-3年级',
      classHours: '3次活动',
      summary: '孩子们会来到张家浜边，看看鸟、测测水、认认树，再用 AI 画出 10 年后的绿水青山，最后用显微镜（xiǎn wēi jìng）看看一滴河水里的小秘密。',
      objectives: [
        '会用望远镜（wàng yuǎn jìng）、试纸（shì zhǐ）和 AI 认识张家浜。',
        '会用显微镜（xiǎn wēi jìng）观察羽毛（yǔ máo）、叶子和水滴。',
        '能画出“未来张家浜”，说出自己的护水小行动。',
      ].join('\n'),
    },
    coreDesign: {
      drivingQuestion: '如果一滴河水被放大 1000 倍，里面会藏着怎样的宇宙？如果在张家浜的岸边，用 AI 画出 10 年后的绿水青山，会有多惊艳？',
      scenario: '2026 年 3 月 22 日起，孩子们化身“数字小河长”，在张家浜完成看、测、画、观察三次活动挑战。',
      finalProduct: '水质观察记录 + 未来张家浜动态海报 + 水生态健康报告',
      milestones: '3 月 22 日 水网探护者\n3 月 28 日 世纪水网画卷\n3 月 29 日 微观水滴纪元',
    },
    quickDesign: {
      coreTask: '做一名“数字小河长”，完成巡河、测水、认植物、画未来、看显微世界三次挑战。',
      expectedOutcome: '完成一张水质观察记录、一张未来张家浜动态海报和一份《水生态健康报告》。',
      activityFlow: '3 月 22 日 水网探护者（13:30-15:30）\n3 月 28 日 世纪水网画卷（13:30-15:30）\n3 月 29 日 微观水滴纪元（13:30-15:30）',
      assessment: '看得认真、记录清楚、敢说想法、能完成作品',
      supportPlan: '',
      extension: '',
    },
    typedQuickDesign: {
      ...emptyDraft.typedQuickDesign,
      activity: {
        experienceTheme: '国家水网 世纪画卷 · 数字小河长',
        warmup: '想一想：如果一滴河水被放大 1000 倍，里面会藏着怎样的宇宙？',
        challengeTask: '水网探护者：张家浜“小河长”宏观水质与生态科考\n世纪水网画卷：AI 创想与动态海报\n微观水滴纪元：水生标本采集与显微科学实验',
        safetyNotice: '排队走、听口令、不下水、不追跑；采样和实验都跟着老师一步一步做。',
        reflectionPrompt: '今天你最想保护张家浜的什么？你准备怎么做？',
      },
    },
  });
  draft = {
    ...draft,
    resources: ensureEcoReferenceResource(draft.resources),
  };
  draft = withBridgePatch(draft, runtime.bridgePatch);
  return withSavedTime(draft);
};

const createEmptyStore = (): CourseDraftStore => ({
  version: 2,
  active: null,
  topicsByType: createTypeRecord(() => []),
  draftsByType: createTypeRecord(() => ({})),
});

const parseRuntimeContext = (): RuntimeContext => {
  if (typeof window === 'undefined') {
    return { preset: '', bridgePatch: {} };
  }
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('projectId') ?? '';
  const projectTitle = params.get('projectTitle') ?? '';
  const returnTo = params.get('returnTo') ?? '';
  const userName = params.get('userName') ?? '';
  const hasBridgeParams = Boolean(projectId || projectTitle || returnTo || userName);

  return {
    preset: (params.get('preset') ?? '').trim().toLowerCase(),
    bridgePatch: hasBridgeParams
      ? {
          source: 'main-platform',
          projectId,
          projectTitle,
          returnTo,
          userName,
        }
      : {},
  };
};

const toTopicSummary = (topicId: string, draft: CourseDraft): CourseTopicSummary => ({
  id: topicId,
  title: draft.basicInfo.title.trim() || '未命名课题',
  lastSavedAt: draft.meta.lastSavedAt,
  status: draft.meta.status,
});

const toTimestamp = (value: string): number => {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const sortTopicsByRecent = (a: CourseTopicSummary, b: CourseTopicSummary) => {
  const delta = toTimestamp(b.lastSavedAt) - toTimestamp(a.lastSavedAt);
  if (delta !== 0) return delta;
  return a.id.localeCompare(b.id);
};

const upsertTopicSummary = (list: CourseTopicSummary[], summary: CourseTopicSummary): CourseTopicSummary[] => {
  const filtered = list.filter((item) => item.id !== summary.id);
  return [...filtered, summary].sort(sortTopicsByRecent);
};

const createTopicId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `topic_${crypto.randomUUID()}`;
  }
  return `topic_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
};

const createResourceId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `resource_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
};

const persist = (next: CourseDraftStore) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
};

const upsertDraftInStore = (
  store: CourseDraftStore,
  pointer: CourseDraftPointer,
  draft: CourseDraft,
): CourseDraftStore => ({
  ...store,
  draftsByType: {
    ...store.draftsByType,
    [pointer.courseType]: {
      ...store.draftsByType[pointer.courseType],
      [pointer.topicId]: draft,
    },
  },
  topicsByType: {
    ...store.topicsByType,
    [pointer.courseType]: upsertTopicSummary(store.topicsByType[pointer.courseType], toTopicSummary(pointer.topicId, draft)),
  },
});

const setActiveDraft = (
  store: CourseDraftStore,
  pointer: CourseDraftPointer,
  draft: CourseDraft,
): CourseDraftStore => ({
  ...upsertDraftInStore(store, pointer, draft),
  active: pointer,
});

const getLatestTopicPointerForType = (store: CourseDraftStore, courseType: CourseType): CourseDraftPointer | null => {
  const latestBySummary = store.topicsByType[courseType][0]?.id;
  if (latestBySummary && store.draftsByType[courseType][latestBySummary]) {
    return { courseType, topicId: latestBySummary };
  }
  const fallbackId = Object.keys(store.draftsByType[courseType])[0];
  if (!fallbackId) return null;
  return { courseType, topicId: fallbackId };
};

const getLatestPointerAcrossTypes = (store: CourseDraftStore): CourseDraftPointer | null => {
  let best: CourseDraftPointer | null = null;
  let bestTime = -1;

  COURSE_TYPES.forEach((courseType) => {
    const candidate = getLatestTopicPointerForType(store, courseType);
    if (!candidate) return;
    const candidateDraft = store.draftsByType[courseType][candidate.topicId];
    const candidateTime = toTimestamp(candidateDraft?.meta.lastSavedAt ?? '');
    if (candidateTime > bestTime) {
      best = candidate;
      bestTime = candidateTime;
    }
  });

  return best;
};

const activateExistingTopic = (
  store: CourseDraftStore,
  pointer: CourseDraftPointer,
  runtime: RuntimeContext,
): CourseDraftStore => {
  const current = store.draftsByType[pointer.courseType][pointer.topicId];
  if (!current) return store;
  const patched = withBridgePatch(normalizeDraftForType(pointer.courseType, current), runtime.bridgePatch);
  return setActiveDraft(store, pointer, patched);
};

const findTopicPointerForPublishedCourse = (
  store: CourseDraftStore,
  course: CourseConfig,
  preferredCourseType?: CourseType,
  preferredTopicId?: string,
): CourseDraftPointer | null => {
  if (preferredTopicId) {
    if (preferredCourseType && store.draftsByType[preferredCourseType][preferredTopicId]) {
      return { courseType: preferredCourseType, topicId: preferredTopicId };
    }

    for (const courseType of COURSE_TYPES) {
      if (store.draftsByType[courseType][preferredTopicId]) {
        return { courseType, topicId: preferredTopicId };
      }
    }
  }

  const candidateTypes = preferredCourseType ? [preferredCourseType] : COURSE_TYPES;

  for (const courseType of candidateTypes) {
    for (const [topicId, draft] of Object.entries(store.draftsByType[courseType])) {
      if (draft.integration.projectId && draft.integration.projectId === course.id) {
        return { courseType, topicId };
      }
    }
  }

  const titleAuthorMatches: CourseDraftPointer[] = [];

  for (const courseType of candidateTypes) {
    for (const [topicId, draft] of Object.entries(store.draftsByType[courseType])) {
      const sameTitle = draft.basicInfo.title.trim() && draft.basicInfo.title.trim() === course.title.trim();
      const sameAuthor = (draft.integration.userName || '').trim() === (course.authorName || course.author || '').trim();
      if (sameTitle && sameAuthor) {
        titleAuthorMatches.push({ courseType, topicId });
      }
    }
  }

  if (titleAuthorMatches.length === 1) {
    return titleAuthorMatches[0];
  }

  return null;
};

const createDraftForNewTopic = (courseType: CourseType, runtime: RuntimeContext): CourseDraft => {
  let draft = normalizeDraftForType(courseType, { courseType });
  draft = withBridgePatch(draft, runtime.bridgePatch);
  return withSavedTime(draft);
};

const createTopicAndActivate = (
  store: CourseDraftStore,
  courseType: CourseType,
  runtime: RuntimeContext,
): CourseDraftStore => {
  const pointer = { courseType, topicId: createTopicId() };
  return setActiveDraft(store, pointer, createDraftForNewTopic(courseType, runtime));
};

const removeTopicFromStore = (
  store: CourseDraftStore,
  courseType: CourseType,
  topicId: string,
): CourseDraftStore => {
  const nextDraftMap = { ...store.draftsByType[courseType] };
  delete nextDraftMap[topicId];

  return {
    ...store,
    active:
      store.active?.courseType === courseType && store.active.topicId === topicId
        ? null
        : store.active,
    draftsByType: {
      ...store.draftsByType,
      [courseType]: nextDraftMap,
    },
    topicsByType: {
      ...store.topicsByType,
      [courseType]: store.topicsByType[courseType].filter((item) => item.id !== topicId),
    },
  };
};

const revertPublishedTopicInStore = (
  store: CourseDraftStore,
  courseType: CourseType,
  topicId: string,
): CourseDraftStore => {
  const currentDraft = store.draftsByType[courseType][topicId];
  if (!currentDraft) return store;

  const nextDraft: CourseDraft = {
    ...currentDraft,
    integration: {
      ...currentDraft.integration,
      projectId: '',
    },
    meta: {
      ...currentDraft.meta,
      status: 'draft',
      publishedAt: '',
    },
  };

  return upsertDraftInStore(store, { courseType, topicId }, nextDraft);
};

const hasTopicMatching = (
  store: CourseDraftStore,
  courseType: CourseType,
  checker: (draft: CourseDraft) => boolean,
) => Object.values(store.draftsByType[courseType]).some((draft) => checker(draft));

const isEcoReferenceDraft = (draft: CourseDraft) => draft.basicInfo.title.includes('生态文明实践系列赛')
  || draft.basicInfo.title.includes('蓝脉绿网')
  || draft.basicInfo.title.includes('国家水网')
  || draft.basicInfo.title.includes('数字河长')
  || draft.resources.some((item) => item.url === ECO_ACTIVITY_DOC_URL);

const ensureReferenceTopics = (store: CourseDraftStore, runtime: RuntimeContext): CourseDraftStore => {
  let next = store;
  const ecoTopicIds = Object.entries(next.draftsByType.activity)
    .filter(([, draft]) => isEcoReferenceDraft(draft))
    .map(([topicId]) => topicId);

  if (!ecoTopicIds.length) {
    const pointer = { courseType: 'activity' as const, topicId: createTopicId() };
    next = upsertDraftInStore(next, pointer, createEcoActivityReferenceDraft(runtime));
    return next;
  }

  const latestEcoDraft = createEcoActivityReferenceDraft(runtime);
  ecoTopicIds.forEach((topicId) => {
    const previous = next.draftsByType.activity[topicId];
    if (!previous) return;
    next = upsertDraftInStore(next, { courseType: 'activity', topicId }, {
      ...latestEcoDraft,
      integration: {
        ...latestEcoDraft.integration,
        ...previous.integration,
      },
      meta: {
        ...latestEcoDraft.meta,
        status: previous.meta.status,
        publishedAt: previous.meta.publishedAt,
        lastSavedAt: previous.meta.lastSavedAt || latestEcoDraft.meta.lastSavedAt,
      },
    });
  });

  return next;
};

const parseWorkspace = (raw: unknown): CourseDraftStore | null => {
  const value = raw as Partial<CourseDraftStore> | null;
  if (!value || value.version !== 2) return null;

  const draftsByType = createTypeRecord(() => ({} as Record<string, CourseDraft>));
  const topicsByType = createTypeRecord(() => [] as CourseTopicSummary[]);

  COURSE_TYPES.forEach((courseType) => {
    const rawDraftMap = (value.draftsByType as Record<string, Record<string, Partial<CourseDraft>>> | undefined)?.[courseType];
    if (rawDraftMap && typeof rawDraftMap === 'object') {
      Object.entries(rawDraftMap).forEach(([topicId, draft]) => {
        if (!topicId) return;
        draftsByType[courseType][topicId] = normalizeDraftForType(courseType, draft ?? null);
      });
    }

    const rawTopics = Array.isArray(value.topicsByType?.[courseType])
      ? (value.topicsByType?.[courseType] as CourseTopicSummary[])
      : [];

    const seen = new Set<string>();
    rawTopics.forEach((item) => {
      if (!item || typeof item.id !== 'string' || !item.id || seen.has(item.id)) return;
      seen.add(item.id);
      const linkedDraft = draftsByType[courseType][item.id];
      topicsByType[courseType].push({
        id: item.id,
        title: typeof item.title === 'string' && item.title.trim()
          ? item.title
          : linkedDraft?.basicInfo.title.trim() || '未命名课题',
        lastSavedAt: typeof item.lastSavedAt === 'string'
          ? item.lastSavedAt
          : linkedDraft?.meta.lastSavedAt || '',
        status: item.status === 'published'
          ? 'published'
          : linkedDraft?.meta.status === 'published'
            ? 'published'
            : 'draft',
      });
    });

    Object.entries(draftsByType[courseType]).forEach(([topicId, draft]) => {
      if (seen.has(topicId)) return;
      topicsByType[courseType].push(toTopicSummary(topicId, draft));
    });

    topicsByType[courseType].sort(sortTopicsByRecent);
  });

  let active: CourseDraftPointer | null = null;
  if (isCourseType(value.active?.courseType) && typeof value.active?.topicId === 'string') {
    const pointer = value.active as CourseDraftPointer;
    if (draftsByType[pointer.courseType][pointer.topicId]) {
      active = pointer;
    }
  }

  if (!active) {
    active = getLatestPointerAcrossTypes({
      version: 2,
      active: null,
      topicsByType,
      draftsByType,
    });
  }

  return {
    version: 2,
    active,
    topicsByType,
    draftsByType,
  };
};

const ensureStoreReady = (store: CourseDraftStore, runtime: RuntimeContext): CourseDraftStore => {
  const pointer =
    store.active && store.draftsByType[store.active.courseType][store.active.topicId]
      ? store.active
      : getLatestPointerAcrossTypes(store);

  if (!pointer) {
    return createTopicAndActivate(store, 'pbl', runtime);
  }

  return activateExistingTopic(store, pointer, runtime);
};

const buildStoreFromLegacy = (legacy: Partial<CourseDraft> | null, runtime: RuntimeContext): CourseDraftStore => {
  let draft = mergeDraft(legacy);
  draft = withBridgePatch(draft, runtime.bridgePatch);
  if (!draft.meta.lastSavedAt) {
    draft = withSavedTime(draft);
  }

  const pointer = { courseType: draft.courseType, topicId: createTopicId() };
  const store = createEmptyStore();
  return setActiveDraft(store, pointer, draft);
};

const getInitialStore = (runtime: RuntimeContext): CourseDraftStore => {
  const v2 = parseWorkspace(safeJsonParse<unknown>(localStorage.getItem(STORAGE_KEY)));
  if (v2) {
    const withReferences = ensureReferenceTopics(v2, runtime);
    const ready = ensureStoreReady(withReferences, runtime);
    persist(ready);
    return ready;
  }

  const legacy = safeJsonParse<Partial<CourseDraft>>(localStorage.getItem(LEGACY_STORAGE_KEY));
  const fromLegacy = buildStoreFromLegacy(legacy, runtime);
  const withReferences = ensureReferenceTopics(fromLegacy, runtime);
  const ready = ensureStoreReady(withReferences, runtime);
  persist(ready);
  return ready;
};

interface CourseDraftProviderProps {
  children: React.ReactNode;
  preset?: string;
  bridgePatch?: Partial<CourseDraft['integration']>;
}

export function CourseDraftProvider({
  children,
  preset = '',
  bridgePatch = {}
}: CourseDraftProviderProps) {
  const runtimeContext = useMemo(() => ({
    preset,
    bridgePatch
  }), [preset, bridgePatch]);
  const [store, setStore] = useState<CourseDraftStore>(() => getInitialStore(runtimeContext));
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const updateStore = (updater: (prev: CourseDraftStore) => CourseDraftStore) => {
    setStore((prev) => {
      const next = ensureStoreReady(updater(prev), runtimeContext);
      persist(next);
      return next;
    });
  };

  React.useEffect(() => {
    const handleCoursesUpdated = (event: Event) => {
      const detail = (event as CustomEvent<{ courseId?: string; action?: string }>).detail;
      if (!detail?.courseId || detail.action !== 'deleted') return;

      updateStore((prevStore) => {
        let nextStore = prevStore;
        (Object.keys(prevStore.draftsByType) as CourseType[]).forEach((courseType) => {
          Object.entries(prevStore.draftsByType[courseType]).forEach(([topicId, topicDraft]) => {
            if (topicDraft.integration.projectId === detail.courseId) {
              nextStore = revertPublishedTopicInStore(nextStore, courseType, topicId);
            }
          });
        });
        return nextStore;
      });
    };

    window.addEventListener('futureide:courses-updated', handleCoursesUpdated as EventListener);
    return () => {
      window.removeEventListener('futureide:courses-updated', handleCoursesUpdated as EventListener);
    };
  }, []);

  React.useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('futureide:course-creator-dirty-changed', {
        detail: { dirty: hasUnsavedChanges },
      }),
    );
  }, [hasUnsavedChanges]);

  const activePointer = store.active!;
  const activeDraft = store.draftsByType[activePointer.courseType][activePointer.topicId]!;
  const activeTopic = store.topicsByType[activePointer.courseType].find((item) => item.id === activePointer.topicId) ?? null;

  const value = useMemo<CourseDraftContextValue>(() => {
    const updateActiveDraft = (updater: (prev: CourseDraft) => CourseDraft) => {
      updateStore((prevStore) => {
        const pointer = prevStore.active!;
        const currentDraft = prevStore.draftsByType[pointer.courseType][pointer.topicId]!;
        const nextDraft = withSavedTime(
          withBridgePatch(
            normalizeDraftForType(pointer.courseType, updater(currentDraft)),
            runtimeContext.bridgePatch,
          ),
        );
        return setActiveDraft(prevStore, pointer, nextDraft);
      });
      setHasUnsavedChanges(true);
    };

    return {
      draft: activeDraft,
      activeTopicId: activePointer.topicId,
      activeTopic,
      hasUnsavedChanges,
      topicsByType: store.topicsByType,
      getTopicDraft: (courseType, topicId) => store.draftsByType[courseType][topicId] ?? null,
      setCourseType: (courseType) => {
        updateStore((prevStore) => {
          const latest = getLatestTopicPointerForType(prevStore, courseType);
          if (latest) return activateExistingTopic(prevStore, latest, runtimeContext);
          return createTopicAndActivate(prevStore, courseType, runtimeContext);
        });
        setHasUnsavedChanges(false);
      },
      createTopic: (courseType) => {
        updateStore((prevStore) => createTopicAndActivate(prevStore, courseType, runtimeContext));
        setHasUnsavedChanges(false);
      },
      openTopic: (courseType, topicId) => {
        updateStore((prevStore) => {
          if (prevStore.draftsByType[courseType][topicId]) {
            return activateExistingTopic(prevStore, { courseType, topicId }, runtimeContext);
          }
          const latest = getLatestTopicPointerForType(prevStore, courseType);
          if (latest) return activateExistingTopic(prevStore, latest, runtimeContext);
          return createTopicAndActivate(prevStore, courseType, runtimeContext);
        });
        setHasUnsavedChanges(false);
      },
      restorePublishedCourse: (course, options) => {
        const courseType = options?.preferredCourseType ?? inferCourseTypeFromCourse(course);
        let resolvedPointer: CourseDraftPointer | null = null;

        updateStore((prevStore) => {
          const matchedPointer = findTopicPointerForPublishedCourse(
            prevStore,
            course,
            courseType,
            options?.preferredTopicId || course.sourceTopicId,
          );
          const topicId = matchedPointer?.topicId || options?.preferredTopicId || course.sourceTopicId || createTopicId();
          resolvedPointer = {
            courseType: matchedPointer?.courseType || courseType,
            topicId,
          };
          const nextDraft = buildDraftFromPublishedCourse(course, runtimeContext, {
            preferredCourseType: courseType,
          });
          return setActiveDraft(prevStore, resolvedPointer, nextDraft);
        });
        setHasUnsavedChanges(false);

        return resolvedPointer ?? {
          courseType,
          topicId: options?.preferredTopicId || course.sourceTopicId || createTopicId(),
        };
      },
      deleteTopic: (courseType, topicId) => {
        updateStore((prevStore) => removeTopicFromStore(prevStore, courseType, topicId));
        setHasUnsavedChanges(false);
      },
      revertPublishedTopic: (courseType, topicId) => {
        updateStore((prevStore) => revertPublishedTopicInStore(prevStore, courseType, topicId));
        setHasUnsavedChanges(false);
      },
      updatePreferences: (patch) => {
        updateActiveDraft((prevDraft) => ({
          ...prevDraft,
          preferences: {
            ...prevDraft.preferences,
            ...patch,
            entryDifficulty: normalizeEntryDifficulty(
              prevDraft.courseType,
              patch.entryDifficulty ?? prevDraft.preferences.entryDifficulty,
            ),
          },
        }));
      },
      updateBasicInfo: (patch) => {
        updateActiveDraft((prevDraft) => ({
          ...prevDraft,
          basicInfo: {
            ...prevDraft.basicInfo,
            ...patch,
          },
        }));
      },
      updateQuickDesign: (patch) => {
        updateActiveDraft((prevDraft) => ({
          ...prevDraft,
          quickDesign: {
            ...prevDraft.quickDesign,
            ...patch,
          },
        }));
      },
      updateTypedQuickDesign: (courseType, patch) => {
        updateActiveDraft((prevDraft) => ({
          ...prevDraft,
          typedQuickDesign: {
            ...prevDraft.typedQuickDesign,
            [courseType]: {
              ...prevDraft.typedQuickDesign[courseType],
              ...patch,
            },
          },
        }));
      },
      saveDraft: () => {
        updateActiveDraft((prevDraft) => ({ ...prevDraft }));
        setHasUnsavedChanges(false);
      },
      updateCoreDesign: (patch) => {
        updateActiveDraft((prevDraft) => ({
          ...prevDraft,
          coreDesign: {
            ...prevDraft.coreDesign,
            ...patch,
          },
        }));
      },
      addResource: (item) => {
        updateActiveDraft((prevDraft) => ({
          ...prevDraft,
          resources: [...prevDraft.resources, { ...item, id: createResourceId() }],
        }));
      },
      removeResource: (id) => {
        updateActiveDraft((prevDraft) => ({
          ...prevDraft,
          resources: prevDraft.resources.filter((resource) => resource.id !== id),
        }));
      },
      markPublished: (payload) => {
        updateActiveDraft((prevDraft) => ({
          ...prevDraft,
          integration: {
            ...prevDraft.integration,
            projectId: payload?.projectId ?? prevDraft.integration.projectId,
            projectTitle: payload?.projectTitle ?? prevDraft.integration.projectTitle,
          },
          meta: {
            ...prevDraft.meta,
            status: 'published',
            publishedAt: new Date().toISOString(),
          },
        }));
        setHasUnsavedChanges(false);
      },
    };
  }, [activeDraft, activePointer.topicId, activeTopic, hasUnsavedChanges, runtimeContext.bridgePatch, store.draftsByType, store.topicsByType]);

  return (
    <CourseDraftContext.Provider value={value}>
      {children}
    </CourseDraftContext.Provider>
  );
}

export function useCourseDraft() {
  const context = useContext(CourseDraftContext);
  if (!context) {
    throw new Error('useCourseDraft must be used inside CourseDraftProvider');
  }
  return context;
}
