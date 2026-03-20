import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { IMAGES, PROJECTS, DEFAULT_PROJECT_ID } from '../constants';
import { IDEProjectTelemetry, IDEStage, IDEProgressStore, LearningProgressStore, SubmissionsStore, User, UserRole, WeekNumber } from '../types';
import { AbilityScoreSection } from '../components/AbilityScoreSection';
import { AikeGradientTitle } from '../components/AikeGradientTitle';

const PLATFORM_BADGES: { id: string; icon: string; label: string; hint: string }[] = [
  { id: 'starter', icon: 'school', label: '平台启航', hint: '完成首次学习记录' },
  { id: 'project', icon: 'workspace_premium', label: '项目完赛', hint: '完整完成 1 个项目' },
  { id: 'streak10', icon: 'local_fire_department', label: '10 日连登', hint: '连续登录 10 天' },
  { id: 'breakthrough', icon: 'bolt', label: '突破自己', hint: '阶段能力明显跃迁' },
];

const SOLO_LABELS = ['前结构', '单点结构', '多点结构', '关联结构', '拓展抽象'] as const;

const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.STUDENT]: '学生',
  [UserRole.TEACHER]: '老师',
  [UserRole.ADMIN]: '管理员',
};

type TeacherWorkspace = 'classes' | 'accounts' | 'insights';

type TeacherStudentRecord = {
  name: string;
  studentId: string;
  className: string;
  grade: string;
  projectTitle: string;
  lessonProgress: number;
  ideProgress: number;
  overallProgress: number;
  ideStageLabel: string;
  soloLevel: number;
  lastActiveLabel: string;
  isActiveToday: boolean;
  status: '稳定推进' | '需关注' | '重点跟进';
};

const clampPercent = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
const clampSoloLevel = (value: number) => Math.max(0, Math.min(4, Math.round(value)));

