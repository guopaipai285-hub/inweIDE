import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { IMAGES, PROJECTS, DEFAULT_PROJECT_ID, PROJECT_IDS } from '../constants';
import {
  IDEProjectTelemetry,
  IDEStage,
  IDEProgressStore,
  LearningProgressStore,
  StudentDashboardEvaluation,
  SubmissionsStore,
  User,
  UserRole,
  WeekNumber,
} from '../types';
import { AbilityScoreSection } from '../components/AbilityScoreSection';
import { AikeGradientTitle } from '../components/AikeGradientTitle';
import { TeacherDashboard } from '../components/TeacherDashboard';
import { compressImage } from '../utils/imageCompression';
import { getCourseById } from '../api/courses';

const PLATFORM_BADGES: { id: string; label: string; hint: string; image: string }[] = [
  { id: 'starter', label: '平台启航', hint: '完成首次学习记录', image: '/badges/badge-5.png' },
  { id: 'maker', label: '探索拓展', hint: '同时推进 2 门以上课程', image: '/badges/badge-6.png' },
  { id: 'streak10', label: '持续推进', hint: '累计 10 次有效学习动作', image: '/badges/badge-7.png' },
  { id: 'breakthrough', label: '突破自己', hint: '综合评估进入高阶表现', image: '/badges/badge-8.png' },
  { id: 'project', label: '课程通关', hint: '完整完成 1 个项目', image: '/badges/通关.png' },
];

const COURSE_COLLECTION_BADGES: { id: string; label: string; hint: string; image: string; projectLabel: string }[] = [
  { id: 'campus-fact', label: '实事求是', hint: '完成测绘与数据复盘', image: '/badges/badge-1.png', projectLabel: '未来校园设计师' },
  { id: 'campus-ai', label: 'AI找问题小能手', hint: '完成 AI 分析与筛选', image: '/badges/badge-2.png', projectLabel: '未来校园设计师' },
  { id: 'campus-maker', label: '制造工匠', hint: '完成模型与制作表达', image: '/badges/badge-3.png', projectLabel: '未来校园设计师' },
  { id: 'campus-story', label: '发布会讲述者', hint: '完成成果讲述与发布', image: '/badges/badge-4.png', projectLabel: '未来校园设计师' },
];

const SOLO_LABELS = ['前结构', '单点结构', '多点结构', '关联结构', '拓展抽象'] as const;

const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.STUDENT]: '学生',
  [UserRole.TEACHER]: '老师',
  [UserRole.ADMIN]: '管理员',
};

const DEFAULT_WEEKLY_LESSONS = [4, 4, 4, 4];
const TECHNICAL_TERMS = ['自由度', 'DOF', '关节', '舵机', 'PWM', '脉冲', '扭矩', '力臂', '齿轮', '校准', '映射', '结构', '步态', '传感', '控制'];
const LINKING_KEYWORDS = ['因为', '所以', '因此', '导致', '如果', '那么', '同时', '对比', '关系'];
const REFLECTION_KEYWORDS = ['发现', '反思', '复盘', '调整', '改进', '优化', '下一次', '收获'];
const ABSTRACT_KEYWORDS = ['迁移', '推广', '预测', '假设', '策略', '方案', '通用'];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const percentToLevel = (percent: number) => {
  if (percent >= 85) return 4;
  if (percent >= 60) return 3;
  if (percent >= 35) return 2;
  if (percent >= 10) return 1;
  return 0;
};

const determineGrade = (score: number) => {
  if (score >= 90) return 'S';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  return 'D';
};

const getCourseLessonStructure = (projectId: string) => {
  const course = getCourseById(projectId);
  const weeklyTargets = course?.weeks?.length
    ? course.weeks.map((week) => Math.max(1, week.lessons?.length || 0))
    : DEFAULT_WEEKLY_LESSONS;
  const totalLessons = course?.totalLessons || weeklyTargets.reduce((sum, count) => sum + count, 0);

  return {
    totalLessons: Math.max(1, totalLessons),
    weeklyTargets,
  };
};

