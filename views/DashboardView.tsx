import React, { useMemo } from 'react';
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

export const DashboardView: React.FC<{
  user: User;
  completedWeeks: WeekNumber[];
  progressStore: LearningProgressStore;
  ideStore: IDEProgressStore;
  submissionsStore: SubmissionsStore;
  setView?: (view: import('../types').ViewState) => void;
}> = ({ user, completedWeeks, progressStore, ideStore, submissionsStore, setView }) => {
  const currentLevel = 3;
  const stageIndex: Record<IDEStage, number> = {
    brainstorm: 0,
    modeling: 1,
    engineering: 2,
    simulation: 3,
  };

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

  const SOLO_LABELS = ['前结构', '单点结构', '多点结构', '关联结构', '拓展抽象'] as const;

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
             {user.role === '教师' && setView && (
               <button
                 onClick={() => setView('course_editor')}
                 className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors shadow-sm"
               >
                 <span className="material-symbols-outlined text-base">edit_note</span>
                 课程管理
               </button>
             )}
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
	                    <p className="text-text-sub text-xs mb-2">{user.role}</p>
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