export const DashboardView: React.FC<{
  user: User;
  completedWeeks: WeekNumber[];
  progressStore: LearningProgressStore;
  ideStore: IDEProgressStore;
  submissionsStore: SubmissionsStore;
  setView?: (view: import('../types').ViewState) => void;
}> = ({ user, completedWeeks, progressStore, ideStore, submissionsStore, setView }) => {
  const [teacherWorkspace, setTeacherWorkspace] = useState<TeacherWorkspace>('classes');
  const [teacherSearch, setTeacherSearch] = useState('');
  const [teacherActionNote, setTeacherActionNote] = useState('');
  const currentLevel = 3;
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

  const getLessonPercent = (projectId: string) => Math.round((getLessonCompletedCount(projectId) / 20) * 100);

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

  // 缓存课程完成数量计算
  const hexLessonCompletedCount = useMemo(() => {
    return getLessonCompletedCount(hexProjectId);
  }, [progressStore, hexProjectId]);

  const hexLessonPercent = useMemo(() => {
    return Math.round((hexLessonCompletedCount / 20) * 100);
  }, [hexLessonCompletedCount]);

  // 缓存 IDE 进度计算
  const hexTelemetry = ideStore.projects[hexProjectId];
  const hexIdePercent = useMemo(() => {
    return computeIdePercent(hexTelemetry);
  }, [hexTelemetry]);

  const activeProjects = PROJECTS.filter((p) => p.status === '进行中').map((p) => {
    const isHex = p.id === hexProjectId;
    const progress = isHex ? hexIdePercent : p.progress;
    const desc = isHex
      ? `IDE：${stageLabel(hexTelemetry?.currentStage)} · 课程：${hexLessonPercent}%`
      : '进行中';
    return {
      id: p.id,
      title: p.title,
      image: p.image ?? IMAGES.hexapod,
      progress,
      desc,
    };
  });

  const soloLevelFromText = (text: string) => {
    const t = (text ?? '').trim();
    if (!t) return 0;
    const len = t.length;
    const terms = ['自由度', 'DOF', '关节', '舵机', 'PWM', '脉冲', '扭矩', '力臂', '齿轮', '校准', '映射', '结构', '步态', '传感', '控制'];
    const termHits = terms.filter((k) => t.includes(k)).length;
    const hasLinking = ['因为', '所以', '因此', '导致', '对比', '同时', '关系', '如果'].some((k) => t.includes(k));
    const hasAbstract = ['假设', '推广', '预测', '改进', '优化', '下一次', '通用', '迁移'].some((k) => t.includes(k));
    if (len < 10) return 1;
    if (termHits <= 1 && !hasLinking) return 1;
    if (termHits >= 2 && !hasLinking) return 2;
    if (termHits >= 2 && hasLinking && !hasAbstract) return 3;
    if (termHits >= 3 && hasLinking && hasAbstract) return 4;
    return 2;
  };

  // 缓存 SOLO 维度计算
  const dims = useMemo(() => {
    const projectSubmissions = submissionsStore.projects[hexProjectId] ?? {};
    const byPrefix = (prefix: string) =>
      Object.entries(projectSubmissions)
        .filter(([k, v]) => k.startsWith(prefix) && String(v).trim())
        .map(([, v]) => String(v))
        .join('\n');
    const byKey = (key: string) => String(projectSubmissions[key] ?? '');

    const ideText = [
      ...(hexTelemetry?.brainstormChats ?? []),
      ...(hexTelemetry?.modelingMessages ?? []),
      ...(hexTelemetry?.engineeringMessages ?? []),
    ]
      .filter((m) => m.role === 'user')
      .map((m) => m.text)
      .join('\n');

    return [
      {
        id: 'mech',
        label: '机械理解',
        text: `${byPrefix('2.1.')}\n${byPrefix('2.2.')}\n${byPrefix('2.3.')}\n${byKey('2.4.pwm_task')}`,
      },
      { id: 'expr', label: '工程表达', text: `${byKey('2.4.sop_task') || byKey('2.5.sop_task')}` },
      { id: 'code', label: '编程思维', text: `${byPrefix('1.2.')}\n${ideText}` },
      { id: 'reflect', label: '复盘反思', text: `${byPrefix('1.1.')}\n${byPrefix('1.3.')}` },
      { id: 'collab', label: '协作沟通', text: `${byPrefix('1.4.')}` },
    ].map((d) => {
      const rawLevel = soloLevelFromText(d.text);
      const simulatedBaseline: Record<string, number> = {
        mech: 3,
        expr: 3,
        code: 3,
        reflect: 2,
        collab: 2,
      };
      const level = Math.max(rawLevel, simulatedBaseline[d.id] ?? 2);
      return { ...d, level, labelText: SOLO_LABELS[level] };
    });
  }, [submissionsStore, hexProjectId, hexTelemetry]);

  const avgSoloLevel = useMemo(() => {
    return Math.max(0, Math.min(4, Math.round(dims.reduce((s, d) => s + d.level, 0) / Math.max(1, dims.length))));
  }, [dims]);
  const simulatedStreakDays = 10;
  const badgeUnlocked: Record<string, boolean> = {
    starter: user.points > 0,
    project: user.projectsCompleted >= 1,
    streak10: simulatedStreakDays >= 10,
    breakthrough: avgSoloLevel >= 3 || hexIdePercent >= 60,
  };
  const levelBadges = Array.from({ length: 10 }, (_, idx) => {
    const level = idx + 1;
    const effectTier =
      level >= 10 ? 'crown' :
      level >= 9 ? 'legend' :
      level >= 7 ? 'epic' :
      level >= 5 ? 'rare' :
      level >= 3 ? 'enhanced' :
      'base';
    const icon =
      level >= 10 ? 'crown' :
      level >= 8 ? 'diamond' :
      level >= 6 ? 'auto_awesome' :
      level >= 4 ? 'military_tech' :
      'stars';
    return {
      level,
      unlocked: level <= currentLevel,
      effectTier,
      icon,
    };
  });

  const levelTheme = (level: number) => {
    if (level <= 2) {
      return {
        title: '青铜',
        shell: 'from-amber-100 via-orange-300 to-orange-600',
        core: 'from-orange-100 via-orange-300 to-orange-700',
        wing: 'from-orange-200 to-orange-500',
        glow: 'shadow-[0_8px_16px_rgba(234,88,12,0.35)]',
      };
    }
    if (level <= 4) {
      return {
        title: '白银',
        shell: 'from-slate-100 via-slate-300 to-indigo-300',
        core: 'from-slate-50 via-slate-200 to-indigo-400',
        wing: 'from-slate-200 to-indigo-300',
        glow: 'shadow-[0_8px_16px_rgba(99,102,241,0.25)]',
      };
    }
    if (level <= 6) {
      return {
        title: '黄金',
        shell: 'from-yellow-100 via-amber-300 to-yellow-600',
        core: 'from-yellow-50 via-amber-300 to-amber-700',
        wing: 'from-amber-200 to-yellow-500',
        glow: 'shadow-[0_10px_20px_rgba(245,158,11,0.4)]',
      };
    }
    if (level <= 8) {
      return {
        title: '紫晶',
        shell: 'from-fuchsia-100 via-violet-300 to-purple-600',
        core: 'from-fuchsia-50 via-violet-300 to-purple-700',
        wing: 'from-violet-200 to-purple-500',
        glow: 'shadow-[0_10px_20px_rgba(147,51,234,0.42)]',
      };
    }
    if (level === 9) {
      return {
        title: '钻石',
        shell: 'from-cyan-100 via-blue-200 to-indigo-500',
        core: 'from-cyan-50 via-blue-200 to-blue-600',
        wing: 'from-cyan-200 to-indigo-400',
        glow: 'shadow-[0_10px_20px_rgba(59,130,246,0.46)]',
      };
    }
    return {
      title: '王冠',
      shell: 'from-yellow-100 via-pink-200 to-fuchsia-500',
      core: 'from-yellow-50 via-amber-300 to-orange-600',
      wing: 'from-pink-200 to-fuchsia-500',
      glow: 'shadow-[0_0_22px_rgba(251,191,36,0.72)]',
    };
  };

  const dimThemes: Record<string, { icon: string; dot: string; bar: string; text: string }> = {
    mech: {
      icon: 'precision_manufacturing',
      dot: 'bg-cyan-500',
      bar: 'bg-cyan-500',
      text: 'text-cyan-700',
    },
    expr: {
      icon: 'edit_note',
      dot: 'bg-violet-500',
      bar: 'bg-violet-500',
      text: 'text-violet-700',
    },
    code: {
      icon: 'code',
      dot: 'bg-blue-500',
      bar: 'bg-blue-500',
      text: 'text-blue-700',
    },
    reflect: {
      icon: 'history_edu',
      dot: 'bg-emerald-500',
      bar: 'bg-emerald-500',
      text: 'text-emerald-700',
    },
    collab: {
      icon: 'groups',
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

  const weeklyRhythmPercent = clampPercent((completedWeeks.length / 4) * 100);
  const teacherClassSeeds = [
    { name: '七年级 AI 创客 1 班', grade: '七年级', focus: '六足机器人', capacity: 28, accountPrefix: 'AIKE-7A', schedule: '周二 16:10-17:40' },
    { name: '未来设计实验班', grade: '八年级', focus: '未来校园设计师', capacity: 32, accountPrefix: 'AIKE-8D', schedule: '周三 18:30-20:00' },
    { name: '智能工程进阶班', grade: '九年级', focus: '智能温室大棚', capacity: 24, accountPrefix: 'AIKE-9E', schedule: '周六 09:30-11:30' },
  ] as const;
  const teacherStudentSeeds = [
    { name: '林若溪', className: '七年级 AI 创客 1 班', grade: '七年级', projectTitle: '六足机器人', lessonDelta: 18, ideDelta: 16, soloDelta: 1, lastActiveMinutes: 8 },
    { name: '周承安', className: '七年级 AI 创客 1 班', grade: '七年级', projectTitle: '六足机器人', lessonDelta: 10, ideDelta: 8, soloDelta: 0, lastActiveMinutes: 35 },
    { name: '陈语棠', className: '七年级 AI 创客 1 班', grade: '七年级', projectTitle: '六足机器人', lessonDelta: -4, ideDelta: -6, soloDelta: -1, lastActiveMinutes: 160 },
    { name: '沈知远', className: '七年级 AI 创客 1 班', grade: '七年级', projectTitle: '六足机器人', lessonDelta: 6, ideDelta: 4, soloDelta: 0, lastActiveMinutes: 420 },
    { name: '顾星河', className: '未来设计实验班', grade: '八年级', projectTitle: '未来校园设计师', lessonDelta: 14, ideDelta: 10, soloDelta: 1, lastActiveMinutes: 14 },
    { name: '许今禾', className: '未来设计实验班', grade: '八年级', projectTitle: '未来校园设计师', lessonDelta: 5, ideDelta: 2, soloDelta: 0, lastActiveMinutes: 75 },
    { name: '唐可宁', className: '未来设计实验班', grade: '八年级', projectTitle: '未来校园设计师', lessonDelta: -6, ideDelta: -3, soloDelta: -1, lastActiveMinutes: 540 },
    { name: '邱柏言', className: '未来设计实验班', grade: '八年级', projectTitle: '未来校园设计师', lessonDelta: 9, ideDelta: 6, soloDelta: 0, lastActiveMinutes: 180 },
    { name: '魏以衡', className: '智能工程进阶班', grade: '九年级', projectTitle: '智能温室大棚', lessonDelta: 20, ideDelta: 14, soloDelta: 1, lastActiveMinutes: 22 },
    { name: '姜念初', className: '智能工程进阶班', grade: '九年级', projectTitle: '智能温室大棚', lessonDelta: 8, ideDelta: 10, soloDelta: 0, lastActiveMinutes: 55 },
    { name: '宋沐川', className: '智能工程进阶班', grade: '九年级', projectTitle: '智能温室大棚', lessonDelta: -10, ideDelta: -12, soloDelta: -1, lastActiveMinutes: 960 },
    { name: '程叙白', className: '智能工程进阶班', grade: '九年级', projectTitle: '智能温室大棚', lessonDelta: 4, ideDelta: 1, soloDelta: 0, lastActiveMinutes: 260 },
  ] as const;
  const teacherLessonBaseline = Math.max(hexLessonPercent, 36);
  const teacherIdeBaseline = Math.max(hexIdePercent, 32);
  const teacherSoloBaseline = Math.max(avgSoloLevel, 2);
  const teacherStudents: TeacherStudentRecord[] = teacherStudentSeeds.map((seed, index) => {
    const lessonProgress = clampPercent(teacherLessonBaseline + seed.lessonDelta);
    const ideProgress = clampPercent(teacherIdeBaseline + seed.ideDelta);
    const overallProgress = clampPercent(lessonProgress * 0.58 + ideProgress * 0.42);
    const soloLevel = clampSoloLevel(teacherSoloBaseline + seed.soloDelta);
    const ideStageLabel =
      ideProgress >= 76 ? '模拟运行' :
      ideProgress >= 52 ? '工程核心' :
      ideProgress >= 28 ? '外观造型' :
      '头脑风暴';
    const status: TeacherStudentRecord['status'] =
      overallProgress >= 72 ? '稳定推进' :
      overallProgress >= 48 ? '需关注' :
      '重点跟进';
    const lastActiveLabel =
      seed.lastActiveMinutes < 60 ? `${seed.lastActiveMinutes} 分钟前` :
      seed.lastActiveMinutes < 1440 ? `${Math.floor(seed.lastActiveMinutes / 60)} 小时前` :
      '1 天前';

    return {
      name: seed.name,
      studentId: `${seed.className.includes('七年级') ? 'G7' : seed.className.includes('八年级') ? 'G8' : 'G9'}-${100 + index}`,
      className: seed.className,
      grade: seed.grade,
      projectTitle: seed.projectTitle,
      lessonProgress,
      ideProgress,
      overallProgress,
      ideStageLabel,
      soloLevel,
      lastActiveLabel,
      isActiveToday: seed.lastActiveMinutes < 720,
      status,
    };
  });
  const teacherClasses = teacherClassSeeds.map((seed) => {
    const students = teacherStudents.filter((student) => student.className === seed.name);
    const studentCount = students.length;
    const avgLessonProgress = clampPercent(students.reduce((sum, student) => sum + student.lessonProgress, 0) / Math.max(1, studentCount));
    const avgIdeProgress = clampPercent(students.reduce((sum, student) => sum + student.ideProgress, 0) / Math.max(1, studentCount));
    const avgOverallProgress = clampPercent(students.reduce((sum, student) => sum + student.overallProgress, 0) / Math.max(1, studentCount));
    const activeStudents = students.filter((student) => student.isActiveToday).length;
    const alerts = students.filter((student) => student.status !== '稳定推进').length;

    return {
      ...seed,
      studentCount,
      avgLessonProgress,
      avgIdeProgress,
      avgOverallProgress,
      activeStudents,
      alerts,
      pendingAccounts: Math.max(0, seed.capacity - studentCount),
    };
  });
  const totalTeacherStudents = teacherStudents.length;
  const teacherAvgSoloLevel = clampSoloLevel(
    teacherStudents.reduce((sum, student) => sum + student.soloLevel, 0) / Math.max(1, totalTeacherStudents)
  );
  const teacherSummary = {
    classCount: teacherClasses.length,
    studentCount: totalTeacherStudents,
    activeToday: teacherStudents.filter((student) => student.isActiveToday).length,
    avgProgress: clampPercent(teacherClasses.reduce((sum, classItem) => sum + classItem.avgOverallProgress, 0) / Math.max(1, teacherClasses.length)),
    pendingAccounts: teacherClasses.reduce((sum, classItem) => sum + classItem.pendingAccounts, 0),
    focusStudents: teacherStudents.filter((student) => student.status !== '稳定推进').length,
  };
  const teacherStageDistribution = ['头脑风暴', '外观造型', '工程核心', '模拟运行'].map((label) => {
    const count = teacherStudents.filter((student) => student.ideStageLabel === label).length;
    return {
      label,
      count,
      percent: clampPercent((count / Math.max(1, totalTeacherStudents)) * 100),
    };
  });
  const teacherSoloDistribution = SOLO_LABELS.map((label, level) => {
    const count = teacherStudents.filter((student) => student.soloLevel === level).length;
    return {
      label,
      level,
      count,
      percent: clampPercent((count / Math.max(1, totalTeacherStudents)) * 100),
    };
  });
  const focusStudents = teacherStudents
    .filter((student) => student.status !== '稳定推进')
    .sort((a, b) => a.overallProgress - b.overallProgress)
    .slice(0, 4);
  const teacherWorkspaceTitle =
    teacherWorkspace === 'classes' ? '建班工作台' :
    teacherWorkspace === 'accounts' ? '批量账号申请' :
    '班级数据分析';
  const teacherWorkspaceDesc =
    teacherWorkspace === 'classes'
      ? '先配置班级，再把课程与名额一次性规划好。'
      : teacherWorkspace === 'accounts'
        ? '一键整理批量开通模板，直接提交给管理员或运营同学。'
        : '按班级、阶段和 SOLO 层级查看总体教学进展。';
  const bulkAccountTemplate = [
    '班级名称,年级,课程方向,计划人数,账号前缀,默认密码',
    ...teacherClasses.map((classItem) =>
      `${classItem.name},${classItem.grade},${classItem.focus},${classItem.capacity},${classItem.accountPrefix},Aike@2026`
    ),
  ].join('\n');
  const teacherReportExportText = [
    `教师：${user.name}`,
    `部门：${user.teacherProfile?.department || 'Aike 教学中心'}`,
    `职称：${user.teacherProfile?.title || '课程导师'}`,
    `班级数：${teacherSummary.classCount}`,
    `已开通学生：${teacherSummary.studentCount}`,
    `今日活跃：${teacherSummary.activeToday}`,
    `平均学习进度：${teacherSummary.avgProgress}%`,
    `待申请账号：${teacherSummary.pendingAccounts}`,
    '',
    '班级进度概览：',
    ...teacherClasses.map((classItem) =>
      `- ${classItem.name}｜课程 ${classItem.focus}｜完课 ${classItem.avgLessonProgress}%｜IDE ${classItem.avgIdeProgress}%｜活跃 ${classItem.activeStudents}/${classItem.studentCount}`
    ),
  ].join('\n');
  const filteredTeacherStudents = teacherStudents.filter((student) => {
    const keyword = teacherSearch.trim().toLowerCase();
    if (!keyword) return true;
    return [student.name, student.studentId, student.className, student.projectTitle]
      .join(' ')
      .toLowerCase()
      .includes(keyword);
  });
  const handleCopyBulkTemplate = async () => {
    try {
      await navigator.clipboard.writeText(bulkAccountTemplate);
      setTeacherActionNote('批量账号模板已复制，可直接提交给管理员。');
    } catch (error) {
      console.error('复制批量账号模板失败:', error);
      setTeacherActionNote('浏览器未完成复制，请手动复制面板中的模板内容。');
    }
  };
  const handleExportTeacherReport = () => {
    const blob = new Blob([teacherReportExportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `班级管理仪表盘-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setTeacherActionNote('班级周报已导出到本地，可直接发送给教务。');
  };

  if (user.role === UserRole.TEACHER) {
    return (
      <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth h-full">
        <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <AikeGradientTitle title="班级管理仪表盘" />
            <p className="mt-3 text-sm text-slate-600">
              面向老师的班级运营主页，支持创建班级、批量申请账号、实时查看学生进度，并保留 SOLO 评估体系理论入口。
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setTeacherWorkspace('classes')}
              className={`rounded-2xl px-4 py-3 text-sm font-black transition-all ${
                teacherWorkspace === 'classes'
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-primary/40 hover:text-primary'
              }`}
            >
              创建班级
            </button>
            <button
              type="button"
              onClick={() => setTeacherWorkspace('accounts')}
              className={`rounded-2xl px-4 py-3 text-sm font-black transition-all ${
                teacherWorkspace === 'accounts'
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-primary/40 hover:text-primary'
              }`}
            >
              批量申请账号
            </button>
            <button
              type="button"
              onClick={() => setTeacherWorkspace('insights')}
              className={`rounded-2xl px-4 py-3 text-sm font-black transition-all ${
                teacherWorkspace === 'insights'
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-primary/40 hover:text-primary'
              }`}
            >
              总体进度分析
            </button>
          </div>
        </header>

        {teacherActionNote ? (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {teacherActionNote}
          </div>
        ) : null}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pb-10">
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="xl:col-span-7 rounded-[32px] border border-slate-100 bg-[radial-gradient(circle_at_top_left,_rgba(20,184,166,0.18),transparent_36%),linear-gradient(135deg,#ffffff_0%,#f0fdfa_48%,#ecfeff_100%)] p-6 shadow-soft"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex items-start gap-4">
                <div
                  className="size-20 rounded-3xl border-4 border-white bg-cover bg-center shadow-lg"
                  style={{ backgroundImage: `url('${user.avatar}')` }}
                />
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-black text-primary shadow-sm">
                    <span className="material-symbols-outlined text-[16px]">school</span>
                    {roleLabel}
                  </div>
                  <h2 className="mt-3 text-2xl font-black text-slate-900">{user.name}</h2>
                  <p className="mt-1 text-sm font-semibold text-slate-600">
                    {user.teacherProfile?.title || '课程导师'} · {user.teacherProfile?.department || 'Aike 教学中心'}
                  </p>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                    {user.teacherProfile?.bio || '围绕项目制学习开展班级教学、学习诊断与课程运营，把课堂推进节奏和学生进步轨迹集中放到一个页面里。'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 lg:max-w-xs lg:justify-end">
                {(user.teacherProfile?.specialties?.length ? user.teacherProfile.specialties : ['项目制学习', 'AI 教学设计', '班级诊断']).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-primary/15 bg-white/90 px-3 py-1 text-xs font-bold text-primary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-white/80 bg-white/90 p-4 shadow-sm">
                <div className="text-xs font-black text-slate-500">班级排课</div>
                <div className="mt-2 text-2xl font-black text-slate-900">{teacherSummary.classCount}</div>
                <div className="mt-1 text-sm text-slate-600">当前已配置 {teacherSummary.classCount} 个教学班</div>
              </div>
              <div className="rounded-2xl border border-white/80 bg-white/90 p-4 shadow-sm">
                <div className="text-xs font-black text-slate-500">账号准备</div>
                <div className="mt-2 text-2xl font-black text-slate-900">{teacherSummary.pendingAccounts}</div>
                <div className="mt-1 text-sm text-slate-600">还可继续为新班级批量申请账号</div>
              </div>
              <div className="rounded-2xl border border-white/80 bg-white/90 p-4 shadow-sm">
                <div className="text-xs font-black text-slate-500">课堂节奏</div>
                <div className="mt-2 text-2xl font-black text-slate-900">{weeklyRhythmPercent}%</div>
                <div className="mt-1 text-sm text-slate-600">按四周节奏估算的当前推进水平</div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setTeacherWorkspace('accounts');
                  setTeacherActionNote('已切换到批量账号申请面板，可以直接复制模板。');
                }}
                className="rounded-2xl bg-primary px-5 py-3 text-sm font-black text-white shadow-lg shadow-primary/25 hover:bg-primary-dark transition-colors"
              >
                立即申请批量账号
              </button>
              <button
                type="button"
                onClick={() => {
                  setTeacherWorkspace('classes');
                  setTeacherActionNote('建班参数已就绪，建议先完成班级创建再进行账号开通。');
                }}
                className="rounded-2xl border border-primary/20 bg-white px-5 py-3 text-sm font-black text-primary hover:border-primary/40 transition-colors"
              >
                配置新班级
              </button>
              {setView ? (
                <button
                  type="button"
                  onClick={() => setView('course_creator')}
                  className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-700 hover:border-primary/30 hover:text-primary transition-colors"
                >
                  进入 Aike 教研中心
                </button>
              ) : null}
            </div>
          </motion.section>

          <section className="xl:col-span-5 rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">{teacherWorkspaceTitle}</h3>
                <p className="mt-1 text-sm text-slate-500">{teacherWorkspaceDesc}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-3 py-2 text-xs font-black text-slate-500">
                实时更新
              </div>
            </div>

            {teacherWorkspace === 'classes' ? (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
                    班级名称
                    <input
                      defaultValue={`${user.teacherProfile?.department || 'Aike'}春季创新班`}
                      className="mt-2 w-full bg-transparent text-sm font-bold text-slate-900 outline-none"
                    />
                  </label>
                  <label className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
                    年级学段
                    <input defaultValue="七至九年级混合班" className="mt-2 w-full bg-transparent text-sm font-bold text-slate-900 outline-none" />
                  </label>
                  <label className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
                    课程方向
                    <input defaultValue="六足机器人 + 未来校园设计师" className="mt-2 w-full bg-transparent text-sm font-bold text-slate-900 outline-none" />
                  </label>
                  <label className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
                    计划人数
                    <input defaultValue="30" className="mt-2 w-full bg-transparent text-sm font-bold text-slate-900 outline-none" />
                  </label>
                </div>

                <div className="rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-4 text-sm leading-6 text-slate-600">
                  当前建议：建班后优先绑定 1 个核心项目和 1 个延展项目，便于老师在课堂中分层推进。
                </div>

                <button
                  type="button"
                  onClick={() => setTeacherActionNote('建班方案已生成，可继续为该班级批量申请学生账号。')}
                  className="w-full rounded-2xl bg-primary px-4 py-3 text-sm font-black text-white shadow-lg shadow-primary/20 hover:bg-primary-dark transition-colors"
                >
                  生成建班方案
                </button>

                <div className="grid gap-3">
                  {teacherClasses.map((classItem) => (
                    <div key={classItem.name} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-black text-slate-900">{classItem.name}</div>
                          <div className="mt-1 text-xs text-slate-500">{classItem.focus} · {classItem.schedule}</div>
                        </div>
                        <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">
                          {classItem.studentCount}/{classItem.capacity}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {teacherWorkspace === 'accounts' ? (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-slate-50 p-4 text-center">
                    <div className="text-xs font-black text-slate-500">待开通</div>
                    <div className="mt-2 text-2xl font-black text-slate-900">{teacherSummary.pendingAccounts}</div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4 text-center">
                    <div className="text-xs font-black text-slate-500">已建班级</div>
                    <div className="mt-2 text-2xl font-black text-slate-900">{teacherSummary.classCount}</div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4 text-center">
                    <div className="text-xs font-black text-slate-500">默认密码</div>
                    <div className="mt-2 text-lg font-black text-slate-900">Aike@2026</div>
                  </div>
                </div>

                <textarea
                  readOnly
                  value={bulkAccountTemplate}
                  className="h-48 w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700 outline-none"
                />

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopyBulkTemplate}
                    className="rounded-2xl bg-primary px-4 py-3 text-sm font-black text-white shadow-lg shadow-primary/20 hover:bg-primary-dark transition-colors"
                  >
                    复制账号模板
                  </button>
                  <button
                    type="button"
                    onClick={handleExportTeacherReport}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 hover:border-primary/30 hover:text-primary transition-colors"
                  >
                    导出班级周报
                  </button>
                </div>
              </div>
            ) : null}

            {teacherWorkspace === 'insights' ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="text-sm font-black text-slate-900">总体分析结论</div>
                  <div className="mt-3 space-y-3 text-sm leading-6 text-slate-600">
                    <p>当前三个班级平均学习进度为 {teacherSummary.avgProgress}%，其中今日活跃学生 {teacherSummary.activeToday} 人。</p>
                    <p>需要重点跟进的学生共有 {teacherSummary.focusStudents} 人，建议优先关注完课率和 IDE 进度同时偏低的同学。</p>
                    <p>班级平均 SOLO 水平处于 {SOLO_LABELS[teacherAvgSoloLevel]}，适合在课堂复盘中增加“因果解释”和“迁移应用”提问。</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {teacherClasses.map((classItem) => (
                    <div key={classItem.name} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm font-black text-slate-900">{classItem.name}</div>
                        <div className="text-xs font-bold text-primary">{classItem.avgOverallProgress}%</div>
                      </div>
                      <div className="mt-3 h-2 rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green" style={{ width: `${classItem.avgOverallProgress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleExportTeacherReport}
                  className="w-full rounded-2xl bg-primary px-4 py-3 text-sm font-black text-white shadow-lg shadow-primary/20 hover:bg-primary-dark transition-colors"
                >
                  导出总体分析报告
                </button>
              </div>
            ) : null}
          </section>

          <section className="xl:col-span-12 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              { icon: 'groups', label: '班级总数', value: teacherSummary.classCount, hint: '当前教学班' },
              { icon: 'badge', label: '已开通学生', value: teacherSummary.studentCount, hint: '可继续扩容' },
              { icon: 'bolt', label: '今日活跃', value: teacherSummary.activeToday, hint: '最近 12 小时' },
              { icon: 'monitoring', label: '平均学习进度', value: `${teacherSummary.avgProgress}%`, hint: '课程 + IDE 综合' },
            ].map((item) => (
              <div key={item.label} className="rounded-[28px] border border-slate-100 bg-white p-5 shadow-soft">
                <div className="flex items-center justify-between">
                  <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                    <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                  </div>
                  <div className="text-xs font-black text-slate-400">{item.hint}</div>
                </div>
                <div className="mt-5 text-sm font-black text-slate-500">{item.label}</div>
                <div className="mt-2 text-3xl font-black text-slate-900">{item.value}</div>
              </div>
            ))}
          </section>

          <section className="xl:col-span-7 rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">班级实时进度</h3>
                <p className="mt-1 text-sm text-slate-500">按班级查看课程、IDE 与预警状态，帮助老师快速掌握教学节奏。</p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-3 py-2 text-xs font-black text-slate-500">
                平均 SOLO：{SOLO_LABELS[teacherAvgSoloLevel]}
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {teacherClasses.map((classItem) => (
                <div key={classItem.name} className="rounded-[28px] border border-slate-200 p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="text-lg font-black text-slate-900">{classItem.name}</div>
                      <div className="mt-1 text-sm text-slate-500">{classItem.grade} · 主项目 {classItem.focus} · {classItem.schedule}</div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">
                        活跃 {classItem.activeStudents}/{classItem.studentCount}
                      </span>
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">
                        待申请 {classItem.pendingAccounts}
                      </span>
                      <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-black text-rose-700">
                        预警 {classItem.alerts}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {[
                      { label: '课程完课率', value: classItem.avgLessonProgress, tone: 'from-cyan-500 to-sky-500' },
                      { label: 'IDE 进度', value: classItem.avgIdeProgress, tone: 'from-primary to-[#15bfb7]' },
                      { label: '综合推进', value: classItem.avgOverallProgress, tone: 'from-emerald-500 to-teal-500' },
                    ].map((metric) => (
                      <div key={metric.label} className="rounded-2xl bg-slate-50 p-4">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-bold text-slate-600">{metric.label}</div>
                          <div className="text-sm font-black text-slate-900">{metric.value}%</div>
                        </div>
                        <div className="mt-3 h-2 rounded-full bg-white">
                          <div className={`h-full rounded-full bg-gradient-to-r ${metric.tone}`} style={{ width: `${metric.value}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="xl:col-span-5 rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
            <h3 className="text-lg font-black text-slate-900">总体学习分析</h3>
            <p className="mt-1 text-sm text-slate-500">看清全班当前集中在哪个阶段，以及哪门项目最需要老师介入。</p>

            <div className="mt-5">
              <div className="text-sm font-black text-slate-900">IDE 阶段分布</div>
              <div className="mt-3 space-y-3">
                {teacherStageDistribution.map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-600">{item.label}</span>
                      <span className="font-black text-slate-900">{item.count} 人</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green" style={{ width: `${item.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <div className="text-sm font-black text-slate-900">课程推进热度</div>
              <div className="mt-3 space-y-3">
                {teacherClasses.map((classItem) => (
                  <div key={classItem.focus} className="rounded-2xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-slate-700">{classItem.focus}</span>
                      <span className="text-sm font-black text-slate-900">{classItem.avgOverallProgress}%</span>
                    </div>
                    <div className="mt-2 text-xs text-slate-500">{classItem.name}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-[28px] border border-dashed border-primary/30 bg-primary/5 p-4">
              <div className="text-sm font-black text-slate-900">教学提醒</div>
              <div className="mt-2 text-sm leading-6 text-slate-600">
                建议优先处理 <span className="font-black text-primary">{teacherSummary.focusStudents}</span> 名进度偏慢学生，
                先补足完课率，再推进 IDE 阶段任务，整体提升会更稳定。
              </div>
            </div>
          </section>

          <section className="xl:col-span-8 rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900">学生学习进度追踪</h3>
                <p className="mt-1 text-sm text-slate-500">支持按姓名、学号、班级或项目名称快速筛选。</p>
              </div>
              <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                <span className="material-symbols-outlined text-[18px]">search</span>
                <input
                  value={teacherSearch}
                  onChange={(event) => setTeacherSearch(event.target.value)}
                  placeholder="搜索学生 / 学号 / 班级 / 项目"
                  className="w-64 max-w-full bg-transparent text-sm font-semibold text-slate-900 outline-none"
                />
              </label>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                    <th className="px-3 py-3">学生</th>
                    <th className="px-3 py-3">班级</th>
                    <th className="px-3 py-3">项目</th>
                    <th className="px-3 py-3">课程进度</th>
                    <th className="px-3 py-3">IDE 阶段</th>
                    <th className="px-3 py-3">SOLO</th>
                    <th className="px-3 py-3">最近活跃</th>
                    <th className="px-3 py-3">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTeacherStudents.map((student) => (
                    <tr key={student.studentId} className="border-b border-slate-100 last:border-0">
                      <td className="px-3 py-4">
                        <div className="font-black text-slate-900">{student.name}</div>
                        <div className="mt-1 text-xs font-semibold text-slate-500">{student.studentId}</div>
                      </td>
                      <td className="px-3 py-4 text-sm font-semibold text-slate-700">{student.className}</td>
                      <td className="px-3 py-4 text-sm font-semibold text-slate-700">{student.projectTitle}</td>
                      <td className="px-3 py-4">
                        <div className="text-sm font-black text-slate-900">{student.lessonProgress}%</div>
                        <div className="mt-2 h-2 w-24 rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500" style={{ width: `${student.lessonProgress}%` }} />
                        </div>
                      </td>
                      <td className="px-3 py-4">
                        <div className="text-sm font-black text-slate-900">{student.ideStageLabel}</div>
                        <div className="mt-1 text-xs font-semibold text-slate-500">{student.ideProgress}%</div>
                      </td>
                      <td className="px-3 py-4 text-sm font-black text-primary">{SOLO_LABELS[student.soloLevel]}</td>
                      <td className="px-3 py-4 text-sm font-semibold text-slate-700">{student.lastActiveLabel}</td>
                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-black ${
                            student.status === '稳定推进'
                              ? 'bg-emerald-50 text-emerald-700'
                              : student.status === '需关注'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredTeacherStudents.length === 0 ? (
                <div className="py-10 text-center text-sm font-semibold text-slate-500">
                  暂无匹配结果，请换一个关键词试试。
                </div>
              ) : null}
            </div>
          </section>

          <section className="xl:col-span-4 rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
            <h3 className="text-lg font-black text-slate-900">重点跟进清单</h3>
            <p className="mt-1 text-sm text-slate-500">优先处理课程和 IDE 同时偏慢的学生。</p>

            <div className="mt-5 space-y-3">
              {focusStudents.map((student) => (
                <div key={student.studentId} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-black text-slate-900">{student.name}</div>
                      <div className="mt-1 text-xs font-semibold text-slate-500">{student.className}</div>
                    </div>
                    <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-black text-rose-700">{student.status}</span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-2xl bg-slate-50 p-3">
                      <div className="text-xs font-black text-slate-400">课程</div>
                      <div className="mt-1 font-black text-slate-900">{student.lessonProgress}%</div>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-3">
                      <div className="text-xs font-black text-slate-400">IDE</div>
                      <div className="mt-1 font-black text-slate-900">{student.ideProgress}%</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-[28px] border border-dashed border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              建议在每次课后优先联系这部分学生，安排补交记录、补做建模或工程任务，避免下一周继续掉队。
            </div>
          </section>

          <section className="xl:col-span-7 rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900">SOLO 评估体系理论</h3>
                <p className="mt-1 text-sm text-slate-500">老师端保留 SOLO 理论入口，同时给出班级整体认知层级分布。</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 px-3 py-2 text-xs font-black text-primary">
                  当前班级均值：{SOLO_LABELS[teacherAvgSoloLevel]}
                </div>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open_solo_theory'))}
                  className="rounded-2xl bg-primary px-5 py-3 text-sm font-black text-white shadow-lg shadow-primary/20 hover:bg-primary-dark transition-colors"
                >
                  SOLO分类理论
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-4">
              {teacherSoloDistribution.map((item) => (
                <div key={item.label} className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-black text-slate-900">{item.label}</div>
                      <div className="mt-1 text-xs font-semibold text-slate-500">L{item.level} 层级</div>
                    </div>
                    <div className="text-sm font-black text-slate-900">{item.count} 人</div>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-white">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green" style={{ width: `${item.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="xl:col-span-5 rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
            <h3 className="text-lg font-black text-slate-900">教师使用建议</h3>
            <p className="mt-1 text-sm text-slate-500">把 SOLO 理论直接用于课堂提问、复盘和分层反馈。</p>

            <div className="mt-5 space-y-3">
              {[
                '课中追问：让学生从“结论”继续补充“证据”和“因果关系”，帮助 L2 升到 L3。',
                '课后复盘：让学生把当前项目迁移到另一个生活场景，训练 L4 的抽象与推广能力。',
                '分层反馈：对进度偏慢的学生优先检查是否只停留在关键词堆叠，避免表层完成。 ',
              ].map((tip) => (
                <div key={tip} className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                  {tip}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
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

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth h-full">
        <header className="mb-8 flex items-center justify-between">
             <AikeGradientTitle title="评估仪表盘" />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-10">
            {/* Profile Summary */}
            <div className="lg:col-span-4 h-full bg-white rounded-3xl p-5 shadow-soft border border-slate-100 flex items-center gap-4">
	                <div className="relative flex-shrink-0">
	                    <div className="size-20 rounded-full bg-cover bg-center border-4 border-background-light shadow-md" style={{ backgroundImage: `url('${user.avatar}')` }}></div>
                    <div className="absolute -bottom-2 -right-2 bg-accent text-text-main text-xs font-bold px-3 py-1 rounded-full border-2 border-white shadow-sm">等级 Lv.3</div>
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
                            <span className="block text-lg font-bold text-primary">{user.projectsCompleted}</span>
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
                              <span className="block text-lg font-bold text-primary">{user.coursesEnrolled || 0}</span>
                              <span className="text-[10px] text-text-sub font-bold uppercase tracking-wider">选课</span>
                            </div>
                          </>
                        )}
                    </div>
                </div>
            </div>

            {/* Badges */}
            <div className="lg:col-span-8 h-full bg-white rounded-3xl p-6 shadow-soft border border-slate-100">
                <h3 className="text-lg font-bold text-text-main flex items-center gap-2 mb-4">
                    <span className="material-symbols-outlined text-accent text-xl">military_tech</span>
                    学习平台进度徽章
                </h3>
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-black text-slate-500 mb-2">平台成就徽章</div>
                    <div className="flex gap-4 flex-wrap">
                      {PLATFORM_BADGES.map((badge) => {
                        const unlocked = badgeUnlocked[badge.id];
                        return (
                          <motion.div
                            key={badge.id}
                            whileHover={unlocked ? { y: -3, scale: 1.04 } : undefined}
                            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                            className="flex flex-col items-center gap-1.5 group cursor-pointer w-24"
                          >
                            <div
                              className={`relative size-14 rounded-full p-[2px] transition-all duration-300 ${
                                unlocked
                                  ? 'bg-gradient-to-br from-amber-100 via-yellow-300 to-orange-500 shadow-[0_8px_16px_rgba(217,119,6,0.5)] group-hover:shadow-[0_0_24px_rgba(250,204,21,0.72)] before:absolute before:inset-0 before:bg-[linear-gradient(145deg,rgba(255,255,255,0.62),transparent_45%,rgba(120,53,15,0.35))]'
                                  : 'bg-gradient-to-br from-slate-300 to-slate-400 opacity-55'
                              }`}
                            >
                              <div
                                className={`relative size-full rounded-full border flex items-center justify-center ${
                                  unlocked
                                    ? 'border-amber-50 bg-gradient-to-b from-yellow-50 via-amber-300 to-amber-800 text-amber-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),inset_0_-2px_5px_rgba(120,53,15,0.48)]'
                                    : 'border-slate-200 bg-slate-200 text-slate-500'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[28px]">{badge.icon}</span>
                                {unlocked ? (
                                  <>
                                    <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-yellow-100 shadow-[0_0_10px_rgba(255,255,255,0.95)]" />
                                    <span className="absolute left-2 bottom-2 size-1 rounded-full bg-amber-50 animate-pulse" />
                                  </>
                                ) : null}
                              </div>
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
                      {levelBadges.map((item) => {
                        const theme = levelTheme(item.level);
                        return (
                          <motion.div
                            key={`lv-${item.level}`}
                            whileHover={item.unlocked ? { y: -3, scale: 1.08, rotate: item.level >= 9 ? 2 : 0 } : undefined}
                            className="flex flex-col items-center gap-1"
                          >
                            <div className="relative w-12 h-12">
                              {item.level >= 4 ? (
                                <>
                                  <span className={`absolute -left-2 top-3 w-3.5 h-5 bg-gradient-to-b ${item.unlocked ? theme.wing : 'from-slate-300 to-slate-400'} rounded-l-md [clip-path:polygon(100%_0,18%_22%,0_50%,18%_78%,100%_100%,72%_50%)] ${item.unlocked ? 'opacity-95' : 'opacity-45'}`} />
                                  <span className={`absolute -right-2 top-3 w-3.5 h-5 bg-gradient-to-b ${item.unlocked ? theme.wing : 'from-slate-300 to-slate-400'} rounded-r-md [clip-path:polygon(0_0,82%_22%,100%_50%,82%_78%,0_100%,28%_50%)] ${item.unlocked ? 'opacity-95' : 'opacity-45'}`} />
                                </>
                              ) : null}

                              <div
                                className={`absolute inset-0 bg-gradient-to-br ${item.unlocked ? theme.shell : 'from-slate-300 to-slate-400'} ${item.unlocked ? theme.glow : 'opacity-55'} [clip-path:polygon(25%_6%,75%_6%,96%_50%,75%_94%,25%_94%,4%_50%)]`}
                              />
                              <div
                                className={`absolute inset-[3px] border ${item.unlocked ? 'border-white/55' : 'border-slate-200'} bg-gradient-to-b ${item.unlocked ? theme.core : 'from-slate-200 to-slate-300'} [clip-path:polygon(25%_6%,75%_6%,96%_50%,75%_94%,25%_94%,4%_50%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.75),inset_0_-2px_5px_rgba(15,23,42,0.22)]`}
                              />
                              {item.unlocked ? <span className="absolute right-1.5 top-1 size-1.5 rounded-full bg-white/95 shadow-[0_0_10px_rgba(255,255,255,0.95)]" /> : null}

                              <div className={`absolute left-1/2 -bottom-1.5 -translate-x-1/2 size-5 rounded-full border ${item.unlocked ? 'border-white/65 bg-gradient-to-b from-white to-slate-200 text-slate-700' : 'border-slate-300 bg-slate-200 text-slate-500'} flex items-center justify-center text-[10px] font-black`}>
                                {item.level}
                              </div>

                              <span className={`absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 material-symbols-outlined text-[16px] ${item.unlocked ? 'text-white/90' : 'text-slate-500'}`}>
                                smart_toy
                              </span>
                              {item.effectTier === 'crown' && item.unlocked ? (
                                <span className="absolute left-1/2 -top-2 -translate-x-1/2 material-symbols-outlined text-[14px] text-yellow-100 drop-shadow-[0_0_6px_rgba(250,204,21,0.9)]">
                                  workspace_premium
                                </span>
                              ) : null}
                            </div>
                            <div className={`text-[9px] font-black ${item.unlocked ? 'text-slate-700' : 'text-slate-400'}`}>{`LV${item.level} ${theme.title}`}</div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </div>
            </div>

            {/* Ability Profile (Auto) */}
            <div className="lg:col-span-6 bg-white rounded-3xl p-8 shadow-soft border border-slate-100">
                 <div className="flex items-center justify-between gap-3 mb-4">
                   <h3 className="text-lg font-black text-text-main">五维能力画像（雷达图）</h3>
                   <div className="text-[11px] text-text-sub font-bold">课堂提交 + IDE 对话</div>
                 </div>
                 <div className="grid md:grid-cols-[280px,1fr] gap-6 items-center">
                   <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                     <svg viewBox={`0 0 ${radarSize} ${radarSize}`} className="w-full h-auto">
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
                       const t = dimThemes[d.id] ?? dimThemes.mech;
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

            <div className="lg:col-span-6 bg-white rounded-3xl p-8 shadow-soft border border-slate-100">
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
                  <div className="mb-4 rounded-xl bg-white border border-slate-200 p-3 overflow-x-auto">
                    <div className="text-[11px] text-slate-500 font-bold mb-2">SOLO思维层次金字塔（当前进度高亮）</div>
                    <svg viewBox="0 0 700 420" className="w-full min-w-[560px] h-auto">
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

            {/* Backend Ability Score Section - 后端能力评分系统（新增，不影响现有 SOLO 评分） */}
            <div className="lg:col-span-12">
                <AbilityScoreSection userId={user.id} currentProjectId={hexProjectId} />
            </div>

            {/* NEW: Active Projects Section */}
            <div className="lg:col-span-12 bg-white rounded-3xl p-8 shadow-soft border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-text-main flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-xl">folder_managed</span>
                        我的实战项目
                    </h3>
                    <button className="text-sm font-bold text-text-sub hover:text-primary transition-colors">查看全部</button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {activeProjects.map((project, i) => (
                        <motion.div 
                            key={project.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + i * 0.1 }}
                            whileHover={{ y: -5 }}
                            className="group bg-background-light border border-slate-100 rounded-2xl p-4 hover:bg-white hover:shadow-lg transition-all duration-300 cursor-pointer"
                        >
                            <div className="relative aspect-[4/3] rounded-xl overflow-hidden mb-4 shadow-sm">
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
                            
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-text-main text-base group-hover:text-primary transition-colors">{project.title}</h4>
                                <span className="bg-white px-2 py-1 rounded-md text-[10px] font-bold text-text-sub shadow-sm border border-slate-100">{project.progress}%</span>
                            </div>
                            
                            <p className="text-xs text-text-sub mb-4 line-clamp-1 font-medium">{project.desc}</p>
                            
                            {/* Segmented Progress Bar */}
                            <div className="flex flex-col gap-1.5">
                                <div className="flex gap-1 h-2 w-full">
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
                                <div className="flex justify-between px-1">
                                    {stages.map((stage, idx) => (
                                        <span key={idx} className="text-[10px] font-bold text-slate-300">{stage.label}</span>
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