export const DashboardView: React.FC<{
  user: User;
  completedWeeks: WeekNumber[];
  progressStore: LearningProgressStore;
  ideStore: IDEProgressStore;
  submissionsStore: SubmissionsStore;
  onUpdateUser?: (user: User) => void;
  setView?: (view: import('../types').ViewState) => void;
}> = ({ user, completedWeeks, progressStore, ideStore, submissionsStore, onUpdateUser, setView }) => {
  const currentLevel = Math.max(1, Math.min(10, user.level || 1));
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarFeedback, setAvatarFeedback] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const ideStages: IDEStage[] = ['brainstorm', 'modeling', 'engineering', 'simulation'];
  const stageIndex: Record<IDEStage, number> = {
    brainstorm: 0,
    modeling: 1,
    engineering: 2,
    simulation: 3,
  };
  const roleLabel = ROLE_LABELS[user.role] ?? '用户';

  const getLessonCompletedCount = (projectId: string) => {
    const p = progressStore.projects[projectId];
    if (!p?.weeks) return 0;
    return (['1', '2', '3', '4'] as const).reduce((sum, w) => sum + (p.weeks[w]?.lessonsCompleted?.length ?? 0), 0);
  };

  const computeIdePercent = (t?: IDEProjectTelemetry) => {
    if (!t) return 0;
    const base = stageIndex[t.currentStage] * 25;
    const brainstormUser = t.brainstormChats.filter((m) => m.role === 'user').length;
    const modelingUser = t.modelingMessages.filter((m) => m.role === 'user').length;
    const engineeringUser = t.engineeringMessages.filter((m) => m.role === 'user').length;
    const within =
      t.currentStage === 'brainstorm'
        ? Math.min(25, brainstormUser * 6)
        : t.currentStage === 'modeling'
          ? Math.min(25, (t.designGenerated ? 14 : 0) + modelingUser * 4)
          : t.currentStage === 'engineering'
            ? Math.min(25, engineeringUser * 6)
            : Math.min(25, (t.isRunning ? 18 : 0) + engineeringUser * 2);
    return Math.max(0, Math.min(100, Math.round(base + within)));
  };

  const stageLabel = (s?: IDEStage) => {
    if (!s) return '未开始';
    if (s === 'brainstorm') return '头脑风暴';
    if (s === 'modeling') return '外观造型';
    if (s === 'engineering') return '工程核心';
    return '模拟运行';
  };

  const hexProjectId = DEFAULT_PROJECT_ID;
  const campusProjectId = PROJECT_IDS.CAMPUS_DESIGNER;
  const projectMetrics = useMemo(() => {
    const knownIds = new Set([
      ...PROJECTS.map((project) => project.id),
      ...Object.keys(progressStore.projects),
      ...Object.keys(submissionsStore.projects),
      ...Object.keys(ideStore.projects),
    ]);

    return Array.from(knownIds).map((projectId) => {
      const project = PROJECTS.find((item) => item.id === projectId);
      const weeks = progressStore.projects[projectId]?.weeks ?? {};
      const lessonsCompleted = (['1', '2', '3', '4'] as const).reduce(
        (sum, week) => sum + (weeks[week]?.lessonsCompleted?.length ?? 0),
        0,
      );
      const lessonStructure = getCourseLessonStructure(projectId);
      const completedWeeksCount = lessonStructure.weeklyTargets.reduce((count, target, index) => {
        const weekKey = String(index + 1) as '1' | '2' | '3' | '4';
        return count + ((weeks[weekKey]?.lessonsCompleted?.length ?? 0) >= target ? 1 : 0);
      }, 0);
      const lessonPercent = Math.round((lessonsCompleted / lessonStructure.totalLessons) * 100);

      const submissionEntries = Object.entries(submissionsStore.projects[projectId] ?? {})
        .map(([key, value]) => ({ key, text: String(value ?? '').trim() }))
        .filter((item) => item.text.length > 0);
      const submissionTexts = submissionEntries.map((item) => item.text);
      const totalSubmissionLength = submissionTexts.reduce((sum, text) => sum + text.length, 0);
      const avgSubmissionLength = submissionTexts.length > 0 ? Math.round(totalSubmissionLength / submissionTexts.length) : 0;
      const substantialSubmissionCount = submissionTexts.filter((text) => text.length >= 60).length;
      const refinedSubmissionCount = submissionTexts.filter(
        (text) => text.length >= 120 || LINKING_KEYWORDS.some((keyword) => text.includes(keyword)),
      ).length;
      const uniqueTechnicalTerms = TECHNICAL_TERMS.filter((term) =>
        submissionTexts.some((text) => text.includes(term)),
      ).length;
      const reflectionCount = submissionTexts.filter((text) =>
        REFLECTION_KEYWORDS.some((keyword) => text.includes(keyword)),
      ).length;
      const linkingCount = submissionTexts.filter((text) =>
        LINKING_KEYWORDS.some((keyword) => text.includes(keyword)),
      ).length;
      const abstractCount = submissionTexts.filter((text) =>
        ABSTRACT_KEYWORDS.some((keyword) => text.includes(keyword)),
      ).length;

      const telemetry = ideStore.projects[projectId];
      const ideUserMessages = [
        ...(telemetry?.brainstormChats ?? []),
        ...(telemetry?.modelingMessages ?? []),
        ...(telemetry?.engineeringMessages ?? []),
      ].filter((message) => message.role === 'user');
      const ideUserMessageCount = ideUserMessages.length;
      const ideAvgLength = ideUserMessages.length > 0
        ? Math.round(ideUserMessages.reduce((sum, message) => sum + message.text.length, 0) / ideUserMessages.length)
        : 0;
      const idePercent = computeIdePercent(telemetry);
      const stageDepth = telemetry ? stageIndex[telemetry.currentStage] + 1 : 0;

      const overallProgress = clamp(
        Math.round(lessonPercent * 0.6 + clamp(submissionEntries.length * 10, 0, 100) * 0.2 + idePercent * 0.2),
        0,
        100,
      );
      const completed = completedWeeksCount >= lessonStructure.weeklyTargets.length || (lessonPercent >= 90 && submissionEntries.length >= 4) || overallProgress >= 88;
      const hasActivity =
        lessonsCompleted > 0 ||
        submissionEntries.length > 0 ||
        ideUserMessageCount > 0 ||
        idePercent > 0 ||
        (project?.progress ?? 0) > 0 ||
        project?.status === '已完成';

      return {
        projectId,
        project,
        lessonsCompleted,
        lessonTarget: lessonStructure.totalLessons,
        completedWeeksCount,
        lessonPercent,
        submissionCount: submissionEntries.length,
        avgSubmissionLength,
        substantialSubmissionCount,
        refinedSubmissionCount,
        uniqueTechnicalTerms,
        reflectionCount,
        linkingCount,
        abstractCount,
        ideUserMessageCount,
        ideAvgLength,
        idePercent,
        stageDepth,
        overallProgress,
        telemetry,
        hasActivity,
        completed,
      };
    });
  }, [ideStore.projects, progressStore.projects, stageIndex, submissionsStore.projects]);

  const metricsByProjectId = useMemo(
    () => Object.fromEntries(projectMetrics.map((item) => [item.projectId, item])),
    [projectMetrics],
  );

  const engagedProjects = useMemo(() => {
    const withActivity = projectMetrics.filter((item) => item.hasActivity);
    if (withActivity.length > 0) return withActivity;
    return projectMetrics.filter((item) => item.projectId === hexProjectId);
  }, [projectMetrics, hexProjectId]);

  const totalLessonsCompleted = engagedProjects.reduce((sum, item) => sum + item.lessonsCompleted, 0);
  const totalSubmissions = engagedProjects.reduce((sum, item) => sum + item.submissionCount, 0);
  const totalLearningActions = engagedProjects.reduce(
    (sum, item) => sum + item.lessonsCompleted + item.submissionCount + item.ideUserMessageCount,
    0,
  );
  const completedProjectCount = engagedProjects.filter((item) => item.completed).length;
  const overallLessonPercent = engagedProjects.length > 0
    ? Math.round((totalLessonsCompleted / engagedProjects.reduce((sum, item) => sum + item.lessonTarget, 0)) * 100)
    : 0;
  const avgSubmissionLength = totalSubmissions > 0
    ? Math.round(
        engagedProjects.reduce((sum, item) => sum + item.avgSubmissionLength * item.submissionCount, 0) /
          Math.max(1, totalSubmissions),
      )
    : 0;
  const substantialSubmissionRatio = totalSubmissions > 0
    ? engagedProjects.reduce((sum, item) => sum + item.substantialSubmissionCount, 0) / totalSubmissions
    : 0;
  const refinedSubmissionRatio = totalSubmissions > 0
    ? engagedProjects.reduce((sum, item) => sum + item.refinedSubmissionCount, 0) / totalSubmissions
    : 0;
  const totalReflectionCount = engagedProjects.reduce((sum, item) => sum + item.reflectionCount, 0);
  const reflectionRatio = totalSubmissions > 0 ? totalReflectionCount / totalSubmissions : 0;
  const totalAbstractCount = engagedProjects.reduce((sum, item) => sum + item.abstractCount, 0);
  const totalLinkingCount = engagedProjects.reduce((sum, item) => sum + item.linkingCount, 0);
  const uniqueTechnicalTerms = TECHNICAL_TERMS.filter((term) =>
    engagedProjects.some((item) => item.project && item.uniqueTechnicalTerms > 0 && (submissionsStore.projects[item.projectId] ? Object.values(submissionsStore.projects[item.projectId]).some((value) => String(value ?? '').includes(term)) : false)),
  ).length;
  const totalIdeMessages = engagedProjects.reduce((sum, item) => sum + item.ideUserMessageCount, 0);
  const avgIdePercent = engagedProjects.length > 0
    ? Math.round(engagedProjects.reduce((sum, item) => sum + item.idePercent, 0) / engagedProjects.length)
    : 0;
  const deepestStageDepth = engagedProjects.reduce((maxDepth, item) => Math.max(maxDepth, item.stageDepth), 0);
  const deepestStageLabel = deepestStageDepth > 0 ? stageLabel(ideStages[deepestStageDepth - 1]) : '未开始';

  const evaluation = useMemo<StudentDashboardEvaluation>(() => {
    const completionScore = clamp(overallLessonPercent, 0, 100);
    const understandingScore = clamp(uniqueTechnicalTerms * 12 + totalLinkingCount * 7 + completedWeeks.length * 10, 0, 100);
    const expressionScore = clamp(avgSubmissionLength * 0.55 + substantialSubmissionRatio * 35 + refinedSubmissionRatio * 20, 0, 100);
    const reflectionScore = clamp(reflectionRatio * 65 + totalAbstractCount * 9 + completedWeeks.length * 11, 0, 100);
    const ideExplorationScore = clamp(avgIdePercent * 0.7 + totalIdeMessages * 4 + deepestStageDepth * 10, 0, 100);

    const dimensions = [
      {
        id: 'progress',
        label: '推进完成',
        score: completionScore,
        level: percentToLevel(completionScore),
        detail: `已完成 ${totalLessonsCompleted} 节课时，完整推进 ${completedWeeks.length} 个学习周`,
      },
      {
        id: 'understanding',
        label: '工程理解',
        score: understandingScore,
        level: percentToLevel(understandingScore),
        detail: `已触达 ${uniqueTechnicalTerms} 个核心术语，形成 ${totalLinkingCount} 条因果连接`,
      },
      {
        id: 'expression',
        label: '表达整理',
        score: expressionScore,
        level: percentToLevel(expressionScore),
        detail: `累计 ${totalSubmissions} 次学习提交，平均每次 ${avgSubmissionLength} 字`,
      },
      {
        id: 'reflection',
        label: '复盘提升',
        score: reflectionScore,
        level: percentToLevel(reflectionScore),
        detail: `已有 ${totalReflectionCount} 次复盘表达，能继续强化改进与迁移`,
      },
      {
        id: 'ide',
        label: 'AI探究',
        score: ideExplorationScore,
        level: percentToLevel(ideExplorationScore),
        detail: `AI/IDE 对话 ${totalIdeMessages} 次，当前最深推进到 ${deepestStageLabel}`,
      },
    ];

    const score = Math.round(
      completionScore * 0.3 +
      understandingScore * 0.22 +
      expressionScore * 0.18 +
      reflectionScore * 0.15 +
      ideExplorationScore * 0.15,
    );
    const grade = determineGrade(score);
    const status =
      score >= 85 ? '表现突出' : score >= 70 ? '稳定推进' : score >= 55 ? '持续积累' : '需要补充';
    const strongest = [...dimensions].sort((a, b) => b.score - a.score)[0];
    const weakest = [...dimensions].sort((a, b) => a.score - b.score)[0];
    const summary =
      totalLearningActions === 0
        ? '你还没有留下新的学习记录。开始完成第一节课或写下第一条提交后，评估和徽章会自动点亮。'
        : `系统已根据你真实完成的课时、学习提交和 IDE 交互进行分析。当前在“${strongest.label}”表现最稳定，“${weakest.label}”仍有继续提升空间。`;
    const nextFocus =
      totalSubmissions === 0
        ? '先在任意一节课完成一次文字提交，写出“我观察到什么、为什么会这样、我准备怎么改”，系统就会开始累计评价与徽章。'
        : weakest.id === 'progress'
          ? '优先补齐还没完成的课时，把每周学习连贯推进起来，平台会优先提升你的整体完成度和课程通关徽章。'
          : weakest.id === 'ide'
            ? '多使用 IDE 或 AI 助教进行追问和尝试，把想法、修改过程和结论留下来，AI探究维度会更快提升。'
            : '在接下来的提交里尽量加入“原因、证据、改进方案”三部分，你的表达整理和复盘提升会一起升高。';

    return {
      score,
      grade,
      status,
      summary,
      nextFocus,
      totalLessonsCompleted,
      totalSubmissions,
      totalLearningActions,
      engagedProjectCount: engagedProjects.length,
      completedProjectCount,
      dimensions,
    };
  }, [
    avgIdePercent,
    avgSubmissionLength,
    completedProjectCount,
    completedWeeks.length,
    deepestStageDepth,
    deepestStageLabel,
    engagedProjects.length,
    overallLessonPercent,
    reflectionRatio,
    refinedSubmissionRatio,
    substantialSubmissionRatio,
    totalAbstractCount,
    totalIdeMessages,
    totalLearningActions,
    totalLessonsCompleted,
    totalLinkingCount,
    totalReflectionCount,
    totalSubmissions,
    uniqueTechnicalTerms,
  ]);

  const dims = evaluation.dimensions.map((dimension) => ({
    ...dimension,
    labelText: SOLO_LABELS[dimension.level],
  }));

  const avgSoloLevel = useMemo(() => {
    return Math.max(0, Math.min(4, Math.round(dims.reduce((sum, item) => sum + item.level, 0) / Math.max(1, dims.length))));
  }, [dims]);

  const campusMetrics = metricsByProjectId[campusProjectId];
  const badgeUnlocked: Record<string, boolean> = {
    starter: totalLearningActions >= 1,
    maker: engagedProjects.length >= 2 && totalSubmissions >= 3,
    project: completedProjectCount >= 1,
    streak10: totalLearningActions >= 10,
    breakthrough: evaluation.score >= 80 || dims.filter((dimension) => dimension.level >= 3).length >= 3,
  };
  const courseCollectionUnlocked: Record<string, boolean> = {
    'campus-fact': (campusMetrics?.lessonsCompleted ?? 0) >= 2 || (campusMetrics?.submissionCount ?? 0) >= 1,
    'campus-ai': (campusMetrics?.submissionCount ?? 0) >= 2 || (campusMetrics?.ideUserMessageCount ?? 0) >= 4,
    'campus-maker': (campusMetrics?.lessonsCompleted ?? 0) >= 10 && (campusMetrics?.substantialSubmissionCount ?? 0) >= 2,
    'campus-story': (campusMetrics?.completedWeeksCount ?? 0) >= 4 && (campusMetrics?.submissionCount ?? 0) >= 4,
  };

  const activeProjects = projectMetrics
    .filter((item) => item.hasActivity || item.project?.status === '进行中' || item.project?.status === '已完成')
    .slice(0, 5)
    .map((item) => ({
      id: item.projectId,
      title: item.project?.title ?? '课程项目',
      image: item.project?.image ?? IMAGES.hexapod,
      progress: item.overallProgress,
      desc:
        item.submissionCount > 0
          ? `课程 ${item.lessonPercent}% · 提交 ${item.submissionCount} 次`
          : `IDE：${stageLabel(item.telemetry?.currentStage)} · 课程 ${item.lessonPercent}%`,
    }));

  const levelBadges = Array.from({ length: 10 }, (_, idx) => {
    const level = idx + 1;
    return {
      level,
      unlocked: level <= currentLevel,
      image: `/badges/lv${level}.png`,
    };
  });

  const dimThemes: Record<string, { icon: string; dot: string; bar: string; text: string }> = {
    progress: {
      icon: 'task_alt',
      dot: 'bg-cyan-500',
      bar: 'bg-cyan-500',
      text: 'text-cyan-700',
    },
    understanding: {
      icon: 'precision_manufacturing',
      dot: 'bg-cyan-500',
      bar: 'bg-cyan-500',
      text: 'text-cyan-700',
    },
    expression: {
      icon: 'edit_note',
      dot: 'bg-violet-500',
      bar: 'bg-violet-500',
      text: 'text-violet-700',
    },
    reflection: {
      icon: 'history_edu',
      dot: 'bg-emerald-500',
      bar: 'bg-emerald-500',
      text: 'text-emerald-700',
    },
    ide: {
      icon: 'robot_2',
      dot: 'bg-blue-500',
      bar: 'bg-blue-500',
      text: 'text-blue-700',
    },
    default: {
      icon: 'insights',
      dot: 'bg-amber-500',
      bar: 'bg-amber-500',
      text: 'text-amber-700',
    },
  };

  const stages = [
      { label: '灵感', color: 'bg-yellow-400', bg: 'bg-yellow-50' },
      { label: '建模', color: 'bg-blue-500', bg: 'bg-blue-50' },
      { label: '工程', color: 'bg-cyan-400', bg: 'bg-cyan-50' },
      { label: '模拟', color: 'bg-purple-500', bg: 'bg-purple-50' },
  ];

  if (user.role === UserRole.TEACHER) {
    return <TeacherDashboard user={user} setView={setView} />;
  }

  const soloSteps = [
    { name: '前结构', key: 'L0', desc: '偏题/无关', cue: '我还没抓住问题' },
    { name: '单点结构', key: 'L1', desc: '只说一个点', cue: '我知道一个关键词' },
    { name: '多点结构', key: 'L2', desc: '列出多个点', cue: '我有清单，但未连接' },
    { name: '关联结构', key: 'L3', desc: '因果/对比连接', cue: '因为…所以…' },
    { name: '拓展抽象', key: 'L4', desc: '迁移+改进', cue: '换场景也能用' },
  ] as const;

  const radarSize = 260;
  const center = radarSize / 2;
  const radius = 90;
  const axisCount = Math.max(1, dims.length);
  const pointAt = (idx: number, level: number) => {
    const angle = -Math.PI / 2 + (idx * Math.PI * 2) / axisCount;
    const r = (Math.max(0, Math.min(4, level)) / 4) * radius;
    return { x: center + Math.cos(angle) * r, y: center + Math.sin(angle) * r };
  };
  const ringPoints = (level: number) =>
    dims
      .map((_, idx) => {
        const p = pointAt(idx, level);
        return `${p.x},${p.y}`;
      })
      .join(' ');
  const radarPoints = dims
    .map((d, idx) => {
      const p = pointAt(idx, d.level);
      return `${p.x},${p.y}`;
    })
    .join(' ');
  const axisLabelAt = (idx: number) => {
    const angle = -Math.PI / 2 + (idx * Math.PI * 2) / axisCount;
    const r = radius + 24;
    return { x: center + Math.cos(angle) * r, y: center + Math.sin(angle) * r };
  };

  const openAvatarPicker = () => {
    avatarInputRef.current?.click();
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    setAvatarFeedback(null);
    setAvatarError(null);

    if (!file.type.startsWith('image/')) {
      setAvatarError('请上传图片文件。');
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setAvatarError('头像图片不能超过 3MB。');
      return;
    }

    try {
      setAvatarUploading(true);
      const avatarDataUrl = await compressImage(file);
      onUpdateUser?.({
        ...user,
        avatar: avatarDataUrl,
      });
      setAvatarFeedback('头像已更新。');
    } catch (error) {
      console.error('头像上传失败:', error);
      setAvatarError(error instanceof Error ? error.message : '头像上传失败，请重试。');
    } finally {
      setAvatarUploading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth h-full">
        <header className="mb-8 flex items-center justify-between">
             <AikeGradientTitle title="评估仪表盘" />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-10">
            <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Profile Summary */}
            <div className="bg-white rounded-3xl p-5 shadow-soft border border-slate-100 flex items-center gap-4">
	                <div className="relative flex-shrink-0">
                      <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarChange}
                      />
                      <button
                        type="button"
                        onClick={openAvatarPicker}
                        disabled={avatarUploading}
                        className="group relative block rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-200 disabled:cursor-wait"
                        aria-label="上传新头像"
                      >
	                        <div className="size-20 rounded-full bg-cover bg-center border-4 border-background-light shadow-md transition-transform duration-200 group-hover:scale-[1.03]" style={{ backgroundImage: `url('${user.avatar}')` }}></div>
                        <div className="absolute inset-0 flex items-end justify-center rounded-full bg-slate-900/0 transition-colors duration-200 group-hover:bg-slate-900/12">
                          <span className="mb-1.5 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-bold text-slate-700 shadow-sm">
                            {avatarUploading ? '上传中' : '换头像'}
                          </span>
                        </div>
                      </button>
                    <div className="absolute -bottom-2 -right-2 bg-accent text-text-main text-xs font-bold px-3 py-1 rounded-full border-2 border-white shadow-sm">{`等级 Lv.${currentLevel}`}</div>
	                </div>
	                <div className="flex flex-col flex-1">
	                    <h2 className="text-xl font-bold text-text-main">{user.name}</h2>
	                    <p className="text-text-sub text-xs mb-2">{roleLabel}</p>
	                    <div className="mb-2 grid grid-cols-2 gap-1 text-[11px] text-slate-600">
	                      <div className="rounded-lg bg-slate-50 border border-slate-200 px-2 py-1">编号：{user.studentId}</div>
	                      <div className="rounded-lg bg-slate-50 border border-slate-200 px-2 py-1">性别：{user.gender}</div>
	                      <div className="rounded-lg bg-slate-50 border border-slate-200 px-2 py-1 col-span-2">年龄：{user.age} 岁</div>
	                    </div>
	                    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-slate-50 border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700 w-fit">
	                      <span className="material-symbols-outlined text-[16px] text-primary">shield</span>
	                      当前等级：Lv.{currentLevel}
	                    </div>
	                    <div className="flex gap-3">
                        <div>
                            <span className="block text-lg font-bold text-primary">{completedProjectCount}</span>
                            <span className="text-[10px] text-text-sub font-bold uppercase tracking-wider">项目</span>
                        </div>
                        <div className="w-px h-full bg-slate-100"></div>
                        <div>
                            <span className="block text-lg font-bold text-primary">{user.points}</span>
                            <span className="text-[10px] text-text-sub font-bold uppercase tracking-wider">积分</span>
                        </div>
                        {user.role === UserRole.TEACHER && (
                          <>
                            <div className="w-px h-full bg-slate-100"></div>
                            <div>
                              <span className="block text-lg font-bold text-primary">{user.coursesCreated || 0}</span>
                              <span className="text-[10px] text-text-sub font-bold uppercase tracking-wider">课程</span>
                            </div>
                          </>
                        )}
                        {user.role === UserRole.STUDENT && (
                          <>
                            <div className="w-px h-full bg-slate-100"></div>
                            <div>
                              <span className="block text-lg font-bold text-primary">{engagedProjects.length}</span>
                              <span className="text-[10px] text-text-sub font-bold uppercase tracking-wider">选课</span>
                            </div>
                          </>
	                        )}
                    </div>
                    <div className="mt-2 min-h-[18px] text-[11px]">
                      {avatarError ? (
                        <span className="font-medium text-rose-500">{avatarError}</span>
                      ) : avatarFeedback ? (
                        <span className="font-medium text-emerald-600">{avatarFeedback}</span>
                      ) : (
                        <span className="text-slate-400">点击头像可上传本地图片，大小不超过 3MB。</span>
                      )}
                    </div>
                </div>
            </div>

            {/* Ability Profile (Auto) */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-100">
                 <div className="flex items-center justify-between gap-3 mb-4">
                   <h3 className="text-lg font-black text-text-main">五维能力画像</h3>
                   <div className="text-[11px] text-text-sub font-bold">课堂提交 + IDE 对话</div>
                 </div>
                 <div className="space-y-4">
                   <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                     <svg viewBox={`0 0 ${radarSize} ${radarSize}`} className="mx-auto w-full max-w-[280px] h-auto">
                       {[1, 2, 3, 4].map((level) => (
                         <polygon key={`ring-${level}`} points={ringPoints(level)} fill="none" stroke="#cbd5e1" strokeWidth="1" />
                       ))}
                       {[1, 2, 3, 4].map((level) => {
                         const y = center - (radius * level) / 4;
                         return (
                           <text key={`ring-label-${level}`} x={center + 4} y={y - 2} fontSize="9" fill="#64748b">
                             L{level}
                           </text>
                         );
                       })}
                       {dims.map((_, idx) => {
                         const p = pointAt(idx, 4);
                         return <line key={`axis-${idx}`} x1={center} y1={center} x2={p.x} y2={p.y} stroke="#cbd5e1" strokeWidth="1" />;
                       })}
                       <polygon points={radarPoints} fill="rgba(14,165,233,0.18)" stroke="#0284c7" strokeWidth="2" />
                       {dims.map((d, idx) => {
                         const p = pointAt(idx, d.level);
                         return (
                           <g key={`dot-${d.id}`}>
                             <circle cx={p.x} cy={p.y} r="4" fill="#0284c7" />
                             <title>{`${d.label}: L${d.level}（${d.labelText}）`}</title>
                           </g>
                         );
                       })}
                       {dims.map((d, idx) => {
                         const p = axisLabelAt(idx);
                         return (
                           <text
                             key={`axis-label-${d.id}`}
                             x={p.x}
                             y={p.y}
                             textAnchor={p.x < center - 12 ? 'end' : p.x > center + 12 ? 'start' : 'middle'}
                             fontSize="10"
                             fill="#334155"
                             fontWeight="700"
                           >
                             {`${d.label} L${d.level}`}
                           </text>
                         );
                       })}
                     </svg>
                   </div>

                   <div className="space-y-3">
                     {dims.map((d) => {
                       const t = dimThemes[d.id] ?? dimThemes.default;
                       return (
                         <div key={d.id} className="rounded-2xl bg-background-light border border-slate-100 p-4">
                           <div className="flex items-center justify-between">
                             <div className="flex items-center gap-2">
                               <span className={`inline-block size-2.5 rounded-full ${t.dot}`} />
                               <span className={`material-symbols-outlined text-[18px] ${t.text}`}>{t.icon}</span>
                               <div className="text-sm font-black text-text-main">{d.label}</div>
                             </div>
                             <div className="text-xs font-bold text-primary">{d.labelText}</div>
                           </div>
                           <div className="mt-3 h-2 rounded-full bg-slate-200 overflow-hidden">
                             <div className={`h-full ${t.bar}`} style={{ width: `${(d.level / 4) * 100}%` }} />
                           </div>
                         </div>
                       );
                     })}
                   </div>
                 </div>
                 <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
                   你写得越具体（算式/例子/原因），等级会越高。比如：6 条腿 × 3 关节 = 18（为什么控制更难？）。
                 </div>
            </div>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Badges */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-100">
                <h3 className="text-lg font-bold text-text-main flex items-center gap-2 mb-4">
                    <span className="material-symbols-outlined text-accent text-xl">military_tech</span>
                    学习平台进度徽章
                </h3>
                <div className="space-y-5">
                  <div>
                    <div className="mb-2 text-xs font-black text-slate-500">平台成就徽章 · 课程收藏徽章</div>
                    <div className="flex gap-4 flex-wrap">
                      {PLATFORM_BADGES.filter((badge) => badge.id !== 'project').map((badge) => {
                        const unlocked = badgeUnlocked[badge.id];
                        return (
                          <motion.div
                            key={badge.id}
                            whileHover={unlocked ? { y: -3, scale: 1.04 } : undefined}
                            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                            className="flex flex-col items-center gap-1.5 group cursor-pointer w-[104px]"
                          >
                            <div
                              className={`relative flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-[26px] border bg-white p-2 transition-all duration-300 ${
                                unlocked
                                  ? 'border-[#7dd3c6] shadow-[0_10px_24px_rgba(45,212,191,0.18)]'
                                  : 'border-slate-200 opacity-60'
                              }`}
                            >
                              <img
                                src={badge.image}
                                alt={badge.label}
                                className={`h-full w-full object-contain transition-all duration-300 ${unlocked ? '' : 'grayscale brightness-75'}`}
                              />
                              {unlocked ? (
                                <span className="absolute right-2 top-2 rounded-full bg-white/95 px-1.5 py-0.5 text-[9px] font-black text-emerald-600 shadow-sm">
                                  已点亮
                                </span>
                              ) : (
                                <span className="absolute right-2 top-2 rounded-full bg-white/95 px-1.5 py-0.5 text-[9px] font-black text-slate-400 shadow-sm">
                                  待解锁
                                </span>
                              )}
                            </div>
                            <span className={`text-xs font-semibold text-center leading-tight ${unlocked ? 'text-text-sub' : 'text-slate-300'}`}>{badge.label}</span>
                            <span className={`text-[10px] text-center leading-tight ${unlocked ? 'text-slate-500' : 'text-slate-300'}`}>{badge.hint}</span>
                          </motion.div>
                        );
                      })}
                      {COURSE_COLLECTION_BADGES.map((badge) => {
                        const unlocked = courseCollectionUnlocked[badge.id];
                        return (
                          <motion.div
                            key={badge.id}
                            whileHover={unlocked ? { y: -3, scale: 1.04 } : undefined}
                            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                            className="flex w-[104px] flex-col items-center gap-1.5"
                          >
                            <div className={`relative flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-[26px] border bg-white p-2 ${
                              unlocked
                                ? 'border-[#7dd3c6] shadow-[0_10px_24px_rgba(45,212,191,0.18)]'
                                : 'border-slate-200 opacity-60'
                            }`}>
                              <img
                                src={badge.image}
                                alt={badge.label}
                                className={`h-full w-full object-contain ${unlocked ? '' : 'grayscale brightness-75'}`}
                              />
                              <span className={`absolute left-2 top-2 rounded-full px-1.5 py-0.5 text-[9px] font-black shadow-sm ${
                                unlocked
                                  ? 'bg-white/95 text-cyan-600'
                                  : 'bg-white/95 text-slate-400'
                              }`}>
                                {unlocked ? '已收集' : '待收集'}
                              </span>
                            </div>
                            <span className={`text-xs font-semibold text-center leading-tight ${unlocked ? 'text-text-sub' : 'text-slate-300'}`}>{badge.label}</span>
                            <span className={`text-[10px] text-center leading-tight ${unlocked ? 'text-slate-500' : 'text-slate-300'}`}>{badge.hint}</span>
                          </motion.div>
                        );
                      })}
                      {PLATFORM_BADGES.filter((badge) => badge.id === 'project').map((badge) => {
                        const unlocked = badgeUnlocked[badge.id];
                        return (
                          <motion.div
                            key={badge.id}
                            whileHover={unlocked ? { y: -3, scale: 1.04 } : undefined}
                            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                            className="flex flex-col items-center gap-1.5 group cursor-pointer w-[104px]"
                          >
                            <div
                              className={`relative flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-[26px] border bg-white p-2 transition-all duration-300 ${
                                unlocked
                                  ? 'border-[#7dd3c6] shadow-[0_10px_24px_rgba(45,212,191,0.18)]'
                                  : 'border-slate-200 opacity-60'
                              }`}
                            >
                              <img
                                src={badge.image}
                                alt={badge.label}
                                className={`h-full w-full object-contain transition-all duration-300 ${unlocked ? '' : 'grayscale brightness-75'}`}
                              />
                              {unlocked ? (
                                <span className="absolute right-2 top-2 rounded-full bg-white/95 px-1.5 py-0.5 text-[9px] font-black text-emerald-600 shadow-sm">
                                  已点亮
                                </span>
                              ) : (
                                <span className="absolute right-2 top-2 rounded-full bg-white/95 px-1.5 py-0.5 text-[9px] font-black text-slate-400 shadow-sm">
                                  待解锁
                                </span>
                              )}
                            </div>
                            <span className={`text-xs font-semibold text-center leading-tight ${unlocked ? 'text-text-sub' : 'text-slate-300'}`}>{badge.label}</span>
                            <span className={`text-[10px] text-center leading-tight ${unlocked ? 'text-slate-500' : 'text-slate-300'}`}>{badge.hint}</span>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-black text-slate-500 mb-2">等级徽章 Lv.1 - Lv.10</div>
                    <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                      {levelBadges.map((item) => (
                        <motion.div
                          key={`lv-${item.level}`}
                          whileHover={item.unlocked ? { y: -3, scale: 1.06 } : undefined}
                          className="flex w-[104px] flex-col items-center gap-1.5"
                        >
                          <div className={`relative flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-[26px] border bg-white p-2 ${
                            item.unlocked
                              ? 'border-[#7dd3c6] shadow-[0_10px_24px_rgba(45,212,191,0.18)]'
                              : 'border-slate-200 opacity-60'
                          }`}>
                            <img
                              src={item.image}
                              alt={`Lv.${item.level}`}
                              className={`h-full w-full object-contain ${item.unlocked ? '' : 'grayscale brightness-75'}`}
                            />
                          </div>
                          <div className={`text-xs font-semibold text-center leading-tight ${item.unlocked ? 'text-slate-700' : 'text-slate-400'}`}>{`LV${item.level}`}</div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-100">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-text-main">SOLO 评估体系</h3>
                        <p className="text-xs text-text-sub mt-1">图表化解读：从“会说一个点”到“能整合并迁移”</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent('open_solo_theory'))}
                        className="px-5 py-3 rounded-xl border border-primary/30 bg-primary text-white hover:bg-primary-dark text-sm font-black shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all animate-pulse"
                      >
                        SOLO分类理论
                      </button>
                      <div className="px-2 py-1 bg-primary/10 rounded-md">
                          <span className="text-xs font-bold text-primary">
                            当前：{SOLO_LABELS[avgSoloLevel] ?? '前结构'}
                          </span>
                      </div>
                    </div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                  <div className="mb-4 rounded-xl bg-white border border-slate-200 p-3">
                    <div className="text-[11px] text-slate-500 font-bold mb-2">SOLO思维层次金字塔（当前进度高亮）</div>
                    <svg viewBox="0 0 700 420" className="mx-auto h-auto w-full max-w-[520px]">
                      <g>
                        <path d="M 350 30 L 510 110 L 510 160 L 350 115 Z" fill={avgSoloLevel === 4 ? '#7c3aed' : '#8b5cf6'} stroke="#6d28d9" strokeWidth="2" />
                        <path d="M 350 30 L 190 110 L 190 160 L 350 115 Z" fill={avgSoloLevel === 4 ? '#8b5cf6' : '#a78bfa'} stroke="#6d28d9" strokeWidth="2" />
                        <path d="M 190 110 L 510 110 L 350 30 Z" fill={avgSoloLevel === 4 ? '#a78bfa' : '#c4b5fd'} stroke="#6d28d9" strokeWidth="2" />
                        <text x="350" y="96" textAnchor="middle" fill="white" fontSize="18" fontWeight="bold">抽象拓展结构</text>
                        <text x="350" y="136" textAnchor="middle" fill="#ede9fe" fontSize="14" fontWeight="bold">E水平（最高）</text>
                      </g>

                      <g>
                        <path d="M 190 160 L 510 160 L 510 220 L 190 220 Z" fill={avgSoloLevel === 3 ? '#1d4ed8' : '#3b82f6'} stroke="#1d4ed8" strokeWidth="2" />
                        <text x="350" y="195" textAnchor="middle" fill="white" fontSize="18" fontWeight="bold">关联结构</text>
                        <text x="350" y="214" textAnchor="middle" fill="#dbeafe" fontSize="12" fontWeight="bold">R水平</text>
                      </g>

                      <g>
                        <path d="M 160 220 L 540 220 L 540 290 L 160 290 Z" fill={avgSoloLevel === 2 ? '#ea580c' : '#f97316'} stroke="#ea580c" strokeWidth="2" />
                        <text x="350" y="262" textAnchor="middle" fill="white" fontSize="18" fontWeight="bold">多点结构</text>
                        <text x="350" y="282" textAnchor="middle" fill="#ffedd5" fontSize="12" fontWeight="bold">M水平</text>
                      </g>

                      <g>
                        <path d="M 130 290 L 570 290 L 570 360 L 130 360 Z" fill={avgSoloLevel === 1 ? '#dc2626' : '#ef4444'} stroke="#dc2626" strokeWidth="2" />
                        <text x="350" y="330" textAnchor="middle" fill="white" fontSize="18" fontWeight="bold">单点结构</text>
                        <text x="350" y="350" textAnchor="middle" fill="#fee2e2" fontSize="12" fontWeight="bold">U水平</text>
                      </g>

                      <g>
                        <path d="M 100 360 L 600 360 L 600 405 L 100 405 Z" fill={avgSoloLevel === 0 ? '#4b5563' : '#6b7280'} stroke="#4b5563" strokeWidth="2" />
                        <text x="350" y="389" textAnchor="middle" fill="white" fontSize="18" fontWeight="bold">前结构</text>
                        <text x="350" y="402" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">P水平（最低）</text>
                      </g>

                      <line x1="70" y1="405" x2="70" y2="35" stroke="#334155" strokeWidth="2" markerEnd="url(#arrowheadSolo)" />
                      <text x="50" y="220" textAnchor="middle" fill="#334155" fontSize="12" transform="rotate(-90 50 220)">高阶思维</text>

                      <defs>
                        <marker id="arrowheadSolo" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                          <polygon points="0 0, 10 3.5, 0 7" fill="#334155" />
                        </marker>
                      </defs>
                    </svg>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {soloSteps.map((r, idx) => {
                      const active = avgSoloLevel === idx;
                      const reached = avgSoloLevel >= idx;
                      return (
                        <div
                          key={r.name}
                          className={`relative rounded-xl border p-3 text-center transition-all ${
                            active
                              ? 'bg-primary/10 border-primary shadow-sm'
                              : reached
                                ? 'bg-white border-slate-200'
                                : 'bg-slate-100 border-slate-200 opacity-80'
                          }`}
                        >
                          <div className="text-[10px] font-black text-slate-500">{r.key}</div>
                          <div className="text-xs font-black text-slate-800 mt-0.5">{r.name}</div>
                          <div className="text-[11px] text-slate-600 mt-1 leading-snug">{r.desc}</div>
                          <div className="text-[10px] text-slate-500 mt-2">{r.cue}</div>
                          {active ? <div className="mt-2 text-[10px] font-black text-primary">当前阶段</div> : null}
                          {idx < 4 ? (
                            <span className="material-symbols-outlined absolute -right-3 top-1/2 -translate-y-1/2 text-slate-300 text-[16px] hidden md:inline">
                              arrow_forward
                            </span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2 py-1 rounded-full bg-white border border-slate-200 text-slate-600">表层学习：L1-L2</span>
                    <span className="px-2 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">深度学习：L3-L4</span>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
                  课堂建议：每次提交按“结论 → 证据 → 因果解释 → 可迁移场景”写 4 句，最容易从 L2 升到 L3/L4。
                </div>
            </div>
            </div>

            {/* Backend Ability Score Section - 后端能力评分系统（新增，不影响现有 SOLO 评分） */}
            <div className="lg:col-span-12">
                <AbilityScoreSection
                  userId={user.id}
                  currentProjectId={hexProjectId}
                  projectTitle={metricsByProjectId[hexProjectId]?.project?.title ?? '六足机器人实战营'}
                  evaluation={evaluation}
                />
            </div>

            {/* NEW: Active Projects Section */}
            <div className="lg:col-span-12 bg-white rounded-3xl p-6 shadow-soft border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-text-main flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-xl">folder_managed</span>
                        我的实战项目
                    </h3>
                    <button className="text-sm font-bold text-text-sub hover:text-primary transition-colors">查看全部</button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-3">
                    {activeProjects.map((project, i) => (
                        <motion.div 
                            key={project.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + i * 0.1 }}
                            whileHover={{ y: -5 }}
                            className="group bg-background-light border border-slate-100 rounded-2xl p-3 hover:bg-white hover:shadow-lg transition-all duration-300 cursor-pointer"
                        >
                            <div className="relative aspect-[4/2.45] rounded-xl overflow-hidden mb-2.5 shadow-sm">
                                <img src={project.image} alt={project.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                                    <span className="text-white text-xs font-bold flex items-center gap-1">
                                        继续编辑 <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                    </span>
                                </div>
                                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur rounded-lg px-2 py-0.5 text-[10px] font-bold text-text-main">
                                    {project.progress === 100 ? '已完成' : project.progress > 0 ? '进行中' : '未开始'}
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-start gap-2 mb-1">
                                <h4 className="font-bold text-text-main text-[14px] leading-snug group-hover:text-primary transition-colors">{project.title}</h4>
                                <span className="bg-white px-1.5 py-0.5 rounded-md text-[9px] font-bold text-text-sub shadow-sm border border-slate-100">{project.progress}%</span>
                            </div>
                            
                            <p className="text-[10px] text-text-sub mb-2.5 line-clamp-1 font-medium">{project.desc}</p>
                            
                            {/* Segmented Progress Bar */}
                            <div className="flex flex-col gap-1">
                                <div className="flex gap-1 h-1.5 w-full">
                                    {stages.map((stage, idx) => {
                                        // Calculate fill for this segment (0-100%)
                                        // project.progress is 0-100
                                        // segment 0: 0-25
                                        // segment 1: 25-50
                                        const segmentStart = idx * 25;
                                        const percent = Math.max(0, Math.min(100, (project.progress - segmentStart) * 4));
                                        
                                        return (
                                            <div key={idx} className={`flex-1 rounded-full overflow-hidden ${stage.bg}`}>
                                                <motion.div 
                                                    initial={{ width: 0 }}
                                                    whileInView={{ width: `${percent}%` }}
                                                    transition={{ duration: 0.8, delay: 0.1 * idx, ease: "easeOut" }}
                                                    className={`h-full ${stage.color}`}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="flex justify-between px-0.5">
                                    {stages.map((stage, idx) => (
                                        <span key={idx} className="text-[9px] font-bold text-slate-300">{stage.label}</span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
};
