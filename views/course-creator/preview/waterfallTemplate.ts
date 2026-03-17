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
}

export interface SegmentResource {
  title: string;
  url: string;
  note?: string;
  image?: string;
}

export interface SegmentPracticeCard {
  mode: 'worksheet' | 'game' | 'homework' | 'annotate';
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
  tools: string[];
  objectives: string[];
  lessons: WaterfallLesson[];
}

export interface CourseWaterfallTemplate {
  title: string;
  subtitle: string;
  summary: string;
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

const pickResources = (resources: ResourceItem[]): SegmentResource[] => {
  if (!resources.length) {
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

  return resources.slice(0, 4).map((item) => ({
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
    phase: '主题一：水陆生态科考队',
    moduleTitle: '张家浜“双长”宏观巡检',
    lessonTitle: '水陆生态科考队：张家浜“双长”宏观巡检',
    icon: 'travel_explore',
    tone: 'amber',
    duration: '90min',
    objectives: [
      '学会在真实水岸场景中做分组巡检',
      '完成AI树木识别与水质数据记录',
      '理解“河长+林长”长期治理逻辑',
    ],
    tools: ['巡检地图', '双筒望远镜', '水质快检'],
    lessonDescription: '通过户外科考，完成从“看到现象”到“记录数据”的学生生态调查闭环。',
    slots: [
      {
        title: '00-15min 破冰与出征',
        duration: '15min',
        description: '完成安全口令与分工，明确“河长+林长”巡检任务。',
        knowledgePoints: [
          '上海位于东亚-澳大利西亚候鸟迁飞通道，崇明东滩、九段沙、南汇东滩、崇明北湖是关键停歇地',
          '“河长+林长”是水岸与绿地协同治理机制',
          '户外巡检需遵守“远观不下水、不离队、不追逐”',
          '望远镜观察先稳视角再记录',
        ],
        tasks: ['完成安全口令接龙', '在地图上标记巡检路线', '确定组长/记录员/拍摄员'],
      },
      {
        title: '15-25min 物种寻踪',
        duration: '10min',
        description: '沿河寻找夜鹭等线索，建立“位置-行为-环境”记录。',
        knowledgePoints: [
          '崇明东滩记录有黑脸琵鹭、小天鹅、黑嘴鸥等候鸟',
          '2023年长三角同步调查中，上海记录到65种、106508只水鸟',
          '水鸟出现位置能反映栖息地质量',
          '观察记录至少包含时间、位置、行为',
        ],
        tasks: ['远距观察并记录1种目标生物', '拍摄环境全景图1张', '标注目标出现点位'],
      },
      {
        title: '25-40min AI树木看诊',
        duration: '15min',
        description: '对疑似病害植物拍照识图，形成初步护绿建议。',
        knowledgePoints: [
          '叶片枯黄、斑点、卷曲是常见健康信号',
          'AI诊断是线索，需结合现场再次判断',
        ],
        tasks: ['上传1张叶片特写图', '记录AI给出的诊断关键词', '提出1条可执行护绿建议'],
      },
      {
        title: '40-50min 水质快检：pH',
        duration: '10min',
        description: '规范采样并完成pH值检测。',
        knowledgePoints: [
          'pH反映水体酸碱性，接近中性更利于多数生物生存',
          '采样与检测顺序会影响结果可靠性',
        ],
        tasks: ['完成采样贴签', '读取并记录pH结果', '与相邻小组互核一次数据'],
      },
      {
        title: '50-65min 水质快检：溶解氧',
        duration: '15min',
        description: '测定溶解氧并解释差异原因。',
        knowledgePoints: [
          '上海自2004年起已开展36次长江口珍稀水生生物增殖放流，累计放流超过100万尾',
          '放流对象包含中华鲟、松江鲈鱼、胭脂鱼等，反映长江口湿地的修复价值',
          '溶解氧与水生动物生存质量高度相关',
          '水流速度、温度、植物覆盖会影响溶解氧',
        ],
        tasks: ['完成溶氧检测', '小组内解释1个差异原因', '补充到学习单证据栏'],
      },
      {
        title: '65-75min 历史数据对比',
        duration: '10min',
        description: '对照去年同点位数据，判断趋势并给出依据。',
        knowledgePoints: [
          '生态治理效果应通过年度数据连续观察',
          '“变好/变差”判断必须有数据证据支撑',
        ],
        tasks: ['查找去年同点位数据', '完成趋势判断', '写下支持结论的关键证据'],
      },
      {
        title: '75-90min 成果发布与勋章',
        duration: '15min',
        description: '完成快闪汇报、同伴反馈和主题打卡。',
        knowledgePoints: [
          '科学表达建议采用“发现-证据-建议”三段式',
          '同伴反馈要具体、可改进、可执行',
        ],
        tasks: ['60秒汇报本组最重要发现', '记录1条同伴反馈', '完成主题勋章打卡'],
        submission: '用三句话写下：本组最重要发现、最有依据的数据、下一步想追踪的问题。',
      },
    ],
    resources: [
      {
        title: '张家浜生态寻踪图鉴',
        url: '/activity-assets/zhangjiabang-river.jpg',
        note: '识别夜鹭、白鹭与常见护岸植物',
        image: '/activity-assets/zhangjiabang-river.jpg',
      },
      {
        title: '水质快检记录表',
        url: '/activity-assets/water-quality-test.jpg',
        note: 'pH与溶解氧结果填写模板',
        image: '/activity-assets/water-quality-test.jpg',
      },
      {
        title: '历史水质对比卡',
        url: '/activity-assets/zhangjiabang-river-map.png',
        note: '用于年度趋势比较',
        image: '/activity-assets/zhangjiabang-river-map.png',
      },
    ],
  },
  {
    id: 'A2',
    phase: '主题二：微观水林幻境',
    moduleTitle: '生态采集与显微科学实验',
    lessonTitle: '微观水林幻境：生态采集与显微科学实验',
    icon: 'biotech',
    tone: 'teal',
    duration: '90min',
    objectives: [
      '完成生态样本规范采集',
      '会用电子显微镜进行微观观察',
      '形成“水林生态链”探究报告',
    ],
    tools: ['采样套装', '电子显微镜', '平板记录'],
    lessonDescription: '从户外采样到室内显微实验，建立“宏观观察-微观证据”的科学探究链。',
    slots: [
      {
        title: '00-15min 采样任务发布',
        duration: '15min',
        description: '明确目标样本与采集边界，准备户外行动。',
        knowledgePoints: [
          '海三棱藨草是长江口滩涂关键植物，具有消浪促淤、保滩护岸功能',
          '本次必采三样：落叶/羽毛(或替代样本)/原水',
          '采样不破坏环境，遵循“少量、标记、封存”',
        ],
        tasks: ['领取采样套装', '核对三样样本清单', '确认户外安全边界'],
      },
      {
        title: '15-25min 目标采集冲刺',
        duration: '10min',
        description: '分组完成目标样本采集与原位拍照。',
        knowledgePoints: [
          '原位照片可帮助后续解释样本来源',
          '样本标签至少含“组号+地点+时间”',
        ],
        tasks: ['完成2类陆地样本采集', '采集并封存原水1瓶', '拍摄样本原位图至少1张'],
      },
      {
        title: '25-40min 返场缓冲与编号',
        duration: '15min',
        description: '完成返场清洁、样本编号和实验席位布置。',
        knowledgePoints: [
          '防污染操作可提升显微结果可信度',
          '统一编号方便组间对照与共享',
        ],
        tasks: ['完成洗手与器材消毒', '按组完成样本编号', '将样本摆放到实验区'],
      },
      {
        title: '40-50min 显微镜训练',
        duration: '10min',
        description: '掌握连平板、调焦与截图流程。',
        knowledgePoints: [
          '显微观察先低倍定位，再高倍细看',
          '对焦失败常见原因是样本厚度和光线不足',
        ],
        tasks: ['连接显微镜与平板', '完成1张清晰显微图', '记录放大倍数'],
      },
      {
        title: '50-65min 双探究：羽毛+气孔',
        duration: '15min',
        description: '观察羽毛微结构与叶片气孔，形成双证据对照。',
        knowledgePoints: [
          '羽毛微观钩羽结构可解释“入水不湿”',
          '羽绒多生长在腹部和翅窝，通常只占全身羽毛总量约8%~12%',
          '羽绒为球状纤维体，细小气孔结构有助于锁住空气并维持保暖',
          '叶片气孔与植物呼吸、蒸腾密切相关',
        ],
        tasks: ['标注羽毛关键结构', '截图1处气孔区域', '写下两项观察的生态意义'],
      },
      {
        title: '65-75min 一滴河水的世界',
        duration: '10min',
        description: '对原水样本做滴片观察并识别微小目标。',
        knowledgePoints: [
          '可结合中华鲟、松江鲈鱼等鱼类需求，推断水体环境质量线索',
          '浮游生物和微粒多样性能反映水体状态',
          '显微结果需要与宏观水质数据联读',
        ],
        tasks: ['完成滴片并观察', '记录至少1种微观目标', '关联上一主题的水质数据'],
      },
      {
        title: '75-90min 探究报告发布',
        duration: '15min',
        description: '整理微观证据并完成“水林生态链”报告发布。',
        knowledgePoints: [
          '结论应对应证据，避免“只有观点没有图证”',
          '建议采用“现象-解释-倡议”结构进行表达',
        ],
        tasks: ['整理3张关键显微图', '完成结论-证据对应', '展示1条保护建议'],
        submission: '写下：最震撼的微观发现、它说明了什么、你想提醒同伴保护什么。',
      },
    ],
    resources: [
      {
        title: '拓展知识：认识羽绒',
        url: 'https://www.pacificfeather.com.tw/zh-Hans/downs_feathers',
        note: '了解羽绒与羽毛结构、保暖机理及常见名词。',
        image: '/activity-assets/feather-closeup.jpg',
      },
      {
        title: '样本采集规范卡',
        url: '/activity-assets/water-sampling.jpg',
        note: '采样、编号、返场流程',
        image: '/activity-assets/water-sampling.jpg',
      },
      {
        title: '显微观察记录模板',
        url: '/activity-assets/tangqiao-water-area.jpg',
        note: '图像+结论+证据对应表',
        image: '/activity-assets/tangqiao-water-area.jpg',
      },
      {
        title: '水林生态链报告模板',
        url: '/activity-assets/tangqiao-park.jpg',
        note: '可直接用于成果展示',
        image: '/activity-assets/tangqiao-park.jpg',
      },
    ],
  },
  {
    id: 'A3',
    phase: '主题三：AI创想水岸',
    moduleTitle: '仿生飞行与未来动画海报',
    lessonTitle: 'AI创想水岸：仿生飞行与未来动画海报',
    icon: 'animation',
    tone: 'slate',
    duration: '90min',
    objectives: [
      '理解仿生启发与科技创作关系',
      '会使用AI生成未来生态场景',
      '完成情景化动画海报并展播',
    ],
    tools: ['仿生蝴蝶套件', 'AI工具', '剪映'],
    lessonDescription: '把前两次探究证据转化为数字创作成果，让学生完成“生态倡议的可视化表达”。',
    slots: [
      {
        title: '00-10min 仿生启示观察',
        duration: '10min',
        description: '观察仿生扑翼演示，提取自然到工程的迁移线索。',
        knowledgePoints: [
          '仿生技术是“先观察自然，再转化为工程方案”',
          '扑翼运动中的频率与角度影响飞行稳定性',
        ],
        tasks: ['记录1条仿生启发', '画出1个扑翼动作草图', '组内讨论可借鉴点'],
      },
      {
        title: '10-20min 证据回看',
        duration: '10min',
        description: '提取前两主题数据与图像，确定创作主线。',
        knowledgePoints: [
          '好作品要有“数据证据+微观证据”双支撑',
          '主线应回答“我们想改变什么”',
        ],
        tasks: ['选1条巡检数据', '选1张显微图', '确定海报主线句'],
      },
      {
        title: '20-35min AI提示词构建',
        duration: '15min',
        description: '组装包含本土元素与未来愿景的提示词。',
        knowledgePoints: [
          '提示词公式：本土元素+未来时间+视觉风格+倡议目标',
          '提示词越具体，生成结果越可控',
        ],
        tasks: ['加入夜鹭/落羽杉等本土元素', '加入“10年后水岸愿景”', '完成首版提示词'],
      },
      {
        title: '35-45min 未来水岸筛选',
        duration: '10min',
        description: '生成候选图并筛选最能表达主题的版本。',
        knowledgePoints: [
          '筛选标准：主题清晰、元素完整、视觉层次明确',
          '保留失败样本有助于后续迭代',
        ],
        tasks: ['生成至少2版图像', '按标准打分对比', '确定主视觉版本'],
      },
      {
        title: '45-60min 动画海报合成 I',
        duration: '15min',
        description: '在剪映搭建5秒海报分镜与节奏。',
        knowledgePoints: [
          '5秒动画建议采用“开场-强调-收束”节奏',
          '文字出现时机要与视觉焦点错开',
        ],
        tasks: ['导入主视觉', '完成片头片尾文案', '设置关键帧节奏'],
      },
      {
        title: '60-75min 动画海报合成 II',
        duration: '15min',
        description: '添加动效与倡议标语并导出成片。',
        knowledgePoints: [
          '动效服务叙事，避免过多特效分散注意',
          '倡议标语应短、准、可行动',
        ],
        tasks: ['添加至少2种动态特效', '加入生态倡议标语', '导出5秒成片'],
      },
      {
        title: '75-90min 首映礼与认证',
        duration: '15min',
        description: '现场展播、互评问答并完成“数字双长”认证。',
        knowledgePoints: [
          '成果发布应说明“证据来源-创意表达-行动倡议”',
          '同伴提问能帮助作品再次迭代',
        ],
        tasks: ['完成现场展播', '回答1个同伴提问', '领取数字双长聘书'],
        submission: '写下：你们的海报最想影响谁？想让TA做出哪一个具体环保行动？',
      },
    ],
    resources: [
      {
        title: 'AI提示词拼装卡',
        url: '/activity-assets/tangqiao-aerial.jpg',
        note: '本土生态元素+愿景+倡议句式',
        image: '/activity-assets/tangqiao-aerial.jpg',
      },
      {
        title: '动画海报制作模板',
        url: '/activity-assets/zhangjiabang-river-1.png',
        note: '5秒分镜建议与转场参数',
        image: '/activity-assets/zhangjiabang-river-1.png',
      },
      {
        title: '首映讲解词模板',
        url: '/activity-assets/tangqiao-park.jpg',
        note: '30秒成果发布结构',
        image: '/activity-assets/tangqiao-park.jpg',
      },
    ],
  },
];

const makeBilibiliVideoUrl = (bvid: string) => `https://www.bilibili.com/video/${bvid}`;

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

const makeKnowledgeDiagramUrl = (themeId: string, title: string, subtitle?: string) => {
  const palette = MEDIA_THEME_PALETTE[themeId] || MEDIA_THEME_PALETTE.A1;
  const safeTitle = escapeSvgText(title).slice(0, 32);
  const safeSubtitle = escapeSvgText(subtitle || '点击查看知识示意图').slice(0, 40);
  const svg = `
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 420'>
  <defs>
    <linearGradient id='bg' x1='0' x2='1' y1='0' y2='1'>
      <stop offset='0%' stop-color='${palette.start}' />
      <stop offset='100%' stop-color='${palette.end}' />
    </linearGradient>
  </defs>
  <rect width='720' height='420' fill='url(#bg)' />
  <circle cx='640' cy='72' r='96' fill='${palette.accent}' fill-opacity='0.16' />
  <circle cx='88' cy='352' r='120' fill='${palette.accent}' fill-opacity='0.12' />
  <rect x='52' y='120' width='616' height='186' rx='22' fill='rgba(255,255,255,0.10)' stroke='rgba(255,255,255,0.35)' />
  <text x='76' y='186' fill='white' font-size='34' font-family='PingFang SC, Noto Sans SC, sans-serif' font-weight='700'>${safeTitle}</text>
  <text x='76' y='232' fill='rgba(255,255,255,0.9)' font-size='22' font-family='PingFang SC, Noto Sans SC, sans-serif'>${safeSubtitle}</text>
  <text x='76' y='278' fill='${palette.accent}' font-size='18' font-family='PingFang SC, Noto Sans SC, sans-serif'>上海湿地学习卡 · FutureIDE</text>
</svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const ACTIVITY_MEDIA_TOPICS: Record<string, Array<{ visual: string; videoTitle: string; bvid: string }>> = {
  A1: [
    { visual: '河长制与林长制协同治理示意图', videoTitle: '通州湾观鸟——水鸟篇（3）', bvid: 'BV1bN4y1y7KX' },
    { visual: '湿地水鸟观测记录图', videoTitle: '教你辨别最常见的四种白鹭（上）', bvid: 'BV1xT4y137P4' },
    { visual: '树木病害识别图谱', videoTitle: '教你给花看病：叶片病害表现', bvid: 'BV16h4y1p7Kr' },
    { visual: 'pH试纸判读示意图', videoTitle: 'AZ酸度pH笔开箱与测量演示', bvid: 'BV1ug411C72N' },
    { visual: '溶解氧检测流程图', videoTitle: '多参数水质分析仪操作视频', bvid: 'BV1gWZEYpE1J' },
    { visual: '历年水质趋势对比图', videoTitle: '水位水质实时采集与监控演示', bvid: 'BV1JLetz1E4L' },
    { visual: '发现-证据-建议表达模板', videoTitle: '观鸟记录与分享案例', bvid: 'BV11r421W7nU' },
  ],
  A2: [
    { visual: '生态样本采集规范卡', videoTitle: '显微镜下美妙的植物细胞', bvid: 'BV1n7411a7GR' },
    { visual: '样本编号与记录流程图', videoTitle: '显微镜下美妙的植物细胞', bvid: 'BV1n7411a7GR' },
    { visual: '实验室返场与防污染流程', videoTitle: '电子显微镜基础操作示例', bvid: 'BV18A411u74P' },
    { visual: '显微镜调焦分步图', videoTitle: '电子显微镜基础操作示例', bvid: 'BV18A411u74P' },
    { visual: '羽毛结构与叶片气孔示意图', videoTitle: '羽毛“耐撕不坏”结构奥秘', bvid: 'BV1oH8Uz4ESY' },
    { visual: '一滴水微观观察图谱', videoTitle: '污水实验：水微生物镜检合集', bvid: 'BV18Z4y1q766' },
    { visual: '水林生态链报告模板图', videoTitle: '显微观察与结论表达示例', bvid: 'BV1n7411a7GR' },
  ],
  A3: [
    { visual: '仿生扑翼运动结构图', videoTitle: 'Festo 仿生蝴蝶', bvid: 'BV1qW41157ah' },
    { visual: '证据驱动创意模型图', videoTitle: 'Festo eMotionButterflies 英文演示', bvid: 'BV1Mg4y1D7C9' },
    { visual: 'AI提示词拼装公式卡', videoTitle: 'AI大模型 Prompt 提示词工程教程', bvid: 'BV1StLJzfEJD' },
    { visual: '图像筛选评分表', videoTitle: '15分钟提示词写作入门', bvid: 'BV1ww4m1y7sV' },
    { visual: '5秒动画分镜图', videoTitle: '剪映关键帧卡点教程', bvid: 'BV1faG1z3Evs' },
    { visual: '动效与标语排布示意图', videoTitle: '剪映关键帧推拉镜头教程', bvid: 'BV1rR4y1X7fQ' },
    { visual: '发布路演表达流程图', videoTitle: '剪映关键帧转场教程', bvid: 'BV13MG1zfEiF' },
  ],
};

const ACTIVITY_PRACTICE_LIBRARY: Record<string, SegmentPracticeCard[]> = {
  A1: [
    {
      mode: 'worksheet',
      title: '学习单：出征任务单',
      guide: '填写出征学习单，确保小组目标与安全规则一致。',
      worksheetPrompts: [
        '采集表单：本组巡检路线、观察点位与潮沟位置是？',
        '采集表单：本组要优先追踪的本地目标（如夜鹭/白鹭/落羽杉）有哪些？',
        '本组安全口令与分工安排是？',
      ],
    },
    {
      mode: 'game',
      title: '闯关：水鸟线索挑战',
      guide: '根据线索选择最可靠的观察记录方式。',
      game: {
        question: '记录水鸟出现信息时，哪组数据最完整？',
        options: ['只写“看到了鸟”', '记录时间+位置+行为+现场照片', '只拍一张照片不标注', '只记数量不记地点'],
        answerIndex: 1,
        explanation: '完整记录才能支持后续生态分析和趋势判断。',
      },
    },
    {
      mode: 'annotate',
      title: '标注任务：树木病害圈注单',
      guide: '上传树叶或树干照片，用画笔圈出疑似病斑区域并写下说明。',
      annotate: {
        noteLabel: '病害判断说明',
        notePlaceholder: '写下：你圈出的部位、AI诊断关键词、你们的护绿建议。',
        targetHints: [
          '圈出黄化、斑点或卷曲区域',
          '在说明中写明“证据-判断-建议”',
        ],
        requireText: true,
        requireImage: true,
        minStrokes: 1,
      },
    },
    {
      mode: 'game',
      title: '闯关：pH判读快问快答',
      guide: '选择最合理的pH判读结论。',
      game: {
        question: '若水体pH接近7，通常说明什么？',
        options: ['强酸环境', '酸碱接近中性', '强碱环境', '无法判断'],
        answerIndex: 1,
        explanation: 'pH接近7通常表示接近中性，更适合多数水生生物。',
      },
    },
    {
      mode: 'worksheet',
      title: '学习单：溶解氧解释单',
      guide: '把检测结果转成可解释的科学结论。',
      worksheetPrompts: [
        '采集表单：本组溶解氧结果与其他组相比如何？',
        '采集表单：你们推测导致差异的2个原因是什么？',
        '采集表单：该结果可能影响哪类水生生物（如松江鲈鱼）？',
      ],
    },
    {
      mode: 'game',
      title: '闯关：趋势判断赛',
      guide: '依据数据证据完成“变好/变差”判断。',
      game: {
        question: '进行年度水质趋势判断时，最关键的依据是？',
        options: ['个人印象', '同点位历史数据对比', '网络热帖观点', '只看一次测量'],
        answerIndex: 1,
        explanation: '同点位历史数据是趋势判断的核心证据。',
      },
    },
    {
      mode: 'homework',
      title: '作业上传：主题发布成果',
      guide: '提交汇报稿并上传发布现场照片。',
      homework: {
        textLabel: '60秒汇报稿',
        textPlaceholder: '按“发现-证据-建议”写出你们的小组汇报稿。',
        requirePhoto: true,
        photoLabel: '上传发布会现场照片',
      },
    },
  ],
  A2: [
    {
      mode: 'worksheet',
      title: '学习单：采样计划单',
      guide: '先写计划再采样，减少遗漏。',
      worksheetPrompts: [
        '采集表单：三类目标样本（落叶/羽毛或替代样本/原水）分别由谁负责？',
        '采集表单：记录到哪些典型植物线索（如芦苇、海三棱藨草、落羽杉）？',
        '采集表单：本组样本编号规则（组号-地点-时间）怎么写？',
      ],
    },
    {
      mode: 'homework',
      title: '作业上传：样本原位证据',
      guide: '上传原位照片并简述样本来源。',
      homework: {
        textLabel: '样本来源说明',
        textPlaceholder: '写下每个样本的采集位置、时间、选择理由与可能反映的生态信息。',
        requirePhoto: true,
        photoLabel: '上传样本原位照片',
      },
    },
    {
      mode: 'worksheet',
      title: '学习单：返场操作单',
      guide: '完成返场与防污染流程记录。',
      worksheetPrompts: ['你们做了哪些防污染动作？', '样本摆放顺序如何安排？'],
    },
    {
      mode: 'game',
      title: '闯关：显微镜调焦挑战',
      guide: '选择更科学的显微镜操作顺序。',
      game: {
        question: '显微观察最推荐的操作是？',
        options: ['先高倍再低倍', '先低倍定位再高倍细看', '直接最大放大', '不用调光'],
        answerIndex: 1,
        explanation: '低倍先定位更容易快速找到目标并保持清晰。',
      },
    },
    {
      mode: 'annotate',
      title: '标注任务：羽毛与气孔证据板',
      guide: '上传收集到的羽毛/叶片照片，用画笔标注关键结构并写生态意义。',
      annotate: {
        noteLabel: '结构标注说明',
        notePlaceholder: '写下：你标注的羽毛结构、气孔区域，以及两项生态意义。',
        targetHints: [
          '至少圈出1处羽毛关键结构（如钩羽）',
          '至少圈出1处叶片气孔区域',
          '写下两项观察的生态意义',
        ],
        requireText: true,
        requireImage: true,
        minStrokes: 2,
      },
    },
    {
      mode: 'game',
      title: '闯关：微观识别赛',
      guide: '根据显微特征完成目标识别。',
      game: {
        question: '以下哪项最能支持“微观观察需与宏观数据联读”？',
        options: ['只看显微图就下结论', '显微结果与水质数据一起解释', '忽略样本来源', '每组标准不同'],
        answerIndex: 1,
        explanation: '微观与宏观证据结合，结论才更可靠。',
      },
    },
    {
      mode: 'homework',
      title: '作业上传：生态链报告',
      guide: '提交报告摘要并上传关键显微图。',
      homework: {
        textLabel: '报告摘要',
        textPlaceholder: '写下：你们的结论、对应显微证据、涉及的本地物种（鸟类/鱼类/植物）与保护倡议。',
        requirePhoto: true,
        photoLabel: '上传关键显微图截图',
      },
    },
  ],
  A3: [
    {
      mode: 'game',
      title: '闯关：仿生启发赛',
      guide: '选择最合理的“自然到工程”迁移思路。',
      game: {
        question: '仿生设计的正确起点是？',
        options: ['先想特效再找原理', '先观察自然机制再转化设计', '只复制外观即可', '先做动画后补逻辑'],
        answerIndex: 1,
        explanation: '仿生的核心是机制迁移，不只是外形模仿。',
      },
    },
    {
      mode: 'worksheet',
      title: '学习单：证据主线卡',
      guide: '把前两主题证据整理为创作主线。',
      worksheetPrompts: [
        '你们选了哪条数据证据？',
        '你们选了哪张微观图证据？',
        '你们将突出哪种上海湿地动植物（如黑脸琵鹭/松江鲈鱼/海三棱藨草）？',
      ],
    },
    {
      mode: 'worksheet',
      title: '学习单：提示词拼装单',
      guide: '按公式写出可执行提示词。',
      worksheetPrompts: ['提示词中的本土元素是什么？', '你们的未来愿景与行动倡议是什么？'],
    },
    {
      mode: 'game',
      title: '闯关：主视觉筛选赛',
      guide: '根据评分标准选择最优方案。',
      game: {
        question: '筛选主视觉时，优先标准应是？',
        options: ['颜色最亮', '主题清晰且证据元素完整', '随机选择', '只看个人喜好'],
        answerIndex: 1,
        explanation: '主题表达与证据完整性决定作品教育价值。',
      },
    },
    {
      mode: 'worksheet',
      title: '学习单：分镜节奏单',
      guide: '把5秒分成清晰的叙事段落。',
      worksheetPrompts: ['开场2秒呈现什么？', '收束结尾如何落到行动倡议？'],
    },
    {
      mode: 'game',
      title: '闯关：动效排布赛',
      guide: '判断哪种动效组合更服务叙事。',
      game: {
        question: '下列哪种动效策略更合适？',
        options: ['每秒都换特效', '关键画面配少量动效并突出标语', '只用炫光不加文字', '无节奏随机切换'],
        answerIndex: 1,
        explanation: '动效要服务信息传达，而不是淹没信息。',
      },
    },
    {
      mode: 'homework',
      title: '作业上传：首映路演包',
      guide: '提交路演讲解词并上传海报成片截图。',
      homework: {
        textLabel: '30秒讲解词',
        textPlaceholder: '写下：证据来源、创意表达、希望观众采取的环保行动。',
        requirePhoto: true,
        photoLabel: '上传动画海报截图或海报封面',
      },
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
  return [
    {
      type: 'image',
      title: `${topic.visual}（示意图）`,
      url: makeKnowledgeDiagramUrl(themeId, topic.visual, slotTitle),
      note: `对应环节：${slotTitle}`,
    },
    {
      type: 'video',
      title: `${topic.videoTitle}（B站）`,
      url: makeBilibiliVideoUrl(topic.bvid),
      thumbnail: makeKnowledgeDiagramUrl(themeId, topic.videoTitle, `固定视频编号：${topic.bvid}`),
      note: `固定视频编号：${topic.bvid}`,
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
          label: '本段学习打卡',
          placeholder: slot.submission,
        }
        : undefined,
      resources: isLast ? mergedResources : undefined,
    };
  });
};

const buildSegments = (
  draft: CourseDraft,
  courseType: CourseType,
  lessonTitle: string,
  lessonOrder: number,
): LessonSegmentTemplate[] => {
  const level = draft.preferences.entryDifficulty;
  const segments: LessonSegmentTemplate[] = [];

  segments.push({
    id: `lesson-${lessonOrder}-kickoff`,
    title: '任务起跑',
    duration: '6-8min',
    description: '用最少步骤完成分组和目标确认，快速进入挑战。',
    checklist: {
      title: '学生行动卡',
      note: '完成前 2 项即可解锁本课主任务。',
      items: [
        `读懂本课挑战：${lessonTitle}`,
        '完成组内角色分工（组长/记录员/发言人）',
        level === 'advanced' ? '选择基础线或挑战线任务路径' : '确认基础任务路径并开始执行',
      ],
    },
  });

  if (level !== 'easy') {
    segments.push({
      id: `lesson-${lessonOrder}-qa`,
      title: '情境闯关问答',
      duration: '5min',
      description: '先做策略选择，再进入下一步实践。',
      qa: {
        question: `面对“${lessonTitle}”任务，哪种行动更能帮助你完成高质量成果？`,
        options: [
          '等老师逐条告诉答案，再开始',
          '按真实问题动手，边做边留下过程证据',
          '只追求画面好看，不记录过程',
          '先跳过协作讨论，直接个人完成',
        ],
        answerIndex: 1,
        explanation: '高质量学习要在真实情境中行动、协作，并保留可展示的证据。',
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
      resources: pickResources(draft.resources),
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
      title: `${chapter.visualTopic}（识图卡）`,
      url: makeKnowledgeDiagramUrl(themeId, chapter.visualTopic, chapter.title),
      note: '先看图，再行动。',
    },
    {
      type: 'image',
      title: `${chapter.visualAction}（步骤图）`,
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

const buildPblModules = (draft: CourseDraft): WaterfallModule[] => {
  if (shouldUseAppliedAestheticsPbl(draft)) {
    return buildPblAppliedAestheticsModules(draft);
  }

  const defaults = [
    '问题导入与分组',
    '方案设计与验证',
    '制作与迭代',
    '展示与反思',
  ];
  const milestones = splitText(draft.coreDesign.milestones).map(normalizeLessonTitle);
  const lessonCount = getLessonCount(draft);
  const lessonTitles = [...milestones, ...defaults].slice(0, lessonCount);

  const lessonSeeds = lessonTitles.map((title, index) => ({
    id: `pbl-lesson-${index + 1}`,
    order: index + 1,
    title: title || `第${index + 1}课时`,
    duration: '45min',
    description: `围绕“${title || `第${index + 1}课时`}”推进项目任务。`,
    minimalTemplate: buildMinimalTemplate(draft, title || `第${index + 1}课时`, 'pbl'),
    segments: buildSegments(draft, 'pbl', title || `第${index + 1}课时`, index + 1),
  }));

  const firstCut = Math.max(1, Math.round(lessonSeeds.length * 0.34));
  const secondCut = Math.max(firstCut + 1, Math.round(lessonSeeds.length * 0.75));

  const groups = [
    lessonSeeds.slice(0, firstCut),
    lessonSeeds.slice(firstCut, secondCut),
    lessonSeeds.slice(secondCut),
  ];

  const descriptors: Omit<WaterfallModule, 'lessons'>[] = [
    {
      id: 'P1',
      phase: '第一阶段：问题定义',
      title: '真实情境与驱动问题',
      icon: 'lightbulb',
      tone: 'teal',
      duration: '1-2 课时',
      tools: ['问题链', '分组协作'],
      objectives: ['明确驱动问题', '完成项目分工'],
    },
    {
      id: 'P2',
      phase: '第二阶段：方案实践',
      title: '方案设计与迭代验证',
      icon: 'build',
      tone: 'emerald',
      duration: '2-3 课时',
      tools: ['任务单', '阶段复盘'],
      objectives: ['完成方案打样', '形成可改进证据'],
    },
    {
      id: 'P3',
      phase: '第三阶段：成果发布',
      title: '展示表达与反思迁移',
      icon: 'rocket_launch',
      tone: 'amber',
      duration: '1 课时',
      tools: ['展示答辩', '同伴反馈'],
      objectives: ['完成成果发布', '形成迁移计划'],
    },
  ];

  return descriptors
    .map((descriptor, index) => ({
      ...descriptor,
      lessons: groups[index] ?? [],
    }))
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

const buildNonPblModules = (draft: CourseDraft): WaterfallModule[] => {
  if (draft.courseType === 'activity') {
    return buildActivityStudentModules(draft);
  }

  const blueprint = NON_PBL_BLUEPRINT[draft.courseType as Exclude<CourseType, 'pbl'>];
  const lessonCount = getLessonCount(draft);
  const seed = buildNonPblSeed(draft);
  const flowTitles = splitText(seed.lessonFlowSeed).map(normalizeLessonTitle);
  const lessonTitles = [...flowTitles, ...blueprint.lessonFallbacks].slice(0, lessonCount);
  const activeModules = draft.preferences.entryDifficulty === 'advanced'
    ? blueprint.moduleDescriptors
    : blueprint.moduleDescriptors.slice(0, 2);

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
        minimalTemplate: buildMinimalTemplate(draft, title || `第${order}课时`, draft.courseType),
        segments: buildSegments(draft, draft.courseType, title || `第${order}课时`, order),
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

const buildBlankCourseTemplate = (draft: CourseDraft): CourseWaterfallTemplate => {
  const title = draft.basicInfo.title.trim() || '空白课程模板';
  const grade = draft.basicInfo.grade.trim() || '待填写学段';
  const subject = draft.basicInfo.subject.trim() || '待填写学科';

  return {
    title,
    subtitle: `${grade} · ${subject} · ${typeLabels[draft.courseType]}`,
    summary: '当前为新建课题的空白模板，请先填写课程内容，再生成完整学习页面。',
    courseTypeLabel: typeLabels[draft.courseType],
    difficultyLabel: modeLabels[draft.preferences.entryDifficulty],
    standards: [],
    modules: withLessonIndex(buildBlankModules(draft.courseType)),
  };
};

const buildStandards = (courseType: CourseType): StandardReference[] => {
  if (courseType === 'pbl') {
    return [
      STANDARD_LIBRARY.sh_project_based_2023,
      STANDARD_LIBRARY.cn_curriculum_2022,
      STANDARD_LIBRARY.sh_course_implementation_2026,
    ];
  }

  if (courseType === 'standard') {
    return [
      STANDARD_LIBRARY.cn_curriculum_2022,
      STANDARD_LIBRARY.sh_course_implementation_2026,
    ];
  }

  return [
    STANDARD_LIBRARY.sh_project_based_2023,
    STANDARD_LIBRARY.cn_curriculum_2022,
  ];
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
): CourseWaterfallTemplate {
  if (!hasDraftContent(draft)) {
    return applyOverrides(buildBlankCourseTemplate(draft), overrides);
  }

  const title = draft.basicInfo.title || '未命名课程';
  const grade = draft.basicInfo.grade || '待补充学段';
  const subject = draft.basicInfo.subject || '综合实践';

  const modules = draft.courseType === 'pbl'
    ? buildPblModules(draft)
    : buildNonPblModules(draft);

  const template: CourseWaterfallTemplate = {
    title,
    subtitle: `${grade} · ${subject} · ${typeLabels[draft.courseType]}`,
    summary: draft.basicInfo.summary || `围绕“${title}”生成的互动式课程瀑布流，支持课堂实施与过程证据沉淀。`,
    courseTypeLabel: typeLabels[draft.courseType],
    difficultyLabel: modeLabels[draft.preferences.entryDifficulty],
    standards: buildStandards(draft.courseType),
    modules: withLessonIndex(modules),
  };

  return applyOverrides(template, overrides);
}
