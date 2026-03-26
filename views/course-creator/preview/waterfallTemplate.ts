import {
  CourseDraft,
  CourseType,
  EntryDifficulty,
  ResourceItem,
} from '../CourseDraftContext';

export type ModuleTone = 'teal' | 'emerald' | 'slate' | 'amber';

export interface StandardReference {
  id: string;
  title: string;
  source: string;
  keyPoint: string;
  url: string;
  image?: string;
}

export interface LessonMinimalTemplate {
  objective: string;
  activity: string;
  output: string;
  assessment: string;
}

export interface SegmentChecklist {
  title: string;
  note?: string;
  items: string[];
}

export interface SegmentKnowledgeCard {
  title: string;
  points: string[];
  media?: SegmentKnowledgeMedia[];
}

export interface SegmentKnowledgeMedia {
  type: 'image' | 'gif' | 'video';
  title: string;
  url: string;
  note?: string;
  thumbnail?: string;
}

export interface SegmentQa {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface SegmentSubmission {
  label: string;
  placeholder: string;
  allowUpload?: boolean;
  requireUpload?: boolean;
  uploadLabel?: string;
  helperText?: string;
}

export interface SegmentResource {
  title: string;
  url: string;
  note?: string;
  image?: string;
}

export interface SegmentPracticeCard {
  mode: 'worksheet' | 'game' | 'homework' | 'annotate' | 'canvas' | 'prompt_builder';
  title: string;
  guide: string;
  worksheetPrompts?: string[];
  game?: SegmentQa;
  homework?: {
    textLabel: string;
    textPlaceholder: string;
    requirePhoto?: boolean;
    photoLabel?: string;
  };
  annotate?: {
    noteLabel: string;
    notePlaceholder: string;
    targetHints: string[];
    requireText?: boolean;
    requireImage?: boolean;
    minStrokes?: number;
  };
  canvas?: {
    textLabel: string;
    textPlaceholder: string;
    inspirationPrompts: string[];
    aiActionLabel?: string;
  };
  promptBuilder?: {
    searchSuggestions: string[];
    categories: Array<{
      id: string;
      label: string;
      options: string[];
    }>;
    noteLabel?: string;
    notePlaceholder?: string;
  };
}

export interface LessonSegmentTemplate {
  id: string;
  title: string;
  duration: string;
  description: string;
  knowledgeCard?: SegmentKnowledgeCard;
  practiceCard?: SegmentPracticeCard;
  checklist?: SegmentChecklist;
  qa?: SegmentQa;
  submission?: SegmentSubmission;
  resources?: SegmentResource[];
}

export interface WaterfallLesson {
  id: string;
  order: number;
  title: string;
  duration: string;
  description: string;
  image?: string;
  minimalTemplate: LessonMinimalTemplate;
  segments: LessonSegmentTemplate[];
}

export interface WaterfallModule {
  id: string;
  phase: string;
  title: string;
  icon: string;
  tone: ModuleTone;
  duration: string;
  image?: string;
  tools: string[];
  objectives: string[];
  lessons: WaterfallLesson[];
}

export interface CourseWaterfallTemplate {
  title: string;
  subtitle: string;
  summary: string;
  heroImage?: string;
  courseTypeLabel: string;
  difficultyLabel: string;
  standards: StandardReference[];
  modules: WaterfallModule[];
}

export interface TemplateOverrides {
  moduleTitles: Record<number, string>;
  lessonTitles: Record<number, string>;
  lessonObjectives: Record<number, string>;
}

export interface TemplateOverridePatch {
  moduleTitles?: Record<number, string>;
  lessonTitles?: Record<number, string>;
  lessonObjectives?: Record<number, string>;
}

export interface TemplateGenerationEnhancement {
  summary?: string;
  standards?: StandardReference[];
  extraResources?: SegmentResource[];
}

export const typeLabels: Record<CourseType, string> = {
  pbl: 'PBL 项目式学习',
  standard: '标准学科课程',
  activity: '活动/体验类课程',
  club: '社团/兴趣类课程',
};

export const modeLabels: Record<EntryDifficulty, string> = {
  easy: '轻量录入',
  normal: '标准录入',
  advanced: '进阶录入',
};

const LEGACY_PBL_PRESET_RESOURCE_URL = '/pbl-assets/pbl-applied-aesthetics-framework.xlsx';

const STANDARD_LIBRARY: Record<string, StandardReference> = {
  sh_project_based_2023: {
    id: 'sh_project_based_2023',
    title: '《关于实施项目化学习推动义务教育育人方式改革的指导意见》',
    source: '上海市教委（沪教委基〔2023〕24号，2023-09-01）',
    keyPoint: '国家课程中每学期学科项目化学习课时不低于 5%，地方课程和校本课程不低于 5%。',
    url: 'https://edu.sh.gov.cn/xxgk2_zdgz_jcjy_01/20230901/d22c1043024d4d0e9d32b85fd3392186.html',
  },
  cn_curriculum_2022: {
    id: 'cn_curriculum_2022',
    title: '《义务教育课程方案和课程标准（2022年版）》',
    source: '教育部（教材〔2022〕2号，2022-03-25）',
    keyPoint: '强调核心素养导向、学段衔接、教-学-评一致，要求加强课程实施管理与教学改革。',
    url: 'https://edu.sh.gov.cn/mbjy_xwzx/20220707/3ca1ad4df67e45abb4290d8147d32305.html',
  },
  sh_course_implementation_2026: {
    id: 'sh_course_implementation_2026',
    title: '《关于印发2026年春季中小学教学用书目录的通知》',
    source: '上海市教委（沪教委基〔2025〕33号，2026-01-05 发布）',
    keyPoint: '明确教学用书选用需根据中小学课程实施方案（办法）及课程计划执行。',
    url: 'https://edu.sh.gov.cn/xxgk2_zdgz_jcjy_04/20260104/665a9f94e26543cf8a2be770a2d4af61.html',
  },
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const splitText = (value: string) => value
  .split(/\n|。|；|;|!|！|\?|？/)
  .map((item) => item.trim())
  .filter(Boolean);

const parseClassHours = (value: string) => {
  const matched = value.match(/(\d+)/);
  if (!matched) return 0;
  const num = Number(matched[1]);
  return Number.isFinite(num) ? num : 0;
};

const getLessonCount = (draft: CourseDraft) => {
  const parsed = parseClassHours(draft.basicInfo.classHours);
  const byDifficulty: Record<EntryDifficulty, number> = {
    easy: 4,
    normal: 4,
    advanced: 6,
  };
  const base = parsed > 0 ? parsed : byDifficulty[draft.preferences.entryDifficulty];
  return clamp(base, draft.preferences.entryDifficulty === 'easy' ? 3 : 4, 8);
};

const normalizeLessonTitle = (value: string) => {
  const cleaned = value.replace(/^第\s*\d+\s*课时[:：]\s*/, '').trim();
  return cleaned || value.trim();
};

const pickResources = (resources: ResourceItem[], fallbackResources: SegmentResource[] = []): SegmentResource[] => {
  const visibleResources = resources.filter((item) => item.url !== LEGACY_PBL_PRESET_RESOURCE_URL);

  if (!visibleResources.length) {
    if (fallbackResources.length) return fallbackResources.slice(0, 4);
    return [
      {
        title: '国家中小学智慧教育平台',
        url: 'https://basic.smartedu.cn/',
        note: '用于补充公开课程与任务素材。',
      },
      {
        title: '上海智慧教育平台',
        url: 'https://www.sh.smartedu.cn/',
        note: '可按学段与学科筛选本地课程资源。',
      },
    ];
  }

  return visibleResources.slice(0, 4).map((item) => ({
    title: item.name,
    url: item.url || '#',
    note: `${item.stage} · ${item.type}${item.notes ? ` · ${item.notes}` : ''}`,
    image: item.type === '图片' ? item.url : undefined,
  }));
};

const defaultAssessment = (courseType: CourseType, draft: CourseDraft) => {
  if (draft.quickDesign.assessment.trim()) return draft.quickDesign.assessment.trim();
  if (courseType === 'pbl') return '过程观察 + 阶段产出检查 + 成果展示答辩';
  if (courseType === 'standard') return '课堂练习 + 迁移任务 + 当堂反馈';
  if (courseType === 'activity') return '参与度观察 + 作品展示 + 反思记录';
  return '作品完成度 + 协作表现 + 社团展示反馈';
};

const getArchetypeLessonFallbacks = (
  courseType: CourseType,
  profile: CourseContentProfile,
) => {
  if (courseType === 'pbl') {
    if (profile.archetype === 'engineering') {
      return ['场景观察', '任务拆解', '方案草图', '结构验证', '原型制作', '数据优化', '展示答辩', '迁移反思'];
    }
    if (profile.archetype === 'inquiry') {
      return ['现象观察', '问题提出', '证据采集', '实验分析', '方案形成', '行动发布', '表达交流', '迁移反思'];
    }
    if (profile.archetype === 'design') {
      return ['用户观察', '需求定义', '创意发散', '方案打样', '视觉优化', '展陈表达', '答辩复盘', '迁移升级'];
    }
    if (profile.archetype === 'analysis') {
      return ['问题界定', '数据采集', '模型搭建', '方案比选', '结果优化', '成果表达', '应用迁移', '复盘升级'];
    }
    if (profile.archetype === 'expression') {
      return ['素材收集', '故事整理', '创意表达', '作品制作', '展示优化', '公开发布', '反馈吸收', '复盘迁移'];
    }
    return ['问题导入', '任务理解', '方案设计', '实践制作', '成果发布', '复盘迁移'];
  }

  if (profile.subject === 'math' || profile.archetype === 'analysis') {
    return ['概念建模', '示例拆解', '变式练习', '当堂反馈', '综合应用', '挑战提升'];
  }
  if (profile.subject === 'science' || profile.archetype === 'inquiry') {
    return ['现象观察', '提出假设', '实验验证', '证据解释', '应用表达', '迁移挑战'];
  }
  if (profile.subject === 'art' || profile.archetype === 'design' || profile.archetype === 'expression') {
    return ['审美观察', '创意构思', '方案打样', '作品优化', '展示表达', '反思迁移'];
  }
  if (profile.subject === 'technology' || profile.archetype === 'engineering') {
    return ['任务理解', '结构设计', '原型制作', '测试迭代', '方案优化', '展示答辩'];
  }
  return ['任务导入', '分组实践', '过程记录', '成果整理', '公开展示', '复盘迁移'];
};

const buildLessonKnowledgePoints = (
  profile: CourseContentProfile,
  draft: CourseDraft,
  lessonTitle: string,
) => {
  const subjectHint = draft.basicInfo.subject || typeLabels[draft.courseType];

  const byArchetype: Record<CourseArchetype, string[]> = {
    engineering: [
      `围绕“${lessonTitle}”先识别关键结构、材料与约束条件。`,
      '保留测试数据和改进证据，优先用证据而不是感觉做决定。',
      `把${subjectHint}知识点转成可执行的设计动作与检查标准。`,
    ],
    inquiry: [
      `围绕“${lessonTitle}”先观察现象，再提出可验证的问题。`,
      '采集证据时要关注记录格式、变量控制与结果解释。',
      `把${subjectHint}中的核心概念转成“观察-分析-表达”的学习链条。`,
    ],
    design: [
      `围绕“${lessonTitle}”先看用户与场景，再做概念表达。`,
      '方案要兼顾功能、审美和信息传达，不只追求形式好看。',
      `把${subjectHint}知识点转成版面、结构、配色或空间决策。`,
    ],
    analysis: [
      `围绕“${lessonTitle}”先明确任务变量，再组织数据与判断依据。`,
      '结果表达要说明证据来源、判断标准和改进方向。',
      `把${subjectHint}知识点转成可比较、可推理、可复盘的分析步骤。`,
    ],
    expression: [
      `围绕“${lessonTitle}”先整理信息，再完成清晰的故事表达。`,
      '作品不仅要完整，还要让观众能快速看懂主旨与亮点。',
      `把${subjectHint}知识点转成面向观众的表达脚本与作品说明。`,
    ],
    general: [
      `围绕“${lessonTitle}”先明确任务，再按步骤推进。`,
      '保留过程证据，方便后续展示、互评与改进。',
      `把${subjectHint}知识点落实成可观察、可评价的学习动作。`,
    ],
  };

  return byArchetype[profile.archetype];
};

const buildSegmentPracticeCard = (
  profile: CourseContentProfile,
  courseType: CourseType,
  lessonTitle: string,
  lessonOrder: number,
): SegmentPracticeCard => {
  const cycle = lessonOrder % 3;

  if (profile.archetype === 'engineering') {
    if (cycle === 1) {
      return {
        mode: 'worksheet',
        title: '学习单：任务拆解与结构判断',
        guide: '先拆解任务，再明确结构、材料和验证方法。',
        worksheetPrompts: ['本课核心任务是什么？', '关键结构或部件有哪些？', '你准备如何验证方案是否有效？'],
      };
    }
    if (cycle === 2) {
      return {
        mode: 'annotate',
        title: '标注任务：结构证据板',
        guide: '上传草图或照片，标出关键结构并说明作用。',
        annotate: {
          noteLabel: '结构说明',
          notePlaceholder: '写下：你标出的结构位置、作用和改进建议。',
          targetHints: ['圈出1个关键结构', '圈出1个需要优化的位置', '写出1条验证建议'],
          requireText: true,
          requireImage: true,
          minStrokes: 2,
        },
      };
    }
    return {
      mode: 'homework',
      title: '作业上传：原型记录卡',
      guide: '上传阶段原型或调试照片，并写下本轮优化结果。',
      homework: {
        textLabel: '调试记录',
        textPlaceholder: '写下：本轮原型完成了什么、哪里需要继续优化。',
        requirePhoto: true,
        photoLabel: '上传原型或调试照片',
      },
    };
  }

  if (profile.archetype === 'inquiry') {
    if (cycle === 1) {
      return {
        mode: 'game',
        title: '情境判断：哪条证据最关键？',
        guide: '先做判断，再进入观察或实验。',
        game: {
          question: `面对“${lessonTitle}”，哪种做法更符合探究学习？`,
          options: ['先下结论再找证据', '先观察记录，再根据证据解释现象', '只凭印象回答', '跳过记录直接展示'],
          answerIndex: 1,
          explanation: '探究学习强调先观察、再记录、后解释，用证据支持结论。',
        },
      };
    }
    if (cycle === 2) {
      return {
        mode: 'worksheet',
        title: '学习单：观察-发现-解释',
        guide: '用 3 个问题完成本课探究闭环。',
        worksheetPrompts: ['你观察到了什么？', '这些现象说明了什么？', '你下一步还想验证什么？'],
      };
    }
    return {
      mode: 'homework',
      title: '作业上传：观察证据包',
      guide: '上传现场照片或实验记录，并写出关键发现。',
      homework: {
        textLabel: '关键发现',
        textPlaceholder: '写下：本课最重要的观察证据，以及你得出的解释。',
        requirePhoto: true,
        photoLabel: '上传观察或实验照片',
      },
    };
  }

  if (profile.archetype === 'design' || profile.archetype === 'expression') {
    if (cycle === 1) {
      return {
        mode: 'worksheet',
        title: '学习单：场景与表达方向',
        guide: '先回答“给谁看、解决什么、如何呈现”。',
        worksheetPrompts: ['目标对象是谁？', '本课要解决的表达问题是什么？', '你准备怎样呈现作品或方案？'],
      };
    }
    if (cycle === 2) {
      return {
        mode: 'annotate',
        title: '标注任务：草图点评板',
        guide: '上传草图或版面，标出视觉重点和改进位置。',
        annotate: {
          noteLabel: '设计说明',
          notePlaceholder: '写下：你想突出什么、为什么这样布局、下一步如何优化。',
          targetHints: ['圈出主视觉', '圈出信息重点', '写出1条修改建议'],
          requireText: true,
          requireImage: true,
          minStrokes: 2,
        },
      };
    }
    return {
      mode: 'homework',
      title: '作业上传：作品展示卡',
      guide: '上传阶段作品，并用 2-3 句话说清设计意图。',
      homework: {
        textLabel: '作品说明',
        textPlaceholder: '写下：这版作品最想表达什么？你下一步还会怎么改？',
        requirePhoto: true,
        photoLabel: '上传作品图片',
      },
    };
  }

  if (profile.archetype === 'analysis' || courseType === 'standard') {
    if (cycle === 1) {
      return {
        mode: 'game',
        title: '策略判断：哪种思路更有效？',
        guide: '先做判断，再进入正式练习。',
        game: {
          question: `围绕“${lessonTitle}”，哪种学习策略更有助于形成高质量结果？`,
          options: ['只记结论，不看过程', '先搭建思路，再比较方法与结果', '先凭感觉作答', '只抄别人答案'],
          answerIndex: 1,
          explanation: '先建立思路、再比较方法和结果，能帮助你真正理解并迁移。',
        },
      };
    }
    return {
      mode: 'worksheet',
      title: '学习单：思路与结果',
      guide: '把思考过程和结果都写出来，方便复盘。',
      worksheetPrompts: ['本课问题的关键条件是什么？', '你使用了什么方法或步骤？', '结果说明了什么？'],
    };
  }

  return {
    mode: 'worksheet',
    title: '学习单：本课推进卡',
    guide: '完成本课任务记录，整理关键行动与结果。',
    worksheetPrompts: ['本课完成了什么？', '哪一步最关键？', '下一步你准备怎么做？'],
  };
};

const buildNonPblSeed = (draft: CourseDraft) => {
  const fallbackTask = draft.quickDesign.coreTask || '完成本课实践任务。';
  const fallbackActivity = draft.quickDesign.activityFlow || '导入；实践；展示；反思';
  const fallbackOutcome = draft.quickDesign.expectedOutcome || '可展示的学习成果';

  if (draft.courseType === 'standard') {
    const standard = draft.typedQuickDesign.standard;
    return {
      task: standard.unitTopic ? `围绕「${standard.unitTopic}」完成概念理解与迁移练习。` : fallbackTask,
      activity: standard.practiceArrangement || fallbackActivity,
      outcome: standard.homeworkBridge || fallbackOutcome,
      lessonFlowSeed: standard.practiceArrangement || standard.keyKnowledge || fallbackActivity,
    };
  }

  if (draft.courseType === 'activity') {
    const activity = draft.typedQuickDesign.activity;
    const stitchedFlow = [activity.warmup, activity.challengeTask, activity.reflectionPrompt]
      .map((item) => item.trim())
      .filter(Boolean)
      .join('\n');
    return {
      task: activity.challengeTask || fallbackTask,
      activity: stitchedFlow || fallbackActivity,
      outcome: activity.reflectionPrompt
        ? `学生能围绕“${activity.reflectionPrompt}”完成反思表达。`
        : fallbackOutcome,
      lessonFlowSeed: activity.challengeTask || stitchedFlow || fallbackActivity,
    };
  }

  const club = draft.typedQuickDesign.club;
  return {
    task: club.clubTopic ? `围绕「${club.clubTopic}」完成社团阶段作品。` : fallbackTask,
    activity: club.creationSprint || fallbackActivity,
    outcome: club.showcasePlan || fallbackOutcome,
    lessonFlowSeed: club.creationSprint || club.operationPlan || fallbackActivity,
  };
};

const buildMinimalTemplate = (
  draft: CourseDraft,
  lessonTitle: string,
  courseType: CourseType,
): LessonMinimalTemplate => {
  const title = draft.basicInfo.title || '课程任务';

  if (courseType === 'pbl') {
    const task = draft.coreDesign.drivingQuestion || `围绕“${title}”提出可验证的问题并尝试解决。`;
    const outcome = draft.coreDesign.finalProduct || '阶段学习产出';
    return {
      objective: `理解并推进：${task}`,
      activity: draft.coreDesign.scenario || `以“${lessonTitle}”为节点推进项目。`,
      output: `本课产出：${outcome}`,
      assessment: defaultAssessment(courseType, draft),
    };
  }

  const seed = buildNonPblSeed(draft);
  const standardFocus = draft.typedQuickDesign.standard.keyKnowledge || lessonTitle;
  const activityFocus = draft.typedQuickDesign.activity.experienceTheme || lessonTitle;
  const clubFocus = draft.typedQuickDesign.club.clubTopic || lessonTitle;

  const objectiveByType: Record<Exclude<CourseType, 'pbl'>, string> = {
    standard: `掌握知识链并完成迁移：${standardFocus}`,
    activity: `在体验任务中完成观察和表达：${activityFocus}`,
    club: `推进社团创作并形成阶段成果：${clubFocus}`,
  };

  return {
    objective: objectiveByType[courseType],
    activity: seed.activity || `围绕“${lessonTitle}”进行导入-实践-反馈。`,
    output: `本课产出：${seed.outcome}`,
    assessment: defaultAssessment(courseType, draft),
  };
};

interface ActivityThemeSlot {
  title: string;
  duration: string;
  description: string;
  knowledgePoints: string[];
  tasks: string[];
  submission?: string;
}

interface ActivityThemeTemplate {
  id: string;
  phase: string;
  moduleTitle: string;
  lessonTitle: string;
  icon: string;
  tone: ModuleTone;
  objectives: string[];
  tools: string[];
  duration: string;
  lessonDescription: string;
  slots: ActivityThemeSlot[];
  resources: SegmentResource[];
}

const ACTIVITY_THEME_LIBRARY: ActivityThemeTemplate[] = [
  {
    id: 'A1',
    phase: '活动一：水网探护者',
    moduleTitle: '张家浜小河长巡河日',
    lessonTitle: '水网探护者：张家浜小河长巡河日',
    icon: 'travel_explore',
    tone: 'amber',
    duration: '90min',
    objectives: [
      '认识张家浜边的鸟、树和水',
      '学会用试纸（shì zhǐ）看看水质（shuǐ zhì）',
      '说出 1 个自己的护河小发现',
    ],
    tools: ['巡河地图', '望远镜（wàng yuǎn jìng）', '水质试纸（shì zhǐ）'],
    lessonDescription: '走到张家浜边，看看鸟、测测水、认认树，做一名小小数字河长。',
    slots: [
      {
        title: '00-15min 出发前小约定',
        duration: '15min',
        description: '背好装备，听清规则，准备沿着张家浜开始今天的巡河任务。',
        knowledgePoints: [
          '张家浜是我们身边的河道（hé dào），要轻声观察。',
          '巡河时要排队走，不下水，不追跑。',
          '望远镜（wàng yuǎn jìng）要先拿稳，再慢慢看。',
        ],
        tasks: ['领取装备', '认识今天路线', '分好组长和记录员'],
      },
      {
        title: '15-35min 找找夜鹭和朋友',
        duration: '20min',
        description: '拿起望远镜，看看河边有没有夜鹭（yè lù）、白鹭和别的小动物。',
        knowledgePoints: [
          '夜鹭（yè lù）喜欢在水边找吃的。',
          '看到鸟的时候，要记下“在哪里、在做什么”。',
          '安静观察，才能看到更多小生命。',
        ],
        tasks: ['找到 1 种河边小动物', '拍 1 张河边照片', '在地图上做个记号'],
      },
      {
        title: '35-55min 水质试纸小实验',
        duration: '20min',
        description: '用试纸（shì zhǐ）给河水做个小检查，看看水的颜色有什么变化。',
        knowledgePoints: [
          '水质（shuǐ zhì）就是水现在的状态。',
          '试纸变色后，要和色卡比一比。',
          '记录清楚，才知道今天看到了什么。',
        ],
        tasks: ['取 1 次水样', '比一比颜色', '把结果写在记录卡上'],
      },
      {
        title: '55-70min AI 植物小医生',
        duration: '15min',
        description: '举起平板或手机，用 AI 看看岸边的树和草叫什么名字、健不健康。',
        knowledgePoints: [
          'AI 能帮我们认植物，但还要再看看现场。',
          '叶子发黄、卷起来，可能是在提醒我们它不舒服。',
        ],
        tasks: ['拍 1 张叶子照片', '记下 AI 说了什么', '说 1 条护树小办法'],
      },
      {
        title: '70-90min 分享我的小发现',
        duration: '20min',
        description: '回到集合点，说说今天最让你惊喜的发现，完成小河长打卡。',
        knowledgePoints: [
          '分享时可以说“我看到了什么、我知道了什么、我想怎么做”。',
          '别的同学在说话时，我们要认真听。',
        ],
        tasks: ['说出 1 个发现', '听 1 位同学分享', '完成今天的打卡'],
        submission: '写一写：今天你看到了什么？你最想保护张家浜的什么？',
      },
    ],
    resources: [
      {
        title: '科普中国·鸟类辨识与观鸟入门',
        url: 'https://www.kepuchina.cn/article/articleinfo?ar_id=48412&business_type=100&classify=2',
        note: '先认识观鸟（guān niǎo）时怎么看、怎么记',
        image: '/activity-assets/zhangjiabang-river.jpg',
      },
      {
        title: 'B站·零基础观鸟教程',
        url: 'https://www.bilibili.com/video/BV1xhJJzaE9j/',
        note: '适合中小学生的观鸟入门视频',
        image: '/activity-assets/zhangjiabang-river-map.png',
      },
      {
        title: 'B站·世界水日节水小动画',
        url: 'https://www.bilibili.com/video/BV1Zb41147ch/',
        note: '用很短的小动画认识节水和护水',
        image: '/activity-assets/water-quality-test.jpg',
      },
      {
        title: 'B站·一分钟分辨水质好坏',
        url: 'https://www.bilibili.com/video/av897999139/',
        note: '先看现象，再学会简单判断',
        image: '/activity-assets/water-quality-test.jpg',
      },
    ],
  },
  {
    id: 'A2',
    phase: '活动二：世纪水网画卷',
    moduleTitle: 'AI 画出未来张家浜',
    lessonTitle: '世纪水网画卷：AI 创想与动态海报',
    icon: 'animation',
    tone: 'teal',
    duration: '90min',
    objectives: [
      '看看仿生（fǎng shēng）机器蝴蝶怎么飞',
      '会先找灵感图，再改成自己的提示词（tí shì cí）',
      '完成 1 张有自己想法的未来海报',
    ],
    tools: ['机器蝴蝶', '关键词卡', '即梦灵感页', '未来画板'],
    lessonDescription: '先看会飞的小机器，再去中文灵感页找相近画面，最后改出自己的未来张家浜海报。',
    slots: [
      {
        title: '00-15min 看看机器蝴蝶',
        duration: '15min',
        description: '近距离看看仿生（fǎng shēng）扑翼机器蝴蝶，找找它像真蝴蝶的地方。',
        knowledgePoints: [
          '仿生（fǎng shēng）就是先观察自然，再学着去创造。',
          '机器蝴蝶会拍动翅膀，是因为里面有小小的结构在帮忙。',
          '看得越仔细，后面找灵感就越容易。',
        ],
        tasks: ['看清蝴蝶怎么动', '说出 1 个像真的地方', '画一个你喜欢的动作'],
      },
      {
        title: '15-30min 找一张最像的灵感图',
        duration: '15min',
        description: '去中文灵感页搜“张家浜、白鹭（bái lù）、河岸、步道”，找一张最接近你想法的图。',
        knowledgePoints: [
          '提示词（tí shì cí）就是告诉 AI “你想看见什么”的一句话。',
          '先找像的图，再改几个词，会更快。',
          '可以先搜地方、主角、颜色、时间。',
        ],
        tasks: ['搜 2 到 3 个关键词', '选 1 张最像的图', '说出想保留和想换掉的地方'],
      },
      {
        title: '30-55min 改一改提示词，再画自己的版本',
        duration: '25min',
        description: '看看别人是怎么写提示词的，把地点和主角改成你的内容，再回到画板画出自己的版本。',
        knowledgePoints: [
          '可以保留句子骨架，只换地方和主角。',
          '把“未来、清澈、绿色、白鹭、小桥”这些词拼起来，AI 更容易懂。',
          '画板能帮你先把主角和位置想清楚。',
        ],
        tasks: ['圈出提示词里最有用的 3 个词', '改出自己的 1 句提示词', '在画板上画出主角'],
      },
      {
        title: '55-75min AI 帮我把画补完整',
        duration: '20min',
        description: '让 AI 读你的画和短句，挑 1 到 2 个建议再补进海报。',
        knowledgePoints: [
          'AI 给的是灵感（líng gǎn），不一定全都要照着做。',
          '只选你最喜欢的 1 到 2 个建议，画面会更清楚。',
        ],
        tasks: ['点一次 AI 灵感', '选 1 条最喜欢的建议', '把画再补完整一点'],
      },
      {
        title: '75-90min 小小首映礼',
        duration: '15min',
        description: '把你的画面和海报分享给大家，说说你最想一起守护什么。',
        knowledgePoints: [
          '分享时可以说“我画了什么、我为什么这样画”。',
          '别人听懂你的画，就是一次很棒的表达。',
        ],
        tasks: ['展示自己的作品', '说 1 句讲解词', '给同伴送 1 个小点赞'],
        submission: '写一写：你的画里有什么？你最想和大家一起守护什么？',
      },
    ],
    resources: [
      {
        title: '即梦AI官方首页',
        url: 'https://jimeng.jianying.com/',
        note: '先搜关键词，再找最像的灵感图',
        image: '/activity-assets/tangqiao-aerial.jpg',
      },
      {
        title: '即梦AI图片生成页',
        url: 'https://jimeng.jianying.com/ai-tool/home?category=11222',
        note: '看看别人怎么写提示词（tí shì cí）',
        image: '/activity-assets/zhangjiabang-river-1.png',
      },
      {
        title: 'B站·即梦如何写提示词',
        url: 'https://www.bilibili.com/video/BV1tsgtzKEhB/',
        note: '学会把地点、主角和风格换成自己的内容',
        image: '/activity-assets/tangqiao-park.jpg',
      },
      {
        title: 'B站·即梦AI海报实战',
        url: 'https://www.bilibili.com/video/BV1oZTszNEWV/',
        note: '看看怎么从灵感图走到海报',
        image: '/activity-assets/tangqiao-aerial.jpg',
      },
    ],
  },
  {
    id: 'A3',
    phase: '活动三：微观水滴纪元',
    moduleTitle: '显微镜里的水滴小宇宙',
    lessonTitle: '微观水滴纪元：水生标本采集与显微科学实验',
    icon: 'biotech',
    tone: 'slate',
    duration: '90min',
    objectives: [
      '认识显微镜（xiǎn wēi jìng）怎么用',
      '看见羽毛（yǔ máo）、叶子和水滴里的小秘密',
      '完成 1 份《水生态健康报告》',
    ],
    tools: ['采样小盒', '显微镜（xiǎn wēi jìng）', '观察记录卡'],
    lessonDescription: '把水滴、羽毛和叶子放到显微镜下，看看平时看不见的微观世界。',
    slots: [
      {
        title: '00-15min 收集今天的小样本',
        duration: '15min',
        description: '把今天要观察的水样、羽毛和叶片准备好，轻轻放进采样盒。',
        knowledgePoints: [
          '样本要轻轻拿，不能弄坏。',
          '每个小组的样本都要贴上自己的名字。',
          '看得清楚，先要整理好。',
        ],
        tasks: ['放好水样', '放好羽毛或叶子', '贴好小组标签'],
      },
      {
        title: '15-35min 认识显微镜',
        duration: '20min',
        description: '跟着老师一起学会开灯、对焦，把画面调清楚。',
        knowledgePoints: [
          '显微镜（xiǎn wēi jìng）能把小东西放大很多倍。',
          '先慢慢对焦，清楚了再截图。',
          '光线太亮太暗，都会看不清。',
        ],
        tasks: ['打开显微镜', '调出清楚画面', '截 1 张图'],
      },
      {
        title: '35-55min 羽毛为什么不怕水',
        duration: '20min',
        description: '看看羽毛（yǔ máo）表面有什么，猜一猜它为什么不容易被水打湿。',
        knowledgePoints: [
          '羽毛表面有很细很细的小结构。',
          '这些小结构会帮它挡住一部分水。',
          '先观察，再大胆猜想。',
        ],
        tasks: ['看清羽毛纹路', '说 1 个你的猜想', '把图贴到记录卡上'],
      },
      {
        title: '55-75min 叶子怎么呼吸',
        duration: '20min',
        description: '把叶片放大来看看，找到气孔（qì kǒng）的小开口。',
        knowledgePoints: [
          '叶子上有气孔（qì kǒng），像会呼吸的小门。',
          '植物也要呼吸，也要喝水晒太阳。',
          '看见气孔，就是一个很棒的发现。',
        ],
        tasks: ['找到 1 处气孔', '截 1 张图', '说说它像什么'],
      },
      {
        title: '75-90min 完成健康报告',
        duration: '15min',
        description: '把今天看到的图和发现排一排，完成你的第一份《水生态健康报告》。',
        knowledgePoints: [
          '报告里可以放“我看见了什么”和“我知道了什么”。',
          '图片和文字一起放，更容易说明白。',
        ],
        tasks: ['选 2 张最喜欢的图', '写 1 句发现', '完成今天报告'],
        submission: '写一写：你今天在显微镜里看到了什么？这说明张家浜里藏着什么小秘密？',
      },
    ],
    resources: [
      {
        title: 'B站·显微镜的构造',
        url: 'https://www.bilibili.com/video/BV138HSzhERa/',
        note: '先认识显微镜（xiǎn wēi jìng）各部分是做什么的',
        image: '/activity-assets/water-sampling.jpg',
      },
      {
        title: 'B站·观察叶片结构',
        url: 'https://www.bilibili.com/video/BV1T34y1N74n/',
        note: '看看叶片在镜头里是什么样',
        image: '/activity-assets/tangqiao-water-area.jpg',
      },
      {
        title: 'B站·显微镜下的叶面气孔',
        url: 'https://www.bilibili.com/video/BV1kT411V7NJ/',
        note: '看看气孔（qì kǒng）像不像小门',
        image: '/activity-assets/tangqiao-water-area.jpg',
      },
      {
        title: 'B站·水世界（中文配音）',
        url: 'https://www.bilibili.com/video/BV1ya411V7Qn/',
        note: '想继续看水和湿地世界，可以课后慢慢看',
        image: '/activity-assets/tangqiao-park.jpg',
      },
    ],
  },
];

const makeBilibiliVideoUrl = (bvid: string) => `https://www.bilibili.com/video/${bvid}`;
const makeBilibiliSearchUrl = (query: string) => `https://search.bilibili.com/all?keyword=${encodeURIComponent(query)}`;
const makeBaiduImageSearchUrl = (query: string) => `https://image.baidu.com/search/index?tn=baiduimage&word=${encodeURIComponent(query)}`;

const MEDIA_THEME_PALETTE: Record<string, { start: string; end: string; accent: string }> = {
  A1: { start: '#0f172a', end: '#0369a1', accent: '#7dd3fc' },
  A2: { start: '#022c22', end: '#0f766e', accent: '#5eead4' },
  A3: { start: '#1e293b', end: '#334155', accent: '#cbd5e1' },
  P1: { start: '#172554', end: '#1d4ed8', accent: '#93c5fd' },
  P2: { start: '#3f1d2e', end: '#be185d', accent: '#f9a8d4' },
  P3: { start: '#4a2f14', end: '#c2410c', accent: '#fdba74' },
  P4: { start: '#134e4a', end: '#0f766e', accent: '#99f6e4' },
};

const escapeSvgText = (value: string) => value
  .replace(/&/gu, '&amp;')
  .replace(/</gu, '&lt;')
  .replace(/>/gu, '&gt;')
  .replace(/"/gu, '&quot;')
  .replace(/'/gu, '&#39;');

const makeKnowledgeFooterLabel = (title: string, subtitle?: string) => {
  const source = `${title} ${subtitle || ''}`.toLowerCase();
  if (/(河|水|湿地|鸟|白鹭|夜鹭|树|植物|显微|羽毛|样本|张家浜)/u.test(source)) return '生态观察图卡 · FutureIDE';
  if (/(海报|提示词|灵感|画板|分镜|动效|标语|发布)/u.test(source)) return '创意灵感图卡 · FutureIDE';
  if (/(机器人|机械|六足|舵机|扑翼|结构|工程|步态)/u.test(source)) return '工程结构图卡 · FutureIDE';
  if (/(校园|教室|步道|空间|场景|社区|公园|建筑)/u.test(source)) return '空间设计图卡 · FutureIDE';
  return '学习图卡 · FutureIDE';
};

const makeKnowledgeSceneSvg = (title: string, subtitle: string, accent: string) => {
  const source = `${title} ${subtitle}`.toLowerCase();

  if (/(河|水|湿地|张家浜)/u.test(source)) {
    return `
      <g>
        <circle cx='565' cy='116' r='42' fill='${accent}' fill-opacity='0.24' />
        <path d='M96 284 C172 232 240 332 320 284 C392 240 454 322 536 276 C584 248 628 256 664 274 L664 368 L96 368 Z' fill='rgba(255,255,255,0.18)' />
        <path d='M104 310 C182 266 246 344 324 302 C394 264 468 334 548 300 C592 282 630 288 664 304' fill='none' stroke='white' stroke-opacity='0.72' stroke-width='10' stroke-linecap='round'/>
        <path d='M152 208 C178 180 194 154 202 126 C226 154 242 188 248 218' fill='none' stroke='white' stroke-opacity='0.78' stroke-width='10' stroke-linecap='round'/>
        <path d='M196 216 C210 184 228 162 252 144' fill='none' stroke='white' stroke-opacity='0.48' stroke-width='8' stroke-linecap='round'/>
        <path d='M482 166 C510 146 538 146 566 166' fill='none' stroke='white' stroke-opacity='0.86' stroke-width='8' stroke-linecap='round'/>
        <path d='M496 186 C520 172 544 172 568 186' fill='none' stroke='white' stroke-opacity='0.64' stroke-width='7' stroke-linecap='round'/>
      </g>`;
  }

  if (/(鸟|白鹭|夜鹭|羽毛)/u.test(source)) {
    return `
      <g>
        <circle cx='564' cy='114' r='44' fill='${accent}' fill-opacity='0.22' />
        <path d='M188 270 C224 214 282 192 336 220 C376 240 398 278 390 320 C344 332 300 322 262 296 C232 276 206 278 188 270 Z' fill='rgba(255,255,255,0.2)' />
        <path d='M220 248 C260 208 330 196 382 222' fill='none' stroke='white' stroke-opacity='0.92' stroke-width='10' stroke-linecap='round'/>
        <path d='M284 222 C330 170 400 164 452 204' fill='none' stroke='white' stroke-opacity='0.78' stroke-width='10' stroke-linecap='round'/>
        <path d='M426 212 L474 204 L444 228 Z' fill='white' fill-opacity='0.86'/>
        <circle cx='232' cy='316' r='40' fill='rgba(255,255,255,0.18)' />
        <circle cx='488' cy='308' r='34' fill='rgba(255,255,255,0.14)' />
      </g>`;
  }

  if (/(树|植物|病害|气孔|叶)/u.test(source)) {
    return `
      <g>
        <rect x='180' y='248' width='64' height='82' rx='16' fill='rgba(255,255,255,0.18)' />
        <path d='M212 248 C180 214 182 170 218 146 C250 124 286 134 298 170 C318 160 342 164 356 188 C374 220 360 260 324 272 C300 280 274 278 246 272 C230 268 220 260 212 248 Z' fill='white' fill-opacity='0.84' />
        <path d='M268 268 C264 232 270 196 292 160' fill='none' stroke='${accent}' stroke-width='10' stroke-linecap='round' stroke-opacity='0.8'/>
        <circle cx='498' cy='196' r='64' fill='rgba(255,255,255,0.14)' stroke='white' stroke-opacity='0.34' stroke-width='6'/>
        <circle cx='478' cy='188' r='10' fill='white' fill-opacity='0.86'/>
        <circle cx='520' cy='212' r='12' fill='white' fill-opacity='0.68'/>
        <circle cx='506' cy='168' r='8' fill='white' fill-opacity='0.54'/>
      </g>`;
  }

  if (/(显微|样本|镜)/u.test(source)) {
    return `
      <g>
        <rect x='184' y='286' width='196' height='24' rx='12' fill='rgba(255,255,255,0.18)' />
        <path d='M250 164 L308 164 L348 238 L304 260 Z' fill='white' fill-opacity='0.86'/>
        <rect x='302' y='132' width='40' height='48' rx='10' fill='rgba(255,255,255,0.72)' />
        <circle cx='268' cy='254' r='42' fill='none' stroke='white' stroke-opacity='0.9' stroke-width='14'/>
        <path d='M324 252 L384 224' stroke='white' stroke-opacity='0.84' stroke-width='12' stroke-linecap='round'/>
        <rect x='446' y='176' width='126' height='88' rx='18' fill='rgba(255,255,255,0.16)' stroke='white' stroke-opacity='0.34'/>
        <circle cx='486' cy='220' r='16' fill='white' fill-opacity='0.86'/>
        <circle cx='534' cy='220' r='12' fill='white' fill-opacity='0.58'/>
      </g>`;
  }

  if (/(海报|标语|发布)/u.test(source)) {
    return `
      <g>
        <rect x='174' y='126' width='192' height='248' rx='24' fill='rgba(255,255,255,0.16)' stroke='white' stroke-opacity='0.34'/>
        <rect x='198' y='154' width='144' height='96' rx='18' fill='white' fill-opacity='0.82'/>
        <rect x='198' y='272' width='92' height='14' rx='7' fill='white' fill-opacity='0.86'/>
        <rect x='198' y='300' width='136' height='12' rx='6' fill='white' fill-opacity='0.58'/>
        <rect x='198' y='324' width='116' height='12' rx='6' fill='white' fill-opacity='0.46'/>
        <path d='M454 186 L490 220 L560 150' stroke='white' stroke-opacity='0.9' stroke-width='18' stroke-linecap='round' stroke-linejoin='round'/>
        <circle cx='522' cy='280' r='52' fill='${accent}' fill-opacity='0.2'/>
      </g>`;
  }

  if (/(提示词|搜图|灵感|筛选|关键词)/u.test(source)) {
    return `
      <g>
        <rect x='146' y='148' width='270' height='58' rx='29' fill='rgba(255,255,255,0.16)' stroke='white' stroke-opacity='0.34'/>
        <circle cx='190' cy='177' r='18' fill='none' stroke='white' stroke-opacity='0.9' stroke-width='8'/>
        <path d='M204 191 L222 209' stroke='white' stroke-opacity='0.9' stroke-width='8' stroke-linecap='round'/>
        <rect x='146' y='236' width='154' height='84' rx='20' fill='rgba(255,255,255,0.16)' />
        <rect x='316' y='236' width='154' height='84' rx='20' fill='rgba(255,255,255,0.2)' />
        <rect x='486' y='236' width='88' height='84' rx='20' fill='${accent}' fill-opacity='0.2' />
        <rect x='170' y='258' width='102' height='12' rx='6' fill='white' fill-opacity='0.84'/>
        <rect x='340' y='258' width='92' height='12' rx='6' fill='white' fill-opacity='0.84'/>
        <rect x='506' y='258' width='48' height='12' rx='6' fill='white' fill-opacity='0.94'/>
      </g>`;
  }

  if (/(蝴蝶|扑翼)/u.test(source)) {
    return `
      <g>
        <ellipse cx='274' cy='216' rx='88' ry='66' fill='rgba(255,255,255,0.84)' transform='rotate(-18 274 216)'/>
        <ellipse cx='446' cy='216' rx='88' ry='66' fill='rgba(255,255,255,0.66)' transform='rotate(18 446 216)'/>
        <ellipse cx='294' cy='286' rx='64' ry='48' fill='rgba(255,255,255,0.62)' transform='rotate(12 294 286)'/>
        <ellipse cx='426' cy='286' rx='64' ry='48' fill='rgba(255,255,255,0.5)' transform='rotate(-12 426 286)'/>
        <rect x='344' y='154' width='30' height='154' rx='15' fill='${accent}' fill-opacity='0.8'/>
        <path d='M358 154 C342 126 326 114 312 108' stroke='white' stroke-opacity='0.86' stroke-width='6' stroke-linecap='round'/>
        <path d='M360 154 C378 124 394 114 408 108' stroke='white' stroke-opacity='0.86' stroke-width='6' stroke-linecap='round'/>
      </g>`;
  }

  if (/(机器人|机械|六足|舵机|步态|结构|工程)/u.test(source)) {
    return `
      <g>
        <rect x='246' y='146' width='232' height='110' rx='34' fill='rgba(255,255,255,0.18)' stroke='white' stroke-opacity='0.32'/>
        <rect x='296' y='168' width='132' height='66' rx='24' fill='white' fill-opacity='0.84'/>
        <circle cx='328' cy='202' r='10' fill='${accent}' fill-opacity='0.9'/>
        <circle cx='396' cy='202' r='10' fill='${accent}' fill-opacity='0.9'/>
        <path d='M268 262 L214 320' stroke='white' stroke-opacity='0.9' stroke-width='12' stroke-linecap='round'/>
        <path d='M322 262 L276 330' stroke='white' stroke-opacity='0.76' stroke-width='12' stroke-linecap='round'/>
        <path d='M398 262 L444 330' stroke='white' stroke-opacity='0.76' stroke-width='12' stroke-linecap='round'/>
        <path d='M454 262 L508 320' stroke='white' stroke-opacity='0.9' stroke-width='12' stroke-linecap='round'/>
      </g>`;
  }

  if (/(校园|教室|步道|空间|社区|公园|建筑)/u.test(source)) {
    return `
      <g>
        <rect x='170' y='188' width='194' height='146' rx='22' fill='rgba(255,255,255,0.16)' stroke='white' stroke-opacity='0.28'/>
        <rect x='390' y='146' width='142' height='188' rx='22' fill='rgba(255,255,255,0.22)' stroke='white' stroke-opacity='0.32'/>
        <rect x='210' y='224' width='44' height='34' rx='8' fill='white' fill-opacity='0.78'/>
        <rect x='274' y='224' width='44' height='34' rx='8' fill='white' fill-opacity='0.56'/>
        <rect x='422' y='184' width='34' height='34' rx='8' fill='white' fill-opacity='0.8'/>
        <rect x='474' y='184' width='34' height='34' rx='8' fill='white' fill-opacity='0.62'/>
        <path d='M124 340 C190 302 242 306 304 340' fill='none' stroke='white' stroke-opacity='0.8' stroke-width='12' stroke-linecap='round'/>
        <circle cx='584' cy='110' r='38' fill='${accent}' fill-opacity='0.22' />
      </g>`;
  }

  return `
    <g>
      <rect x='158' y='142' width='404' height='132' rx='28' fill='rgba(255,255,255,0.16)' stroke='white' stroke-opacity='0.34'/>
      <rect x='186' y='174' width='188' height='22' rx='11' fill='white' fill-opacity='0.82'/>
      <rect x='186' y='214' width='262' height='16' rx='8' fill='white' fill-opacity='0.58'/>
      <rect x='186' y='248' width='224' height='16' rx='8' fill='white' fill-opacity='0.42'/>
      <circle cx='584' cy='126' r='42' fill='${accent}' fill-opacity='0.22' />
      <circle cx='560' cy='296' r='56' fill='rgba(255,255,255,0.14)' />
    </g>`;
};

const makeKnowledgeDiagramUrl = (themeId: string, title: string, subtitle?: string) => {
  const palette = MEDIA_THEME_PALETTE[themeId] || MEDIA_THEME_PALETTE.A1;
  const safeTitle = escapeSvgText(title).slice(0, 32);
  const safeSubtitle = escapeSvgText(subtitle || '点击查看学习图卡').slice(0, 40);
  const footerLabel = escapeSvgText(makeKnowledgeFooterLabel(title, subtitle));
  const scene = makeKnowledgeSceneSvg(title, subtitle || '', palette.accent);
  const svg = `
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 420'>
  <defs>
    <linearGradient id='bg' x1='0' x2='1' y1='0' y2='1'>
      <stop offset='0%' stop-color='${palette.start}' />
      <stop offset='100%' stop-color='${palette.end}' />
    </linearGradient>
    <linearGradient id='panel' x1='0' x2='1' y1='0' y2='1'>
      <stop offset='0%' stop-color='rgba(255,255,255,0.18)' />
      <stop offset='100%' stop-color='rgba(255,255,255,0.08)' />
    </linearGradient>
  </defs>
  <rect width='720' height='420' rx='32' fill='url(#bg)' />
  <circle cx='636' cy='74' r='96' fill='${palette.accent}' fill-opacity='0.15' />
  <circle cx='80' cy='350' r='116' fill='${palette.accent}' fill-opacity='0.1' />
  <rect x='48' y='42' width='624' height='336' rx='30' fill='url(#panel)' stroke='rgba(255,255,255,0.18)' />
  ${scene}
  <rect x='74' y='302' width='572' height='52' rx='20' fill='rgba(7,12,28,0.18)' />
  <text x='94' y='334' fill='white' font-size='28' font-family='PingFang SC, Noto Sans SC, sans-serif' font-weight='700'>${safeTitle}</text>
  <text x='94' y='362' fill='rgba(255,255,255,0.88)' font-size='16' font-family='PingFang SC, Noto Sans SC, sans-serif'>${safeSubtitle}</text>
  <text x='94' y='390' fill='${palette.accent}' font-size='16' font-family='PingFang SC, Noto Sans SC, sans-serif'>${footerLabel}</text>
</svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

type CourseSubject = 'math' | 'science' | 'technology' | 'art' | 'language' | 'integrated';
type CourseDomain = 'robotics' | 'ecology' | 'campus' | 'ai' | 'culture' | 'maker' | 'data' | 'general';
type CourseArchetype = 'engineering' | 'inquiry' | 'design' | 'analysis' | 'expression' | 'general';

interface CourseContentProfile {
  subject: CourseSubject;
  domain: CourseDomain;
  supportDomains: CourseDomain[];
  archetype: CourseArchetype;
  primaryLabel: string;
  searchQuery: string;
  visualThemeId: string;
}

const COURSE_SUBJECT_RULES: Array<{ id: CourseSubject; keywords: string[] }> = [
  { id: 'math', keywords: ['数学', '几何', '函数', '方程', '统计', '测量', '建模', '概率'] },
  { id: 'science', keywords: ['科学', '物理', '化学', '生物', '实验', '观察', '探究', '显微', '材料'] },
  { id: 'technology', keywords: ['信息', '技术', '编程', '人工智能', 'ai', '算法', '机器人', '工程', '结构', '传感器'] },
  { id: 'art', keywords: ['美术', '艺术', '设计', '视觉', '品牌', '海报', '审美', '色彩', '文创'] },
  { id: 'language', keywords: ['语文', '英语', '历史', '故事', '表达', '写作', '阅读', '叙事', '演讲'] },
  { id: 'integrated', keywords: ['综合', '项目化', '实践', '跨学科', '社团', '活动'] },
];

const COURSE_DOMAIN_RULES: Array<{
  id: CourseDomain;
  archetype: CourseArchetype;
  visualThemeId: string;
  keywords: string[];
}> = [
  { id: 'robotics', archetype: 'engineering', visualThemeId: 'P1', keywords: ['机器人', '机械', '六足', '仿生', '电机', '舵机', '步态', '结构', '机甲'] },
  { id: 'ecology', archetype: 'inquiry', visualThemeId: 'A2', keywords: ['生态', '湿地', '水质', '鸟类', '河流', '河道', '自然', '环境', '样本'] },
  { id: 'campus', archetype: 'design', visualThemeId: 'P2', keywords: ['校园', '建筑', '空间', '场地', '未来校园', '园林', '城市更新', '社区'] },
  { id: 'ai', archetype: 'analysis', visualThemeId: 'A3', keywords: ['人工智能', 'ai', '提示词', '模型', '数据', '智能体', '算法', '机器学习'] },
  { id: 'culture', archetype: 'expression', visualThemeId: 'P3', keywords: ['文创', '美食', '品牌', '海报', '传播', '故事', '展陈', '非遗', '影像'] },
  { id: 'maker', archetype: 'engineering', visualThemeId: 'P4', keywords: ['创客', '原型', '打样', '制造', '模型', '工具', '制作', '装配'] },
  { id: 'data', archetype: 'analysis', visualThemeId: 'A1', keywords: ['统计', '图表', '数据分析', '调查', '证据', '问卷', '记录', '对比'] },
  { id: 'general', archetype: 'general', visualThemeId: 'P4', keywords: [] },
];

const scoreRule = (text: string, keywords: string[]) =>
  keywords.reduce((sum, keyword) => (text.includes(keyword.toLowerCase()) ? sum + 1 : sum), 0);

const buildPrimaryLabel = (draft: CourseDraft) => {
  const candidates = [
    draft.basicInfo.title,
    draft.typedQuickDesign.standard.unitTopic,
    draft.typedQuickDesign.activity.experienceTheme,
    draft.typedQuickDesign.club.clubTopic,
    draft.coreDesign.drivingQuestion,
    draft.quickDesign.coreTask,
  ]
    .map((item) => item.trim())
    .filter(Boolean);

  const selected = candidates[0] || '课程主题';
  return selected.replace(/[“”"'《》]/g, '').slice(0, 24);
};

const analyzeCourseProfile = (draft: CourseDraft): CourseContentProfile => {
  const source = [
    draft.basicInfo.title,
    draft.basicInfo.subject,
    draft.basicInfo.summary,
    draft.basicInfo.objectives,
    draft.coreDesign.drivingQuestion,
    draft.coreDesign.scenario,
    draft.coreDesign.milestones,
    draft.quickDesign.coreTask,
    draft.quickDesign.activityFlow,
    draft.quickDesign.expectedOutcome,
    draft.typedQuickDesign.standard.unitTopic,
    draft.typedQuickDesign.standard.keyKnowledge,
    draft.typedQuickDesign.activity.experienceTheme,
    draft.typedQuickDesign.activity.challengeTask,
    draft.typedQuickDesign.club.clubTopic,
    draft.typedQuickDesign.club.creationSprint,
  ]
    .join(' ')
    .toLowerCase();

  const subjectHit = COURSE_SUBJECT_RULES
    .map((rule) => ({ ...rule, score: scoreRule(source, rule.keywords) }))
    .sort((a, b) => b.score - a.score)[0];

  const domainHits = COURSE_DOMAIN_RULES
    .map((rule) => ({ ...rule, score: scoreRule(source, rule.keywords) }))
    .sort((a, b) => b.score - a.score);

  const primaryDomain = domainHits.find((item) => item.score > 0) ?? COURSE_DOMAIN_RULES[COURSE_DOMAIN_RULES.length - 1];
  const supportDomains = domainHits.filter((item) => item.score > 0).slice(1, 3).map((item) => item.id);
  const primaryLabel = buildPrimaryLabel(draft);
  const subject = subjectHit && subjectHit.score > 0 ? subjectHit.id : (
    draft.courseType === 'standard'
      ? 'math'
      : draft.courseType === 'activity'
        ? 'science'
        : draft.courseType === 'club'
          ? 'art'
          : 'integrated'
  );

  return {
    subject,
    domain: primaryDomain.id,
    supportDomains,
    archetype: primaryDomain.archetype,
    primaryLabel,
    searchQuery: `${primaryLabel} ${draft.basicInfo.subject || typeLabels[draft.courseType]}`.trim(),
    visualThemeId: primaryDomain.visualThemeId,
  };
};

const COURSE_STANDARD_LIBRARY = {
  moe_curriculum_scheme_2022: {
    id: 'moe_curriculum_scheme_2022',
    title: '《义务教育课程方案和课程标准（2022年版）》',
    source: '教育部（2022）',
    keyPoint: '强调核心素养导向、真实情境学习、教-学-评一致与跨学科综合实践。',
    url: 'https://www.moe.gov.cn/fbh/live/2022/54382/zjwz/202204/t20220421_620103.html',
  },
  moe_math_2022: {
    id: 'moe_math_2022',
    title: '《义务教育数学课程标准（2022年版）》',
    source: '教育部（2022）',
    keyPoint: '强调数感、符号意识、模型观念、几何直观与解决真实问题的应用能力。',
    url: 'https://www.moe.gov.cn/fbh/live/2022/54382/zjwz/202204/t20220421_620103.html',
  },
  moe_science_2022: {
    id: 'moe_science_2022',
    title: '《义务教育科学课程标准（2022年版）》',
    source: '教育部（2022）',
    keyPoint: '强调从现象出发开展观察、实验、解释与证据论证，形成探究实践能力。',
    url: 'https://www.moe.gov.cn/fbh/live/2022/54382/zjwz/202204/t20220421_620258.html',
  },
  moe_it_2022: {
    id: 'moe_it_2022',
    title: '《义务教育信息科技课程标准（2022年版）》',
    source: '教育部（2022）',
    keyPoint: '强调数字化工具应用、计算思维、系统意识与利用技术解决问题的能力。',
    url: 'https://www.moe.gov.cn/fbh/live/2022/54382/zjwz/202204/t20220421_620103.html',
  },
  moe_art_2022: {
    id: 'moe_art_2022',
    title: '《义务教育艺术课程标准（2022年版）》',
    source: '教育部（2022）',
    keyPoint: '强调审美感知、艺术表现、创意实践与文化理解，鼓励跨媒介表达。',
    url: 'https://www.moe.gov.cn/fbh/live/2022/54382/zjwz/202204/t20220421_620103.html',
  },
  moe_language_2022: {
    id: 'moe_language_2022',
    title: '《义务教育语文课程标准（2022年版）》',
    source: '教育部（2022）',
    keyPoint: '强调真实情境中的阅读、表达、思辨与综合运用，形成有效沟通能力。',
    url: 'https://www.moe.gov.cn/fbh/live/2022/54382/zjwz/202204/t20220421_620103.html',
  },
  sh_project_based_2023: STANDARD_LIBRARY.sh_project_based_2023,
  sh_course_implementation_2026: STANDARD_LIBRARY.sh_course_implementation_2026,
} satisfies Record<string, StandardReference>;

const buildProfileStandards = (draft: CourseDraft, profile: CourseContentProfile): StandardReference[] => {
  const picks: StandardReference[] = [COURSE_STANDARD_LIBRARY.moe_curriculum_scheme_2022];

  const subjectRef: Record<CourseSubject, StandardReference> = {
    math: COURSE_STANDARD_LIBRARY.moe_math_2022,
    science: COURSE_STANDARD_LIBRARY.moe_science_2022,
    technology: COURSE_STANDARD_LIBRARY.moe_it_2022,
    art: COURSE_STANDARD_LIBRARY.moe_art_2022,
    language: COURSE_STANDARD_LIBRARY.moe_language_2022,
    integrated: COURSE_STANDARD_LIBRARY.sh_project_based_2023,
  };

  picks.push(subjectRef[profile.subject]);

  if (
    draft.courseType === 'pbl'
    || profile.archetype === 'engineering'
    || profile.archetype === 'inquiry'
    || profile.domain === 'campus'
  ) {
    picks.push(COURSE_STANDARD_LIBRARY.sh_project_based_2023);
  }

  if (draft.courseType !== 'activity') {
    picks.push(COURSE_STANDARD_LIBRARY.sh_course_implementation_2026);
  }

  const deduped = Array.from(new Map(picks.map((item) => [item.id, item])).values()).slice(0, 4);
  return deduped.map((item) => ({
    ...item,
    image: item.image || makeKnowledgeDiagramUrl(profile.visualThemeId, item.title, item.keyPoint),
  }));
};

const buildProfileResourcePool = (draft: CourseDraft, profile: CourseContentProfile): SegmentResource[] => {
  const topic = profile.primaryLabel;
  const baseResources: SegmentResource[] = [
    {
      title: `课程标准检索：${topic}`,
      url: 'https://www.moe.gov.cn/srcsite/A26/s8001/',
      note: '优先核对课程标准、核心素养与实施要求。',
    },
    {
      title: `国家中小学智慧教育平台：${topic}`,
      url: 'https://basic.smartedu.cn/',
      note: '查找与本课主题相关的公开课、案例与数字资源。',
    },
    {
      title: `B站检索：${profile.searchQuery}`,
      url: makeBilibiliSearchUrl(`${profile.searchQuery} 课程 案例`),
      note: '快速匹配演示视频、实验过程或案例讲解。',
    },
    {
      title: `图片参考：${topic}`,
      url: makeBaiduImageSearchUrl(`${topic} 场景 结构 设计`),
      note: '抓取视觉参考、结构草图或现场图片素材。',
    },
  ];

  if (profile.domain === 'ecology') {
    baseResources.splice(2, 1, {
      title: `生态案例检索：${topic}`,
      url: makeBilibiliSearchUrl(`${topic} 湿地 观察 实验`),
      note: '补充生态观察、样本实验与环境行动案例。',
    });
  }

  if (profile.domain === 'robotics' || profile.domain === 'maker') {
    baseResources.splice(2, 1, {
      title: `工程案例检索：${topic}`,
      url: makeBilibiliSearchUrl(`${topic} 结构 原型 演示`),
      note: '查看原型制作、结构设计与调试演示。',
    });
  }

  if (profile.domain === 'campus' || profile.domain === 'culture') {
    baseResources.splice(2, 1, {
      title: `设计案例检索：${topic}`,
      url: makeBilibiliSearchUrl(`${topic} 设计 展示 案例`),
      note: '补充空间设计、品牌表达与展陈案例。',
    });
  }

  if (profile.domain === 'ai' || profile.domain === 'data') {
    baseResources.splice(2, 1, {
      title: `AI案例检索：${topic}`,
      url: makeBilibiliSearchUrl(`${topic} AI 提示词 数据 分析`),
      note: '查找 AI 协作、数据分析和数字产品案例。',
    });
  }

  return baseResources.map((item) => ({
    ...item,
    image: item.image || makeKnowledgeDiagramUrl(profile.visualThemeId, item.title, item.note),
  }));
};

const buildCourseHeroImage = (profile: CourseContentProfile, draft: CourseDraft) => {
  const subtitle = `${draft.basicInfo.subject || typeLabels[draft.courseType]} · ${draft.basicInfo.grade || '课程生成预览'}`;
  return makeKnowledgeDiagramUrl(profile.visualThemeId, profile.primaryLabel, subtitle);
};

const buildModuleCardImage = (profile: CourseContentProfile, title: string, phase: string) =>
  makeKnowledgeDiagramUrl(profile.visualThemeId, title, phase);

const buildLessonCardImage = (profile: CourseContentProfile, title: string, duration: string) =>
  makeKnowledgeDiagramUrl(profile.visualThemeId, title, duration);

const makeTangqiaoParkImageUrl = (filename: string) => encodeURI(`/塘桥公园/${filename}`);

const TANGQIAO_PARK_ACTIVITY_IMAGES: Record<string, string[]> = {
  A1: [
    '6张家浜河.png',
    '观鸟.JPG',
    '巡河.JPG',
    '试纸对比.JPG',
    '水质监测.JPG',
    '水质观察.JPG',
    '填写学习单.JPG',
  ],
  A2: [
    '仿生蝴蝶1.jpg',
    '俯瞰塘桥公园全景.JPG',
    '张家浜河故事.JPG',
    '科普画廊.JPG',
    '填写学习单.JPG',
  ],
  A3: [
    '仿生蝴蝶1.jpg',
    '提问河长.JPG',
    '张家浜河故事.JPG',
    '科普画廊.JPG',
    '填写学习单.JPG',
    '1.塘桥公园全景.jpg',
    '填写学习单.JPG',
  ],
};

const ACTIVITY_MEDIA_TOPICS: Record<string, Array<{ visual: string; videoTitle: string; bvid: string }>> = {
  A1: [
    { visual: '河道治理观察卡', videoTitle: '通州湾观鸟——水鸟篇（3）', bvid: 'BV1bN4y1y7KX' },
    { visual: '湿地水鸟观察卡', videoTitle: '教你辨别最常见的四种白鹭（上）', bvid: 'BV1xT4y137P4' },
    { visual: '树木体检观察卡', videoTitle: '教你给花看病：叶片病害表现', bvid: 'BV16h4y1p7Kr' },
    { visual: 'pH试纸比色卡', videoTitle: 'AZ酸度pH笔开箱与测量演示', bvid: 'BV1ug411C72N' },
    { visual: '溶解氧检测卡', videoTitle: '多参数水质分析仪操作视频', bvid: 'BV1gWZEYpE1J' },
    { visual: '水质变化对比卡', videoTitle: '水位水质实时采集与监控演示', bvid: 'BV1JLetz1E4L' },
    { visual: '发现与建议表达卡', videoTitle: '观鸟记录与分享案例', bvid: 'BV11r421W7nU' },
  ],
  A2: [
    { visual: '机器蝴蝶观察卡', videoTitle: 'Festo 仿生蝴蝶', bvid: 'BV1qW41157ah' },
    { visual: '灵感搜图卡', videoTitle: '即梦如何写提示词-方法一', bvid: 'BV1tsgtzKEhB' },
    { visual: '提示词改写卡', videoTitle: '即梦AI海报实战', bvid: 'BV1oZTszNEWV' },
    { visual: 'AI 补画灵感卡', videoTitle: '用即梦AI+神提示词搞分镜', bvid: 'BV1rRM2z6E8C' },
    { visual: '海报收尾卡', videoTitle: '剪映关键帧卡点教程', bvid: 'BV1faG1z3Evs' },
  ],
  A3: [
    { visual: '扑翼结构观察卡', videoTitle: 'Festo 仿生蝴蝶', bvid: 'BV1qW41157ah' },
    { visual: '证据驱动创意卡', videoTitle: 'Festo eMotionButterflies 英文演示', bvid: 'BV1Mg4y1D7C9' },
    { visual: 'AI提示词拼装卡', videoTitle: 'AI大模型 Prompt 提示词工程教程', bvid: 'BV1StLJzfEJD' },
    { visual: '图像筛选评分卡', videoTitle: '15分钟提示词写作入门', bvid: 'BV1ww4m1y7sV' },
    { visual: '5秒动画分镜卡', videoTitle: '剪映关键帧卡点教程', bvid: 'BV1faG1z3Evs' },
    { visual: '动效与标语排布卡', videoTitle: '剪映关键帧推拉镜头教程', bvid: 'BV1rR4y1X7fQ' },
    { visual: '发布路演表达卡', videoTitle: '剪映关键帧转场教程', bvid: 'BV13MG1zfEiF' },
  ],
};

const ACTIVITY_PRACTICE_LIBRARY: Record<string, SegmentPracticeCard[]> = {
  A1: [
    {
      mode: 'game',
      title: '闯关：出发安全挑战',
      guide: '选出更像小河长的出发方式。',
      game: {
        question: '巡河开始前，哪种做法更好？',
        options: ['不听分工自己跑', '先听规则，再拿好装备排队出发', '边走边打闹', '看见水边就靠过去'],
        answerIndex: 1,
        explanation: '先听规则、再出发，才更安全。',
      },
    },
    {
      mode: 'game',
      title: '闯关：夜鹭观察挑战',
      guide: '选出更像小河长的观察方法。',
      game: {
        question: '看到夜鹭（yè lù）时，怎么记录更好？',
        options: ['只说“我看到了”', '记下地点、动作，再拍一张照片', '只拍远远的一张图', '跟着鸟一直跑'],
        answerIndex: 1,
        explanation: '会观察、会记录，才是真正的小河长。',
      },
    },
    {
      mode: 'game',
      title: '闯关：试纸颜色挑战',
      guide: '试纸变色后，下一步要做什么？',
      game: {
        question: '看到试纸（shì zhǐ）变色后，最该做哪一步？',
        options: ['马上丢掉不管', '和色卡比一比，再记下来', '随便猜一个颜色', '只问别人答案'],
        answerIndex: 1,
        explanation: '比色再记录，结果才更清楚。',
      },
    },
    {
      mode: 'worksheet',
      title: '学习单：植物小医生卡',
      guide: '让 AI 帮你认植物，再写一句自己的想法。',
      worksheetPrompts: [
        '这株植物哪里看起来不太舒服？你想帮它做什么？',
      ],
    },
    {
      mode: 'worksheet',
      title: '学习单：分享小卡',
      guide: '用一句话说出你的护水心愿。',
      worksheetPrompts: [
        '我今天最想保护张家浜的什么？',
      ],
    },
  ],
  A2: [
    {
      mode: 'game',
      title: '闯关：蝴蝶灵感挑战',
      guide: '选出最适合画进海报的观察点。',
      game: {
        question: '看到机器蝴蝶后，哪一句最适合带进你的海报？',
        options: ['我什么都没看见', '它拍动翅膀，像真的蝴蝶在河边飞', '它只是一个玩具', '我只想画天空，不要主角'],
        answerIndex: 1,
        explanation: '抓住动作和样子，灵感会更清楚。',
      },
    },
    {
      mode: 'game',
      title: '闯关：关键词选择',
      guide: '选出更容易找到灵感图的一组关键词。',
      game: {
        question: '想搜“未来张家浜”，哪组关键词更容易找到接近的图？',
        options: ['好看、漂亮、喜欢', '张家浜、白鹭、未来步道、清清的河水', '随便搜一搜', '只写未来'],
        answerIndex: 1,
        explanation: '地方、主角和画面一起写，AI 才更容易懂。',
      },
    },
    {
      mode: 'canvas',
      title: '未来张家浜画板',
      guide: '先搜一张像的图，再回到空白画板上画出来，最后写一句话，请 AI 帮你接着想。',
      canvas: {
        textLabel: '给你的画写一句话',
        textPlaceholder: '比如：10 年后，张家浜有会发光的步道、很多白鹭，还有会自己浇水的小花园。',
        inspirationPrompts: ['清清的河水', '很多白鹭', '会发光的步道', '会开花的小桥', '会呼吸的树', '会提醒大家保护环境的小机器人'],
        aiActionLabel: 'AI 看看我的画',
      },
    },
    {
      mode: 'prompt_builder',
      title: '提示词拼装台',
      guide: '点一点场景和主角，系统就会帮你拼出一版提示词。',
      promptBuilder: {
        searchSuggestions: ['未来城中公园', '世界水日海报', '未来河道', '白鹭 湿地 海报', '未来生态社区'],
        categories: [
          {
            id: 'scene',
            label: '先选场景',
            options: ['未来张家浜', '未来城中公园', '会发光的河边步道'],
          },
          {
            id: 'subject',
            label: '再选主角',
            options: ['白鹭和小朋友', '护水小机器人', '很多树和小桥'],
          },
          {
            id: 'mood',
            label: '再选感觉',
            options: ['清清的、明亮的', '绿色很多、很温暖', '像未来电影海报'],
          },
          {
            id: 'detail',
            label: '最后加细节',
            options: ['蓝绿色河水', '会开花的小路', '世界水日海报'],
          },
        ],
        noteLabel: '再补 1 句你的想法',
        notePlaceholder: '比如：我想让大家一看就觉得这里很干净、很想来保护它。',
      },
    },
    {
      mode: 'worksheet',
      title: '学习单：分享邀请卡',
      guide: '用一句话说出你的环保邀请。',
      worksheetPrompts: [
        '我想让大家一起做的一件护水小事是什么？',
      ],
    },
  ],
  A3: [
    {
      mode: 'game',
      title: '闯关：样本准备挑战',
      guide: '选出更好的样本准备方法。',
      game: {
        question: '准备样本时，哪种做法更好？',
        options: ['所有样本混在一起', '轻轻放好，并贴上小组名字', '随手一放就开始看', '不记样本从哪里来'],
        answerIndex: 1,
        explanation: '整理好、贴好名字，后面观察才不会乱。',
      },
    },
    {
      mode: 'game',
      title: '闯关：显微镜小挑战',
      guide: '选出更正确的观察顺序。',
      game: {
        question: '用显微镜（xiǎn wēi jìng）时，先做哪一步更好？',
        options: ['先把画面调清楚', '直接乱按放大', '不看光线', '随便放样本'],
        answerIndex: 0,
        explanation: '先把画面调清楚，再慢慢观察，就更容易发现小秘密。',
      },
    },
    {
      mode: 'worksheet',
      title: '学习单：羽毛发现卡',
      guide: '用一句话写下你的发现。',
      worksheetPrompts: [
        '羽毛看起来像什么？你觉得它为什么不太怕水？',
      ],
    },
    {
      mode: 'game',
      title: '闯关：气孔小门挑战',
      guide: '选出最像气孔（qì kǒng）的说法。',
      game: {
        question: '叶子上的气孔（qì kǒng）更像什么？',
        options: ['会呼吸的小门', '一块石头', '一条大马路', '一根羽毛'],
        answerIndex: 0,
        explanation: '气孔像小门，能帮植物呼吸和交换空气。',
      },
    },
    {
      mode: 'worksheet',
      title: '学习单：健康报告卡',
      guide: '留下你今天看到的一个小秘密。',
      worksheetPrompts: [
        '我在显微镜里看到的一个小秘密是什么？',
      ],
    },
  ],
};

const buildActivityKnowledgeMedia = (
  themeId: string,
  slotIndex: number,
  slotTitle: string,
): SegmentKnowledgeMedia[] => {
  const topic = ACTIVITY_MEDIA_TOPICS[themeId]?.[slotIndex];
  if (!topic) return [];
  const localImage = TANGQIAO_PARK_ACTIVITY_IMAGES[themeId]?.[slotIndex];
  return [
    {
      type: 'image',
      title: topic.visual,
      url: localImage ? makeTangqiaoParkImageUrl(localImage) : makeKnowledgeDiagramUrl(themeId, topic.visual, slotTitle),
    },
    {
      type: 'video',
      title: topic.videoTitle,
      url: makeBilibiliVideoUrl(topic.bvid),
      thumbnail: makeKnowledgeDiagramUrl(themeId, topic.videoTitle, '点开看看老师怎么做'),
      note: '点开视频，跟着一起学。',
    },
  ];
};

const parseActivityLessonTitles = (draft: CourseDraft) => {
  const fromChallengeTask = draft.typedQuickDesign.activity.challengeTask
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3);

  const fallback = ACTIVITY_THEME_LIBRARY.map((theme) => theme.lessonTitle);
  return fromChallengeTask.length === 3 ? fromChallengeTask : fallback;
};

const stripSlotTimeLabel = (title: string) => title.replace(/^\d{2}-\d{2}min\s*/u, '').trim();

const joinSlotTitles = (slots: ActivityThemeSlot[]) => slots
  .map((slot) => stripSlotTimeLabel(slot.title))
  .filter(Boolean)
  .join('→');

const mergeOptionalClause = (base: string, patch: string, label: string) => {
  const clean = patch.trim();
  if (!clean) return base;
  const normalizedBase = base.replace(/[。；，\s]+$/u, '');
  return `${normalizedBase}；${label}：${clean}`;
};

const buildActivityMinimalTemplate = (
  theme: ActivityThemeTemplate,
  lessonTitle: string,
  draft: CourseDraft,
): LessonMinimalTemplate => {
  const startCount = Math.min(2, theme.slots.length);
  const finishCount = theme.slots.length > 4 ? 2 : 1;
  const coreStart = startCount;
  const coreEnd = Math.max(coreStart, theme.slots.length - finishCount);
  const startFlow = joinSlotTitles(theme.slots.slice(0, startCount));
  const coreFlow = joinSlotTitles(theme.slots.slice(coreStart, coreEnd));
  const finishFlow = joinSlotTitles(theme.slots.slice(coreEnd));
  const finalSlot = theme.slots[theme.slots.length - 1];
  const finalTasks = finalSlot?.tasks.slice(0, 2).join('、') || '完成主题成果发布';

  return {
    objective: mergeOptionalClause(
      `围绕【${lessonTitle}】完成：${theme.objectives.join('；')}`,
      draft.quickDesign.coreTask,
      '课程挑战',
    ),
    activity: `学生按10-15分钟任务板推进：起步（${startFlow}）→核心探究（${coreFlow}）→发布复盘（${finishFlow}）。`,
    output: mergeOptionalClause(
      `本主题成果：${finalTasks}，并提交阶段学习打卡。`,
      draft.quickDesign.expectedOutcome,
      '补充成果',
    ),
    assessment: mergeOptionalClause(
      '依据任务完成证据、数据解释质量、团队协作与现场表达进行评价。',
      draft.quickDesign.assessment,
      '补充评价',
    ),
  };
};

const ACTIVITY_SUBMISSION_UPLOAD_CONFIG: Record<string, { uploadLabel: string; helperText: string }> = {
  A1: {
    uploadLabel: '上传巡河照片或记录卡',
    helperText: '上传 1 张巡河照片、观察卡或小组记录。',
  },
  A2: {
    uploadLabel: '上传海报作品或画板截图',
    helperText: '上传 1 张最终海报、参考生成图或画板截图。',
  },
  A3: {
    uploadLabel: '上传显微观察图或健康报告',
    helperText: '上传 1 张显微图、叶片图或你的健康报告。',
  },
};

const buildActivityThemeSegments = (
  theme: ActivityThemeTemplate,
  lessonOrder: number,
  draft: CourseDraft,
): LessonSegmentTemplate[] => {
  const customResources = draft.resources.length ? pickResources(draft.resources) : [];
  const mergedResources = customResources.length ? customResources : theme.resources;

  return theme.slots.map((slot, slotIndex) => {
    const isLast = slotIndex === theme.slots.length - 1;
    const practiceCard = ACTIVITY_PRACTICE_LIBRARY[theme.id]?.[slotIndex];
    return {
      id: `${theme.id}-lesson-${lessonOrder}-slot-${slotIndex + 1}`,
      title: slot.title,
      duration: slot.duration,
      description: slot.description,
      knowledgeCard: {
        title: '知识卡片',
        points: slot.knowledgePoints,
        media: buildActivityKnowledgeMedia(theme.id, slotIndex, slot.title),
      },
      practiceCard,
      checklist: slot.tasks.length > 0 ? {
        title: '任务步骤',
        note: '先完成任务步骤，再提交学习单或闯关。',
        items: slot.tasks,
      } : undefined,
      submission: slot.submission
        ? {
          label: '上传我的作品',
          placeholder: slot.submission,
          allowUpload: true,
          requireUpload: true,
          uploadLabel: ACTIVITY_SUBMISSION_UPLOAD_CONFIG[theme.id]?.uploadLabel || '上传作品',
          helperText: ACTIVITY_SUBMISSION_UPLOAD_CONFIG[theme.id]?.helperText || '上传 1 份你的课堂作品。',
        }
        : undefined,
      resources: isLast ? mergedResources : undefined,
    };
  });
};

const buildSegments = (
  draft: CourseDraft,
  profile: CourseContentProfile,
  courseType: CourseType,
  lessonTitle: string,
  lessonOrder: number,
  enhancement?: TemplateGenerationEnhancement,
): LessonSegmentTemplate[] => {
  const level = draft.preferences.entryDifficulty;
  const segments: LessonSegmentTemplate[] = [];
  const recommendedResources = [
    ...(enhancement?.extraResources ?? []),
    ...buildProfileResourcePool(draft, profile),
  ].filter((item, index, list) => list.findIndex((candidate) => candidate.title === item.title && candidate.url === item.url) === index);
  const knowledgePoints = buildLessonKnowledgePoints(profile, draft, lessonTitle);
  const practiceCard = buildSegmentPracticeCard(profile, courseType, lessonTitle, lessonOrder);
  const taskChecklist = [
    `明确本课任务：${lessonTitle}`,
    profile.archetype === 'engineering'
      ? '记录结构、材料或数据证据'
      : profile.archetype === 'inquiry'
        ? '记录观察现象与关键证据'
        : profile.archetype === 'design' || profile.archetype === 'expression'
          ? '完成构思、草图或作品表达'
          : '整理思路并完成过程记录',
    level === 'advanced' ? '写出1条可执行的升级方案' : '完成小组汇报或结果整理',
  ];

  segments.push({
    id: `lesson-${lessonOrder}-kickoff`,
    title: profile.archetype === 'inquiry' ? '观察起步' : '任务起跑',
    duration: '6-8min',
    description: profile.archetype === 'inquiry'
      ? '先看现象、定问题，再进入探究任务。'
      : '用最少步骤完成分工和目标确认，快速进入挑战。',
    checklist: {
      title: '学生行动卡',
      note: '完成前 2 项即可解锁本课主任务。',
      items: taskChecklist,
    },
  });

  segments.push({
    id: `lesson-${lessonOrder}-core`,
    title: profile.archetype === 'engineering'
      ? '工程工坊'
      : profile.archetype === 'inquiry'
        ? '核心探究'
        : profile.archetype === 'design' || profile.archetype === 'expression'
          ? '创意工坊'
          : '核心练习',
    duration: '15-20min',
    description: `围绕“${lessonTitle}”完成本课的核心互动与过程记录。`,
    knowledgeCard: {
      title: '本课知识卡',
      points: knowledgePoints,
      media: [
        {
          type: 'image',
          title: `${lessonTitle}学习图卡`,
          url: makeKnowledgeDiagramUrl(profile.visualThemeId, lessonTitle, profile.primaryLabel),
          note: '按图理解任务，再进入实践。',
        },
      ],
    },
    practiceCard,
    checklist: {
      title: '执行步骤',
      note: '先完成互动任务，再整理本课结果。',
      items: [
        `理解“${lessonTitle}”的关键要求`,
        profile.archetype === 'analysis'
          ? '整理思路、方法和判断依据'
          : '记录关键证据或中间过程',
        '完成本段输出并准备反馈',
      ],
    },
  });

  if (level !== 'easy' && practiceCard.mode !== 'game') {
    segments.push({
      id: `lesson-${lessonOrder}-qa`,
      title: '策略判断',
      duration: '4-5min',
      description: '用一个关键问题帮助学生快速校准方向。',
      qa: {
        question: `围绕“${lessonTitle}”，哪种做法更有助于完成高质量成果？`,
        options: [
          '只看最后结果，不记录过程',
          '先明确目标，再保留证据并边做边调整',
          '只凭感觉推进，不和同伴交流',
          '遇到问题马上放弃当前方案',
        ],
        answerIndex: 1,
        explanation: '高质量学习要明确目标、保留证据、及时调整，并通过协作提升结果。',
      },
    });
  }

  segments.push({
    id: `lesson-${lessonOrder}-submission`,
    title: '本课提交',
    duration: '8-10min',
    description: '保留过程证据，便于后续复盘与展示。',
    submission: {
      label: `第${lessonOrder}课时提交`,
      placeholder: courseType === 'pbl'
        ? '写下本课完成了什么、遇到什么问题、下一步打算如何迭代。'
        : '写下本课任务完成情况、同伴反馈和你的改进点。',
    },
  });

  if (level === 'advanced' || draft.resources.length > 0) {
    segments.push({
      id: `lesson-${lessonOrder}-resources`,
      title: '拓展资源',
      duration: '课后 10min',
      description: '按需分层，确保不同水平学生都能继续推进。',
      resources: pickResources(draft.resources, recommendedResources),
    });
  }

  return segments;
};

const buildActivityStudentModules = (draft: CourseDraft): WaterfallModule[] => {
  const lessonTitles = parseActivityLessonTitles(draft);

  return ACTIVITY_THEME_LIBRARY.map((theme, index) => {
    const lessonTitle = lessonTitles[index] || theme.lessonTitle;

    return {
      id: theme.id,
      phase: theme.phase,
      title: theme.moduleTitle,
      icon: theme.icon,
      tone: theme.tone,
      duration: theme.duration,
      tools: theme.tools,
      objectives: theme.objectives,
      lessons: [
        {
          id: `${theme.id}-lesson-1`,
          order: index + 1,
          title: lessonTitle,
          duration: '90min',
          description: theme.lessonDescription,
          minimalTemplate: buildActivityMinimalTemplate(theme, lessonTitle, draft),
          segments: buildActivityThemeSegments(theme, index + 1, draft),
        },
      ],
    };
  });
};

const withLessonIndex = (modules: WaterfallModule[]) => {
  let lessonOrder = 1;
  return modules.map((module) => ({
    ...module,
    lessons: module.lessons.map((lesson) => ({
      ...lesson,
      order: lessonOrder++,
    })),
  }));
};

const PBL_APPLIED_AESTHETICS_KEYWORDS = [
  '应用美学',
  '舌尖',
  '美食',
  '城隍庙',
  '课纲框架',
  '因未pbl应用美学',
  'ying yong mei xue',
];

const shouldUseAppliedAestheticsPbl = (draft: CourseDraft) => {
  if (draft.courseType !== 'pbl') return false;

  const sourceParts = [
    draft.basicInfo.title,
    draft.basicInfo.summary,
    draft.basicInfo.objectives,
    draft.basicInfo.subject,
    draft.coreDesign.drivingQuestion,
    draft.coreDesign.scenario,
    draft.coreDesign.milestones,
    draft.quickDesign.coreTask,
    draft.quickDesign.activityFlow,
    draft.quickDesign.expectedOutcome,
    ...draft.resources.map((resource) => `${resource.name} ${resource.notes} ${resource.url}`),
  ]
    .map((item) => item.trim())
    .filter(Boolean);

  if (sourceParts.length === 0) return true;

  const source = sourceParts.join(' ').toLowerCase();
  return PBL_APPLIED_AESTHETICS_KEYWORDS.some((keyword) => source.includes(keyword.toLowerCase()));
};

type PblAestheticModuleId = 'P1' | 'P2' | 'P3' | 'P4';
type PblAestheticThemeId = 'P1' | 'P2' | 'P3' | 'P4';

interface PblAestheticChapterSeed {
  id: string;
  moduleId: PblAestheticModuleId;
  title: string;
  duration: string;
  description: string;
  visualTopic: string;
  visualAction: string;
  knowledgePoints: string[];
  warmupGame: SegmentQa;
  practiceCard: SegmentPracticeCard;
  starterTasks: string[];
  studioTasks: string[];
  submission: string;
  resourceItems: Array<{
    title: string;
    note: string;
    url?: string;
  }>;
}

const PBL_AESTHETIC_MODULE_DESCRIPTORS: Array<Omit<WaterfallModule, 'lessons'>> = [
  {
    id: 'P1',
    phase: '第一阶段：发现问题',
    title: '调研与问题定义',
    icon: 'travel_explore',
    tone: 'teal',
    duration: '第1-2周',
    tools: ['识图任务卡', '调研拍照清单'],
    objectives: ['看见商品差异', '明确主打美食方向'],
  },
  {
    id: 'P2',
    phase: '第二阶段：设计打样',
    title: '包装与品牌创作',
    icon: 'design_services',
    tone: 'emerald',
    duration: '第3-5周',
    tools: ['结构草图', 'VI创作板'],
    objectives: ['完成包装打样', '形成品牌识别系统'],
  },
  {
    id: 'P3',
    phase: '第三阶段：传播实战',
    title: '海报传播与城市任务',
    icon: 'storefront',
    tone: 'amber',
    duration: '第6-7周',
    tools: ['传播海报', '实战任务单'],
    objectives: ['形成宣传表达', '完成真实场景实战'],
  },
  {
    id: 'P4',
    phase: '第四阶段：展会发布',
    title: '终期汇报与成长评估',
    icon: 'emoji_events',
    tone: 'slate',
    duration: '第8周',
    tools: ['展会舞台', '成长雷达图'],
    objectives: ['完成公开展演', '沉淀个人成长证据'],
  },
];

const PBL_AESTHETIC_CHAPTERS: PblAestheticChapterSeed[] = [
  {
    id: 'C1',
    moduleId: 'P1',
    title: 'Chapter1 项目启动与分组',
    duration: '4课时',
    description: '从“家里美食”走向“可售商品”，完成项目分组与目标确定。',
    visualTopic: '家里美食 VS 商店商品',
    visualAction: '商品必要元素识别',
    knowledgePoints: [
      '先看图比较：同样是食物，为什么有的能成为商品？',
      '商品至少有：名称、价格、包装、故事。',
      '小组只选1个主打品，后续连续打磨。',
    ],
    warmupGame: {
      question: '哪组信息最像“可售商品”？',
      options: ['只写“好吃”', '名称+价格+包装+购买对象', '只画一张图', '只说口味不定价'],
      answerIndex: 1,
      explanation: '商品需要完整信息，顾客才知道“是什么、卖给谁、值不值”。',
    },
    practiceCard: {
      mode: 'worksheet',
      title: '学习单：我们的主打美食',
      guide: '3分钟定方向，5分钟完成小组卡。',
      worksheetPrompts: ['我们选哪款主打美食？', '这款美食最吸引人的3个词？', '我们希望卖给谁？'],
    },
    starterTasks: ['看图找出“商品”与“自家食物”差异', '完成小组分工（讲解/记录/设计）', '选定主打美食'],
    studioTasks: ['完成主打美食学习单', '确定小组口号', '把成果贴到班级任务墙'],
    submission: '上传主打美食卡，并写一句“我们为什么选它”。',
    resourceItems: [
      { title: '项目总览图', note: '8个Chapter学习路线' },
      { title: '商品要素图卡', note: '名称/价格/包装/故事' },
      { title: '课纲原始记录', note: 'PBL应用美学课纲框架（xlsx）', url: '/pbl-assets/pbl-applied-aesthetics-framework.xlsx' },
    ],
  },
  {
    id: 'C2',
    moduleId: 'P1',
    title: 'Chapter2 文案与包装功能',
    duration: '4课时',
    description: '学习“好文案+好包装”的组合，完成第一版商品故事。',
    visualTopic: '商业故事三句法',
    visualAction: '包装功能拆解',
    knowledgePoints: [
      '好文案要回答：给谁看、解决什么、为什么选我。',
      '包装不只好看，还要保护、传递信息、便于携带。',
      '先讲清楚功能，再做美感升级。',
    ],
    warmupGame: {
      question: '哪个句子最像“商品文案”？',
      options: ['我觉得不错', '一口软糯，放学路上3分钟补能量', '随便买吧', '看起来很好'],
      answerIndex: 1,
      explanation: '优秀文案要具体，让顾客知道“场景+价值+理由”。',
    },
    practiceCard: {
      mode: 'homework',
      title: '作业上传：超市调研战报',
      guide: '拍照记录同类商品，写出你们的改进点。',
      homework: {
        textLabel: '调研结论（3行）',
        textPlaceholder: '写下：同类商品价格、包装亮点、你们想改进的地方。',
        requirePhoto: true,
        photoLabel: '上传超市调研照片',
      },
    },
    starterTasks: ['看图识别3种包装功能', '讨论“我们最想学哪种包装优点”', '圈出1个需要改进的细节'],
    studioTasks: ['完成调研拍照', '写出3行调研结论', '给同伴组提1条改进建议'],
    submission: '上传调研战报：1张图 + 3行结论。',
    resourceItems: [
      { title: '文案句型图卡', note: '场景+价值+行动' },
      { title: '包装功能图谱', note: '保护/识别/携带' },
      { title: '超市调研清单', note: '拍照对比模板' },
    ],
  },
  {
    id: 'C3',
    moduleId: 'P2',
    title: 'Chapter3 包装结构打样',
    duration: '4课时',
    description: '通过草图和素胚，把“包装想法”变成可落地结构。',
    visualTopic: '包装展开图识读',
    visualAction: '折线与粘贴边标注',
    knowledgePoints: [
      '展开图要先找：开口、底部、折线、粘贴边。',
      '结构要兼顾“能装下、能站稳、好拿取”。',
      '打样失败是正常迭代证据。',
    ],
    warmupGame: {
      question: '先做哪一步最稳妥？',
      options: ['直接上色', '先画展开图并标注关键线', '先写广告语', '先拍照再说'],
      answerIndex: 1,
      explanation: '先把结构跑通，再做视觉优化，效率更高。',
    },
    practiceCard: {
      mode: 'annotate',
      title: '标注任务：包装结构证据板',
      guide: '上传打样草图，圈出关键结构并写出用途。',
      annotate: {
        noteLabel: '结构说明',
        notePlaceholder: '写下：开口在哪、折线在哪、为什么这样设计。',
        targetHints: ['圈出开口位置', '圈出折线和粘贴边', '写出1条“结构优化建议”'],
        requireText: true,
        requireImage: true,
        minStrokes: 2,
      },
    },
    starterTasks: ['看图找出展开图关键区域', '小组确认打样尺寸', '准备纸样和工具'],
    studioTasks: ['上传草图并标注', '写出结构说明', '完成一次结构迭代'],
    submission: '提交打样证据：结构标注图 + 1条优化建议。',
    resourceItems: [
      { title: '展开图模板卡', note: '开口/折线/粘贴边' },
      { title: '打样迭代记录单', note: '版本1→版本2' },
      { title: '结构检查清单', note: '稳定/开合/承重' },
    ],
  },
  {
    id: 'C4',
    moduleId: 'P2',
    title: 'Chapter4 产品VI设计',
    duration: '4课时',
    description: '完成品牌名、LOGO、IP形象与主色系统。',
    visualTopic: '品牌识别系统',
    visualAction: 'LOGO+IP+主色搭配',
    knowledgePoints: [
      'VI要统一：名字、图形、颜色、语气。',
      '小学生品牌设计也要“看得懂、记得住、愿意买”。',
      '颜色不求多，2~3个主色更清晰。',
    ],
    warmupGame: {
      question: '哪种品牌信息更容易被记住？',
      options: ['每张图都换风格', '名称+LOGO+主色统一', '只有名字没有图形', '只有图形没有名字'],
      answerIndex: 1,
      explanation: '统一的视觉系统能快速建立品牌记忆点。',
    },
    practiceCard: {
      mode: 'worksheet',
      title: '学习单：品牌三件套',
      guide: '完成品牌名、口号和视觉主色。',
      worksheetPrompts: ['品牌名是什么？', '一句口号怎么说？', '主色选哪2-3个？为什么？'],
    },
    starterTasks: ['看图比较不同品牌识别系统', '小组投票确定品牌方向', '分配LOGO/IP绘制任务'],
    studioTasks: ['完成品牌三件套学习单', '组内互评并改1轮', '输出最终品牌板'],
    submission: '上传品牌板，并说一句“我们的品牌性格”。',
    resourceItems: [
      { title: 'LOGO构图卡', note: '图形简化步骤' },
      { title: '主色搭配卡', note: '2~3色组合建议' },
      { title: 'IP形象草图卡', note: '角色表情与动作' },
    ],
  },
  {
    id: 'C5',
    moduleId: 'P2',
    title: 'Chapter5 包装印刷设计',
    duration: '4课时',
    description: '把平面草图转成可印刷版本，完成上色与版面排布。',
    visualTopic: '包装版面必备元素',
    visualAction: '上色与排版流程',
    knowledgePoints: [
      '包装版面至少要有：品名、卖点、规格、价格。',
      '信息层级要清楚：先看主标题，再看细节。',
      '上色阶段要检查对比度与可读性。',
    ],
    warmupGame: {
      question: '版面设计第一优先是什么？',
      options: ['特效越多越好', '信息清楚、主次分明', '颜色越多越醒目', '把字全部放一起'],
      answerIndex: 1,
      explanation: '好包装先保证看得清、读得懂，再追求视觉惊喜。',
    },
    practiceCard: {
      mode: 'homework',
      title: '作业上传：印刷打样包',
      guide: '上传上色稿，并写清材质和成本。',
      homework: {
        textLabel: '打样说明',
        textPlaceholder: '写下：材质选择、预计成本、最满意的版面细节。',
        requirePhoto: true,
        photoLabel: '上传上色或印刷打样照片',
      },
    },
    starterTasks: ['看图核对包装必备信息', '确定版面主标题位置', '分工完成上色与排版'],
    studioTasks: ['上传打样照片', '补充打样说明', '根据反馈改1版'],
    submission: '提交打样包：1张图 + 材质成本说明。',
    resourceItems: [
      { title: '版面层级卡', note: '主标题/副标题/信息区' },
      { title: '印刷材质对照卡', note: '纸张触感与效果' },
      { title: '成本速算卡', note: '单价×数量' },
    ],
  },
  {
    id: 'C6',
    moduleId: 'P3',
    title: 'Chapter6 海报叙事与预算',
    duration: '4课时',
    description: '把产品故事变成海报表达，并练习简易预算。',
    visualTopic: '海报叙事三格',
    visualAction: '预算清单可视化',
    knowledgePoints: [
      '海报叙事建议：开场吸引→核心卖点→行动号召。',
      '预算是设计的一部分，要会算也要会解释。',
      '图像、文字、数字要互相支持。',
    ],
    warmupGame: {
      question: '一张有效海报应先让观众看到什么？',
      options: ['所有字一起出现', '最核心卖点和主视觉', '背景纹理', '小字说明'],
      answerIndex: 1,
      explanation: '先抓核心信息，再引导观众看次级内容。',
    },
    practiceCard: {
      mode: 'worksheet',
      title: '学习单：海报+预算双卡',
      guide: '用两张小卡完成传播设计。',
      worksheetPrompts: ['海报主视觉想传达什么？', '预算清单3项（材料/制作/展示）', '写一句宣传短诗或标语'],
    },
    starterTasks: ['看图拆解海报叙事顺序', '确定主视觉和标语', '列出预算3项'],
    studioTasks: ['完成海报+预算双卡', '组内互讲30秒', '根据反馈修改标语'],
    submission: '上传海报草案，并写一句“最想打动谁”。',
    resourceItems: [
      { title: '海报分镜卡', note: '开场/卖点/号召' },
      { title: '预算记录卡', note: '3项成本速记' },
      { title: '标语灵感卡', note: '短句模板' },
    ],
  },
  {
    id: 'C7',
    moduleId: 'P3',
    title: 'Chapter7 城隍庙美食大作战',
    duration: '4课时',
    description: '在真实场景进行小组实践，记录顾客反馈并快速迭代。',
    visualTopic: '城市场景任务地图',
    visualAction: '顾客反馈记录法',
    knowledgePoints: [
      '真实场景更能检验产品是否“有人愿意买”。',
      '每次沟通都要留证据：谁、说了什么、我们怎么改。',
      '团队协作比个人单打更关键。',
    ],
    warmupGame: {
      question: '实战时哪种做法更有效？',
      options: ['只顾推销不记录', '边展示边记录顾客反馈', '只拍照不交流', '只让一个人负责全部任务'],
      answerIndex: 1,
      explanation: '记录真实反馈，才能完成下一轮有依据的迭代。',
    },
    practiceCard: {
      mode: 'homework',
      title: '作业上传：实战战报',
      guide: '上传现场照片，写出数据与改进动作。',
      homework: {
        textLabel: '实战战报',
        textPlaceholder: '写下：卖出了什么、顾客反馈、下一轮准备怎么改。',
        requirePhoto: true,
        photoLabel: '上传城隍庙实战照片',
      },
    },
    starterTasks: ['看图确认实战动线与岗位', '准备展示话术', '明确反馈记录格式'],
    studioTasks: ['上传现场照片', '完成实战战报', '提出1条可执行改进'],
    submission: '提交实战战报：照片+反馈+改进行动。',
    resourceItems: [
      { title: '实战动线图', note: '展示点位与分工' },
      { title: '反馈记录卡', note: '顾客原话+改进动作' },
      { title: '话术速查卡', note: '30秒介绍模板' },
    ],
  },
  {
    id: 'C8',
    moduleId: 'P4',
    title: 'Chapter8 终期汇报与评估',
    duration: '4课时',
    description: '举办美食博览会，完成终期汇报与成长评估。',
    visualTopic: '终期展会舞台图',
    visualAction: '成长雷达自评图',
    knowledgePoints: [
      '终期展示要清楚说出：作品、证据、改进。',
      '评估维度可参考：运算、调研、问题解决、科学学习、协作。',
      '成长不只看结果，也看过程证据。',
    ],
    warmupGame: {
      question: '哪种汇报最有说服力？',
      options: ['只讲感受', '作品展示+过程证据+改进计划', '只放图片不讲解', '只讲销量'],
      answerIndex: 1,
      explanation: '完整汇报要有成果、证据和下一步计划，才能体现真实成长。',
    },
    practiceCard: {
      mode: 'worksheet',
      title: '学习单：我的成长雷达',
      guide: '用简短句子完成终期自评。',
      worksheetPrompts: ['我最有进步的一项能力是什么？', '我最想继续升级的一项能力是什么？', '给下一届同学一条建议'],
    },
    starterTasks: ['看图规划展位与汇报顺序', '分配讲解、演示、答疑角色', '准备成长证据卡'],
    studioTasks: ['完成成长雷达学习单', '彩排30秒讲解', '收集同伴反馈并微调'],
    submission: '上传展会照片，并写30秒终期介绍词。',
    resourceItems: [
      { title: '终期汇报模板', note: '作品+证据+改进' },
      { title: '成长雷达图卡', note: '5维能力自评' },
      { title: '评估标准速览', note: 'SOLO与课堂表现' },
    ],
  },
];

const buildPblAestheticMedia = (chapter: PblAestheticChapterSeed): SegmentKnowledgeMedia[] => {
  const themeId = chapter.moduleId as PblAestheticThemeId;
  return [
    {
      type: 'image',
      title: `${chapter.visualTopic}观察卡`,
      url: makeKnowledgeDiagramUrl(themeId, chapter.visualTopic, chapter.title),
      note: '先看重点，再行动。',
    },
    {
      type: 'image',
      title: `${chapter.visualAction}行动卡`,
      url: makeKnowledgeDiagramUrl(themeId, chapter.visualAction, '1识图 2动手 3上墙'),
      note: '按步骤完成小组任务。',
    },
  ];
};

const buildPblAestheticResources = (chapter: PblAestheticChapterSeed): SegmentResource[] => {
  const themeId = chapter.moduleId as PblAestheticThemeId;
  return chapter.resourceItems.map((item, index) => {
    const image = makeKnowledgeDiagramUrl(themeId, item.title, item.note);
    return {
      title: item.title,
      note: item.note,
      url: item.url || image,
      image,
    };
  });
};

const buildPblAestheticSegments = (
  chapter: PblAestheticChapterSeed,
  lessonOrder: number,
  extraResources: SegmentResource[],
): LessonSegmentTemplate[] => {
  const chapterResources = buildPblAestheticResources(chapter);
  const mergedResources = chapter.id === 'C8' && extraResources.length
    ? [...chapterResources, ...extraResources].slice(0, 6)
    : chapterResources;

  return [
    {
      id: `${chapter.id}-lesson-${lessonOrder}-intro`,
      title: '识图任务板',
      duration: '10-12min',
      description: '看图找线索，先完成一轮快速闯关。',
      knowledgeCard: {
        title: '识图知识卡',
        points: chapter.knowledgePoints,
        media: buildPblAestheticMedia(chapter),
      },
      practiceCard: {
        mode: 'game',
        title: '快速闯关',
        guide: '先答题再进入动手任务。',
        game: chapter.warmupGame,
      },
      checklist: {
        title: '起步动作',
        note: '先完成识图和分工，再进入创作。',
        items: chapter.starterTasks,
      },
    },
    {
      id: `${chapter.id}-lesson-${lessonOrder}-studio`,
      title: '动手工坊',
      duration: '20-25min',
      description: chapter.description,
      practiceCard: chapter.practiceCard,
      checklist: {
        title: '作品步骤',
        note: '完成任务后再提交成果。',
        items: chapter.studioTasks,
      },
    },
    {
      id: `${chapter.id}-lesson-${lessonOrder}-publish`,
      title: '成果上墙',
      duration: '8-10min',
      description: '上传证据并完成本课打卡。',
      submission: {
        label: `第${lessonOrder}课时学习打卡`,
        placeholder: chapter.submission,
      },
      resources: mergedResources,
    },
  ];
};

const buildPblAppliedAestheticsModules = (draft: CourseDraft): WaterfallModule[] => {
  const customResources = draft.resources.length ? pickResources(draft.resources) : [];

  const lessons = PBL_AESTHETIC_CHAPTERS.map((chapter, index) => ({
    id: `pbl-aesthetic-${chapter.id.toLowerCase()}`,
    order: index + 1,
    title: chapter.title,
    duration: chapter.duration,
    description: chapter.description,
    minimalTemplate: {
      objective: `完成${chapter.title}核心任务。`,
      activity: '识图任务板 → 动手工坊 → 成果上墙。',
      output: '提交可展示的图文证据与学习打卡。',
      assessment: '依据任务证据、协作表现、表达清晰度进行评价。',
    },
    segments: buildPblAestheticSegments(chapter, index + 1, customResources),
  }));

  return PBL_AESTHETIC_MODULE_DESCRIPTORS.map((descriptor) => ({
    ...descriptor,
    lessons: lessons.filter((lesson) => {
      const chapter = PBL_AESTHETIC_CHAPTERS.find((item) => `pbl-aesthetic-${item.id.toLowerCase()}` === lesson.id);
      return chapter?.moduleId === descriptor.id;
    }),
  })).filter((module) => module.lessons.length > 0);
};

const distributeLessonsByModule = (lessonCount: number, moduleCount: number) => {
  const base = Math.floor(lessonCount / moduleCount);
  const remainder = lessonCount % moduleCount;
  return Array.from({ length: moduleCount }, (_, index) => base + (index < remainder ? 1 : 0));
};

const buildPblModuleDescriptors = (profile: CourseContentProfile): Array<Omit<WaterfallModule, 'lessons'>> => {
  const library: Record<CourseArchetype, Array<Omit<WaterfallModule, 'lessons'>>> = {
    engineering: [
      { id: 'P1', phase: '第一阶段：任务拆解', title: '真实需求与任务定义', icon: 'travel_explore', tone: 'teal', duration: '1-2课时', image: buildModuleCardImage(profile, '真实需求与任务定义', '任务拆解'), tools: ['场景观察卡', '任务拆解表'], objectives: ['看懂真实需求', '明确约束条件'] },
      { id: 'P2', phase: '第二阶段：方案设计', title: '结构方案与工程验证', icon: 'architecture', tone: 'emerald', duration: '2课时', image: buildModuleCardImage(profile, '结构方案与工程验证', '方案设计'), tools: ['结构草图', '验证清单'], objectives: ['提出可行方案', '完成一次验证'] },
      { id: 'P3', phase: '第三阶段：原型迭代', title: '原型制作与数据优化', icon: 'build', tone: 'slate', duration: '2课时', image: buildModuleCardImage(profile, '原型制作与数据优化', '原型迭代'), tools: ['制作记录单', '测试数据表'], objectives: ['形成阶段原型', '根据证据优化'] },
      { id: 'P4', phase: '第四阶段：发布答辩', title: '成果发布与迁移应用', icon: 'rocket_launch', tone: 'amber', duration: '1课时', image: buildModuleCardImage(profile, '成果发布与迁移应用', '发布答辩'), tools: ['路演稿', '答辩板'], objectives: ['完成公开表达', '形成迁移建议'] },
    ],
    inquiry: [
      { id: 'P1', phase: '第一阶段：现象观察', title: '情境观察与问题提出', icon: 'visibility', tone: 'teal', duration: '1-2课时', image: buildModuleCardImage(profile, '情境观察与问题提出', '现象观察'), tools: ['观察记录单', '问题清单'], objectives: ['识别真实现象', '提出探究问题'] },
      { id: 'P2', phase: '第二阶段：证据采集', title: '实验探究与证据整理', icon: 'science', tone: 'emerald', duration: '2课时', image: buildModuleCardImage(profile, '实验探究与证据整理', '证据采集'), tools: ['实验流程卡', '数据记录表'], objectives: ['完成证据采集', '形成初步解释'] },
      { id: 'P3', phase: '第三阶段：方案形成', title: '结论表达与行动方案', icon: 'fact_check', tone: 'slate', duration: '1-2课时', image: buildModuleCardImage(profile, '结论表达与行动方案', '方案形成'), tools: ['证据图谱', '表达模板'], objectives: ['形成解释结论', '提出行动建议'] },
      { id: 'P4', phase: '第四阶段：展示迁移', title: '公开分享与迁移应用', icon: 'campaign', tone: 'amber', duration: '1课时', image: buildModuleCardImage(profile, '公开分享与迁移应用', '展示迁移'), tools: ['展示海报', '反思单'], objectives: ['完成公开分享', '形成迁移计划'] },
    ],
    design: [
      { id: 'P1', phase: '第一阶段：用户洞察', title: '场景观察与需求发现', icon: 'travel_explore', tone: 'teal', duration: '1-2课时', image: buildModuleCardImage(profile, '场景观察与需求发现', '用户洞察'), tools: ['用户访谈卡', '观察清单'], objectives: ['看懂对象与场景', '明确设计问题'] },
      { id: 'P2', phase: '第二阶段：概念生成', title: '创意构思与方案打样', icon: 'design_services', tone: 'emerald', duration: '2课时', image: buildModuleCardImage(profile, '创意构思与方案打样', '概念生成'), tools: ['概念板', '草图模板'], objectives: ['提出多版方案', '完成初轮打样'] },
      { id: 'P3', phase: '第三阶段：细节优化', title: '视觉完善与交互校准', icon: 'palette', tone: 'slate', duration: '1-2课时', image: buildModuleCardImage(profile, '视觉完善与交互校准', '细节优化'), tools: ['配色板', '互评表'], objectives: ['优化细节层级', '提升表达清晰度'] },
      { id: 'P4', phase: '第四阶段：展陈发布', title: '展示表达与答辩复盘', icon: 'slideshow', tone: 'amber', duration: '1课时', image: buildModuleCardImage(profile, '展示表达与答辩复盘', '展陈发布'), tools: ['展板模板', '答辩脚本'], objectives: ['完成展陈表达', '形成迭代复盘'] },
    ],
    analysis: [
      { id: 'P1', phase: '第一阶段：问题建模', title: '任务界定与变量识别', icon: 'rule', tone: 'teal', duration: '1-2课时', image: buildModuleCardImage(profile, '任务界定与变量识别', '问题建模'), tools: ['变量表', '任务说明卡'], objectives: ['明确关键变量', '形成判断标准'] },
      { id: 'P2', phase: '第二阶段：数据整理', title: '信息采集与模型搭建', icon: 'monitoring', tone: 'emerald', duration: '2课时', image: buildModuleCardImage(profile, '信息采集与模型搭建', '数据整理'), tools: ['数据表', '分析框架'], objectives: ['整理有效数据', '搭建分析模型'] },
      { id: 'P3', phase: '第三阶段：结果优化', title: '方案比选与结果优化', icon: 'tune', tone: 'slate', duration: '1-2课时', image: buildModuleCardImage(profile, '方案比选与结果优化', '结果优化'), tools: ['比选表', '优化记录'], objectives: ['比较方案优劣', '提出优化动作'] },
      { id: 'P4', phase: '第四阶段：成果沟通', title: '表达发布与迁移应用', icon: 'forum', tone: 'amber', duration: '1课时', image: buildModuleCardImage(profile, '表达发布与迁移应用', '成果沟通'), tools: ['汇报稿', '应用建议卡'], objectives: ['清晰表达结果', '迁移到新情境'] },
    ],
    expression: [
      { id: 'P1', phase: '第一阶段：素材收集', title: '主题理解与素材整理', icon: 'collections_bookmark', tone: 'teal', duration: '1-2课时', image: buildModuleCardImage(profile, '主题理解与素材整理', '素材收集'), tools: ['素材卡', '主题说明单'], objectives: ['明确表达主题', '完成素材整理'] },
      { id: 'P2', phase: '第二阶段：创意制作', title: '内容创作与作品成形', icon: 'brush', tone: 'emerald', duration: '2课时', image: buildModuleCardImage(profile, '内容创作与作品成形', '创意制作'), tools: ['创作板', '互评清单'], objectives: ['形成阶段作品', '完成一轮修订'] },
      { id: 'P3', phase: '第三阶段：发布反馈', title: '公开展示与反馈优化', icon: 'campaign', tone: 'amber', duration: '1-2课时', image: buildModuleCardImage(profile, '公开展示与反馈优化', '发布反馈'), tools: ['发布稿', '反馈记录'], objectives: ['完成公开表达', '根据反馈优化'] },
      { id: 'P4', phase: '第四阶段：成长复盘', title: '成果归档与迁移复盘', icon: 'history_edu', tone: 'slate', duration: '1课时', image: buildModuleCardImage(profile, '成果归档与迁移复盘', '成长复盘'), tools: ['作品档案', '成长记录单'], objectives: ['沉淀成长证据', '形成迁移建议'] },
    ],
    general: [
      { id: 'P1', phase: '第一阶段：问题定义', title: '真实情境与驱动问题', icon: 'lightbulb', tone: 'teal', duration: '1-2课时', image: buildModuleCardImage(profile, '真实情境与驱动问题', '问题定义'), tools: ['问题链', '分组协作'], objectives: ['明确驱动问题', '完成项目分工'] },
      { id: 'P2', phase: '第二阶段：方案实践', title: '方案设计与迭代验证', icon: 'build', tone: 'emerald', duration: '2-3课时', image: buildModuleCardImage(profile, '方案设计与迭代验证', '方案实践'), tools: ['任务单', '阶段复盘'], objectives: ['完成方案打样', '形成可改进证据'] },
      { id: 'P3', phase: '第三阶段：成果发布', title: '展示表达与反思迁移', icon: 'rocket_launch', tone: 'amber', duration: '1课时', image: buildModuleCardImage(profile, '展示表达与反思迁移', '成果发布'), tools: ['展示答辩', '同伴反馈'], objectives: ['完成成果发布', '形成迁移计划'] },
      { id: 'P4', phase: '第四阶段：延展深化', title: '应用拓展与持续改进', icon: 'update', tone: 'slate', duration: '1课时', image: buildModuleCardImage(profile, '应用拓展与持续改进', '延展深化'), tools: ['升级清单', '反思卡'], objectives: ['形成升级方向', '完成复盘闭环'] },
    ],
  };

  return library[profile.archetype];
};

const buildNonPblModuleDescriptors = (
  courseType: Exclude<CourseType, 'pbl'>,
  profile: CourseContentProfile,
): Array<Omit<WaterfallModule, 'lessons'>> => {
  if (courseType === 'activity') {
    return [
      { id: 'A1', phase: '第一阶段：情境导入', title: '热身体验与任务发布', icon: 'celebration', tone: 'amber', duration: '1-2课时', image: buildModuleCardImage(profile, '热身体验与任务发布', '情境导入'), tools: ['热身卡', '任务卡'], objectives: ['激活参与兴趣', '明确活动目标'] },
      { id: 'A2', phase: '第二阶段：实践挑战', title: '协作体验与过程记录', icon: 'groups', tone: 'teal', duration: '2课时', image: buildModuleCardImage(profile, '协作体验与过程记录', '实践挑战'), tools: ['协作脚手架', '记录单'], objectives: ['完成体验任务', '保留过程证据'] },
      { id: 'A3', phase: '第三阶段：成果发布', title: '分享表达与反思迁移', icon: 'forum', tone: 'slate', duration: '1课时', image: buildModuleCardImage(profile, '分享表达与反思迁移', '成果发布'), tools: ['展示模板', '反思清单'], objectives: ['完成公开展示', '形成迁移建议'] },
    ];
  }

  if (profile.subject === 'math' || profile.archetype === 'analysis') {
    return [
      { id: 'S1', phase: '第一阶段：概念建模', title: '概念理解与方法建构', icon: 'function', tone: 'slate', duration: '1-2课时', image: buildModuleCardImage(profile, '概念理解与方法建构', '概念建模'), tools: ['示例拆解', '建模框架'], objectives: ['建立核心概念', '形成解题方法'] },
      { id: 'S2', phase: '第二阶段：变式训练', title: '策略练习与即时反馈', icon: 'fact_check', tone: 'teal', duration: '2课时', image: buildModuleCardImage(profile, '策略练习与即时反馈', '变式训练'), tools: ['迁移任务', '反馈单'], objectives: ['完成变式训练', '修正关键误区'] },
      { id: 'S3', phase: '第三阶段：综合迁移', title: '综合应用与挑战提升', icon: 'auto_awesome', tone: 'emerald', duration: '1课时', image: buildModuleCardImage(profile, '综合应用与挑战提升', '综合迁移'), tools: ['挑战任务', '同伴讲解'], objectives: ['完成综合应用', '沉淀解题策略'] },
    ];
  }

  if (profile.subject === 'science' || profile.archetype === 'inquiry') {
    return [
      { id: 'S1', phase: '第一阶段：现象导入', title: '现象观察与问题聚焦', icon: 'visibility', tone: 'slate', duration: '1-2课时', image: buildModuleCardImage(profile, '现象观察与问题聚焦', '现象导入'), tools: ['观察单', '问题卡'], objectives: ['锁定关键现象', '提出探究问题'] },
      { id: 'S2', phase: '第二阶段：实验探究', title: '证据采集与结果解释', icon: 'science', tone: 'teal', duration: '2课时', image: buildModuleCardImage(profile, '证据采集与结果解释', '实验探究'), tools: ['实验步骤卡', '数据表'], objectives: ['完成实验探究', '形成证据解释'] },
      { id: 'S3', phase: '第三阶段：表达应用', title: '结论表达与迁移应用', icon: 'campaign', tone: 'emerald', duration: '1课时', image: buildModuleCardImage(profile, '结论表达与迁移应用', '表达应用'), tools: ['解释模板', '迁移任务'], objectives: ['完成结论表达', '链接真实应用'] },
    ];
  }

  if (profile.subject === 'art' || profile.archetype === 'design' || profile.archetype === 'expression') {
    return [
      { id: 'S1', phase: '第一阶段：审美观察', title: '素材理解与方向确定', icon: 'palette', tone: 'amber', duration: '1-2课时', image: buildModuleCardImage(profile, '素材理解与方向确定', '审美观察'), tools: ['素材板', '方向卡'], objectives: ['识别审美元素', '明确创作方向'] },
      { id: 'S2', phase: '第二阶段：创意制作', title: '方案打样与作品优化', icon: 'brush', tone: 'teal', duration: '2课时', image: buildModuleCardImage(profile, '方案打样与作品优化', '创意制作'), tools: ['草图板', '互评单'], objectives: ['完成作品打样', '优化表达层级'] },
      { id: 'S3', phase: '第三阶段：展示表达', title: '公开展示与反馈复盘', icon: 'slideshow', tone: 'slate', duration: '1课时', image: buildModuleCardImage(profile, '公开展示与反馈复盘', '展示表达'), tools: ['展示脚本', '反馈卡'], objectives: ['清晰表达作品', '完成复盘优化'] },
    ];
  }

  return [
    { id: 'S1', phase: '第一阶段：任务理解', title: '知识主线与任务入口', icon: 'menu_book', tone: 'slate', duration: '1-2课时', image: buildModuleCardImage(profile, '知识主线与任务入口', '任务理解'), tools: ['任务说明', '结构化板书'], objectives: ['明确学习主线', '理解任务要求'] },
    { id: 'S2', phase: '第二阶段：实践推进', title: '任务练习与过程反馈', icon: 'fact_check', tone: 'teal', duration: '2课时', image: buildModuleCardImage(profile, '任务练习与过程反馈', '实践推进'), tools: ['练习单', '反馈单'], objectives: ['完成课堂任务', '修正关键问题'] },
    { id: 'S3', phase: '第三阶段：结果沉淀', title: '表达整理与迁移应用', icon: 'auto_awesome', tone: 'emerald', duration: '1课时', image: buildModuleCardImage(profile, '表达整理与迁移应用', '结果沉淀'), tools: ['总结单', '迁移任务'], objectives: ['沉淀学习结果', '形成迁移建议'] },
  ];
};

const buildPblModules = (
  draft: CourseDraft,
  profile: CourseContentProfile,
  enhancement?: TemplateGenerationEnhancement,
): WaterfallModule[] => {
  const defaults = getArchetypeLessonFallbacks('pbl', profile);
  const milestones = splitText(draft.coreDesign.milestones).map(normalizeLessonTitle);
  const lessonCount = getLessonCount(draft);
  const lessonTitles = [...milestones, ...defaults].slice(0, lessonCount);

  const lessonSeeds = lessonTitles.map((title, index) => ({
    id: `pbl-lesson-${index + 1}`,
    order: index + 1,
    title: title || `第${index + 1}课时`,
    duration: '45min',
    description: `围绕“${title || `第${index + 1}课时`}”推进项目任务。`,
    image: buildLessonCardImage(profile, title || `第${index + 1}课时`, '45min'),
    minimalTemplate: buildMinimalTemplate(draft, title || `第${index + 1}课时`, 'pbl'),
    segments: buildSegments(draft, profile, 'pbl', title || `第${index + 1}课时`, index + 1, enhancement),
  }));

  const descriptors = buildPblModuleDescriptors(profile);
  const counts = distributeLessonsByModule(lessonSeeds.length, descriptors.length).filter((count) => count > 0);

  let cursor = 0;
  return descriptors
    .slice(0, counts.length)
    .map((descriptor, index) => {
      const nextCursor = cursor + counts[index];
      const lessons = lessonSeeds.slice(cursor, nextCursor);
      cursor = nextCursor;
      return {
        ...descriptor,
        lessons,
      };
    })
    .filter((module) => module.lessons.length > 0);
};

const NON_PBL_BLUEPRINT: Record<Exclude<CourseType, 'pbl'>, {
  moduleDescriptors: Array<Omit<WaterfallModule, 'lessons'>>;
  lessonFallbacks: string[];
}> = {
  standard: {
    moduleDescriptors: [
      {
        id: 'S1',
        phase: '第一阶段：知识建构',
        title: '核心概念建立',
        icon: 'menu_book',
        tone: 'slate',
        duration: '2 课时',
        tools: ['示例讲解', '结构化板书'],
        objectives: ['建立概念网络', '明确易错点'],
      },
      {
        id: 'S2',
        phase: '第二阶段：迁移应用',
        title: '任务练习与反馈',
        icon: 'fact_check',
        tone: 'teal',
        duration: '2 课时',
        tools: ['迁移任务', '即时反馈'],
        objectives: ['完成迁移练习', '修正关键误区'],
      },
      {
        id: 'S3',
        phase: '第三阶段：提升拓展',
        title: '综合应用与挑战',
        icon: 'auto_awesome',
        tone: 'emerald',
        duration: '1-2 课时',
        tools: ['挑战任务', '同伴讲解'],
        objectives: ['提升综合能力', '沉淀学习方法'],
      },
    ],
    lessonFallbacks: ['概念导入', '示例拆解', '迁移练习', '当堂反馈', '综合应用', '拓展挑战'],
  },
  activity: {
    moduleDescriptors: [
      {
        id: 'A1',
        phase: '第一阶段：体验导入',
        title: '情境热身与任务发布',
        icon: 'celebration',
        tone: 'amber',
        duration: '1-2 课时',
        tools: ['情境卡', '分组任务'],
        objectives: ['激发参与动机', '明确活动目标'],
      },
      {
        id: 'A2',
        phase: '第二阶段：实践挑战',
        title: '协作体验与创作',
        icon: 'groups',
        tone: 'teal',
        duration: '2 课时',
        tools: ['协作脚手架', '过程记录'],
        objectives: ['完成体验任务', '形成可展示证据'],
      },
      {
        id: 'A3',
        phase: '第三阶段：展示复盘',
        title: '分享表达与反思迁移',
        icon: 'forum',
        tone: 'slate',
        duration: '1-2 课时',
        tools: ['展示模板', '反思清单'],
        objectives: ['完成公开展示', '形成迁移建议'],
      },
    ],
    lessonFallbacks: ['热身活动', '任务说明', '分组实践', '成果整理', '公开展示', '复盘迁移'],
  },
  club: {
    moduleDescriptors: [
      {
        id: 'C1',
        phase: '第一阶段：兴趣启动',
        title: '社团主题与角色分工',
        icon: 'interests',
        tone: 'emerald',
        duration: '1-2 课时',
        tools: ['主题清单', '角色卡'],
        objectives: ['确定创作主题', '完成角色分工'],
      },
      {
        id: 'C2',
        phase: '第二阶段：作品创作',
        title: '实操制作与迭代',
        icon: 'construction',
        tone: 'teal',
        duration: '2 课时',
        tools: ['原型制作', '互评迭代'],
        objectives: ['完成阶段作品', '落实改进动作'],
      },
      {
        id: 'C3',
        phase: '第三阶段：社团发布',
        title: '路演展示与社群传播',
        icon: 'campaign',
        tone: 'amber',
        duration: '1-2 课时',
        tools: ['路演稿', '作品看板'],
        objectives: ['完成公开展示', '形成社团持续计划'],
      },
    ],
    lessonFallbacks: ['主题确定', '工具熟悉', '原型制作', '作品打磨', '社团展示', '改进计划'],
  },
};

const buildNonPblModules = (
  draft: CourseDraft,
  profile: CourseContentProfile,
  enhancement?: TemplateGenerationEnhancement,
): WaterfallModule[] => {
  if (draft.courseType === 'activity' && profile.domain === 'ecology') {
    return buildActivityStudentModules(draft);
  }

  const lessonCount = getLessonCount(draft);
  const seed = buildNonPblSeed(draft);
  const flowTitles = splitText(seed.lessonFlowSeed).map(normalizeLessonTitle);
  const fallbackTitles = getArchetypeLessonFallbacks(draft.courseType, profile);
  const lessonTitles = [...flowTitles, ...fallbackTitles].slice(0, lessonCount);
  const descriptors = buildNonPblModuleDescriptors(draft.courseType as Exclude<CourseType, 'pbl'>, profile);
  const activeModules = draft.preferences.entryDifficulty === 'advanced'
    ? descriptors
    : descriptors.slice(0, 2);

  let cursor = 0;
  const lessonsPerModule = Math.ceil(lessonCount / activeModules.length);

  return activeModules.map((descriptor) => {
    const lessonTitlesInModule = lessonTitles.slice(cursor, cursor + lessonsPerModule);
    cursor += lessonsPerModule;
    const lessons = lessonTitlesInModule.map((title, index) => {
      const order = cursor - lessonsPerModule + index + 1;
      return {
        id: `${descriptor.id}-lesson-${index + 1}`,
        order,
        title: title || `第${order}课时`,
        duration: '40-45min',
        description: `围绕“${title || `第${order}课时`}”推进课堂任务。`,
        image: buildLessonCardImage(profile, title || `第${order}课时`, '40-45min'),
        minimalTemplate: buildMinimalTemplate(draft, title || `第${order}课时`, draft.courseType),
        segments: buildSegments(draft, profile, draft.courseType, title || `第${order}课时`, order, enhancement),
      };
    });

    return {
      ...descriptor,
      lessons,
    };
  }).filter((module) => module.lessons.length > 0);
};

const hasDraftContent = (draft: CourseDraft) => {
  const hasText = (value: string) => value.trim().length > 0;

  const basicInfoFilled = [
    draft.basicInfo.title,
    draft.basicInfo.subject,
    draft.basicInfo.grade,
    draft.basicInfo.classHours,
    draft.basicInfo.summary,
    draft.basicInfo.objectives,
  ].some(hasText);

  const coreDesignFilled = [
    draft.coreDesign.drivingQuestion,
    draft.coreDesign.scenario,
    draft.coreDesign.milestones,
  ].some(hasText);

  const quickDesignFilled = [
    draft.quickDesign.coreTask,
    draft.quickDesign.expectedOutcome,
    draft.quickDesign.activityFlow,
    draft.quickDesign.assessment,
    draft.quickDesign.supportPlan,
    draft.quickDesign.extension,
  ].some(hasText);

  const typedQuickDesignFilled = [
    draft.typedQuickDesign.standard.unitTopic,
    draft.typedQuickDesign.standard.keyKnowledge,
    draft.typedQuickDesign.standard.misconceptions,
    draft.typedQuickDesign.standard.practiceArrangement,
    draft.typedQuickDesign.standard.homeworkBridge,
    draft.typedQuickDesign.activity.experienceTheme,
    draft.typedQuickDesign.activity.warmup,
    draft.typedQuickDesign.activity.challengeTask,
    draft.typedQuickDesign.activity.safetyNotice,
    draft.typedQuickDesign.activity.reflectionPrompt,
    draft.typedQuickDesign.club.clubTopic,
    draft.typedQuickDesign.club.toolList,
    draft.typedQuickDesign.club.creationSprint,
    draft.typedQuickDesign.club.showcasePlan,
    draft.typedQuickDesign.club.operationPlan,
  ].some(hasText);

  const resourcesFilled = draft.resources.some((resource) =>
    [resource.name, resource.url, resource.notes].some((value) => hasText(value || '')),
  );

  return basicInfoFilled || coreDesignFilled || quickDesignFilled || typedQuickDesignFilled || resourcesFilled;
};

const buildBlankModules = (courseType: CourseType): WaterfallModule[] => {
  const descriptorByType: Record<CourseType, Pick<WaterfallModule, 'id' | 'title' | 'icon' | 'tone'>> = {
    pbl: { id: 'BLANK-PBL', title: 'PBL空白模板', icon: 'lightbulb', tone: 'teal' },
    standard: { id: 'BLANK-STD', title: '学科课程空白模板', icon: 'menu_book', tone: 'slate' },
    activity: { id: 'BLANK-ACT', title: '活动课程空白模板', icon: 'celebration', tone: 'amber' },
    club: { id: 'BLANK-CLUB', title: '社团课程空白模板', icon: 'interests', tone: 'emerald' },
  };
  const descriptor = descriptorByType[courseType];

  return [{
    id: descriptor.id,
    phase: '空白模板',
    title: descriptor.title,
    icon: descriptor.icon,
    tone: descriptor.tone,
    duration: '待填写',
    tools: ['待填写工具'],
    objectives: ['待填写课程目标'],
    lessons: [{
      id: `${descriptor.id}-lesson-1`,
      order: 1,
      title: '第1课时（待填写）',
      duration: '待填写',
      description: '这是空白模板。请先录入课程信息，再自动生成完整的学习瀑布流。',
      minimalTemplate: {
        objective: '待填写课程目标',
        activity: '待填写活动流程',
        output: '待填写成果产出',
        assessment: '待填写评价方式',
      },
      segments: [{
        id: `${descriptor.id}-segment-1`,
        title: '空白占位段',
        duration: '待填写',
        description: '完成基础信息、核心设计或快速录入后，这里会自动替换为真实学习任务。',
      }],
    }],
  }];
};

const buildBlankCourseTemplate = (draft: CourseDraft, enhancement?: TemplateGenerationEnhancement): CourseWaterfallTemplate => {
  const title = draft.basicInfo.title.trim() || '空白课程模板';
  const grade = draft.basicInfo.grade.trim() || '待填写学段';
  const subject = draft.basicInfo.subject.trim() || '待填写学科';
  const profile = analyzeCourseProfile(draft);

  return {
    title,
    subtitle: `${grade} · ${subject} · ${typeLabels[draft.courseType]}`,
    summary: enhancement?.summary || '当前为新建课题的空白模板，请先填写课程内容，再生成完整学习页面。',
    heroImage: buildCourseHeroImage(profile, draft),
    courseTypeLabel: typeLabels[draft.courseType],
    difficultyLabel: modeLabels[draft.preferences.entryDifficulty],
    standards: [],
    modules: withLessonIndex(buildBlankModules(draft.courseType)),
  };
};

const buildStandards = (
  draft: CourseDraft,
  profile: CourseContentProfile,
  enhancement?: TemplateGenerationEnhancement,
): StandardReference[] => {
  const base = buildProfileStandards(draft, profile);
  const merged = [...base, ...(enhancement?.standards ?? [])];
  return merged
    .filter((item, index, list) => list.findIndex((candidate) => candidate.title === item.title) === index)
    .map((item) => ({
      ...item,
      image: item.image || makeKnowledgeDiagramUrl(profile.visualThemeId, item.title, item.keyPoint),
    }))
    .slice(0, 6);
};

const applyOverrides = (
  template: CourseWaterfallTemplate,
  overrides?: TemplateOverrides,
): CourseWaterfallTemplate => {
  if (!overrides) return template;

  return {
    ...template,
    modules: template.modules.map((module, moduleIndex) => ({
      ...module,
      title: overrides.moduleTitles[moduleIndex + 1] || module.title,
      lessons: module.lessons.map((lesson) => ({
        ...lesson,
        title: overrides.lessonTitles[lesson.order] || lesson.title,
        minimalTemplate: {
          ...lesson.minimalTemplate,
          objective: overrides.lessonObjectives[lesson.order] || lesson.minimalTemplate.objective,
        },
      })),
    })),
  };
};

export const createEmptyTemplateOverrides = (): TemplateOverrides => ({
  moduleTitles: {},
  lessonTitles: {},
  lessonObjectives: {},
});

export const mergeTemplateOverrides = (
  base: TemplateOverrides,
  patch?: TemplateOverridePatch,
): TemplateOverrides => {
  if (!patch) return base;
  return {
    moduleTitles: { ...base.moduleTitles, ...(patch.moduleTitles ?? {}) },
    lessonTitles: { ...base.lessonTitles, ...(patch.lessonTitles ?? {}) },
    lessonObjectives: { ...base.lessonObjectives, ...(patch.lessonObjectives ?? {}) },
  };
};

export function buildCourseWaterfallTemplate(
  draft: CourseDraft,
  overrides?: TemplateOverrides,
  enhancement?: TemplateGenerationEnhancement,
): CourseWaterfallTemplate {
  if (!hasDraftContent(draft)) {
    return applyOverrides(buildBlankCourseTemplate(draft, enhancement), overrides);
  }

  const title = draft.basicInfo.title || '未命名课程';
  const grade = draft.basicInfo.grade || '待补充学段';
  const subject = draft.basicInfo.subject || '综合实践';
  const profile = analyzeCourseProfile(draft);

  const modules = draft.courseType === 'pbl'
    ? buildPblModules(draft, profile, enhancement)
    : buildNonPblModules(draft, profile, enhancement);

  const template: CourseWaterfallTemplate = {
    title,
    subtitle: `${grade} · ${subject} · ${typeLabels[draft.courseType]}`,
    summary: enhancement?.summary || draft.basicInfo.summary || `围绕“${title}”生成的互动式课程瀑布流，支持课堂实施与过程证据沉淀。`,
    heroImage: buildCourseHeroImage(profile, draft),
    courseTypeLabel: typeLabels[draft.courseType],
    difficultyLabel: modeLabels[draft.preferences.entryDifficulty],
    standards: buildStandards(draft, profile, enhancement),
    modules: withLessonIndex(modules),
  };

  return applyOverrides(template, overrides);
}
