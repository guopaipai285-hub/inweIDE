import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Button } from '@/src/components/ui-elements';
import { 
  CheckCircle, Lock, Sparkles, Brush, Brain, Lightbulb, Users, UserCircle, 
  Edit, Dumbbell, BookOpen, FolderOpen, MapPin, Anchor, Construction, RefreshCw, CheckSquare,
  Star, Heart, Rocket, Ghost, Cloud, Sun, Moon, Coffee, Play
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { DEFAULT_LESSON_ID, readLearningProgress } from '@/src/lib/learningProgress';

export default function Dashboard() {
  const [learningProgress] = useState(() => readLearningProgress());
  const currentLessonNumber = useMemo(() => {
    const parsed = Number.parseInt(learningProgress.lessonId, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : Number.parseInt(DEFAULT_LESSON_ID, 10);
  }, [learningProgress.lessonId]);
  const progressPercent = Math.max(0, Math.min(100, Math.round((currentLessonNumber / 12) * 100)));
  const continueHref = `/lesson/${learningProgress.lessonId}?resume=1`;

  return (
    <div className="min-h-screen pb-32 canvas-grid relative overflow-hidden">
      {/* Floating Pencil Elements Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
        <motion.div 
          animate={{ x: [0, 10, 0], y: [0, 15, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-[5%] left-[5%] w-48 h-48"
        >
          <Brush className="w-full h-full text-primary/20" />
        </motion.div>
        <motion.div 
          animate={{ x: [0, -15, 0], y: [0, 10, 0], rotate: [0, -5, 0] }}
          transition={{ duration: 10, repeat: Infinity, delay: 2 }}
          className="absolute top-[30%] right-[5%] w-56 h-56"
        >
          <Edit className="w-full h-full text-secondary/20" />
        </motion.div>
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 10, 0] }}
          transition={{ duration: 12, repeat: Infinity, delay: 4 }}
          className="absolute bottom-[10%] left-[10%] w-40 h-40"
        >
          <Sparkles className="w-full h-full text-tertiary/20" />
        </motion.div>
      </div>

      <main className="px-6 py-16 space-y-16 max-w-5xl mx-auto relative z-10">

        {/* Active Project Card */}
        <section className="relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Card variant="sketchy" className="bg-white p-8 relative z-10 border-4 border-on-surface shadow-[8px_8px_0px_0px_rgba(31,41,55,1)]">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-4">
                  <span className="font-headline text-xs uppercase tracking-wider text-white font-black px-4 py-1.5 rounded-full bg-primary animate-wiggle">进行中的项目</span>
                  <Link to="/portfolio">
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 border-primary/20 hover:border-primary hover:bg-primary/5 transition-all group pop-on-hover">
                      <FolderOpen className="w-4 h-4 text-primary/60 group-hover:text-primary" />
                      <span className="text-xs font-bold text-on-surface-variant group-hover:text-primary">我的作品集</span>
                    </button>
                  </Link>
                </div>
                <div className="flex gap-2">
                  <Star className="text-primary-container w-8 h-8 fill-primary-container" />
                  <Heart className="text-tertiary-container w-8 h-8 fill-tertiary-container" />
                </div>
              </div>
              <h2 className="font-headline text-5xl font-black text-on-surface leading-none mb-4">火柴人故事版创作</h2>
              <p className="text-on-surface-variant text-xl mb-8 leading-tight font-sketchy">运用你的可视化思维，将抽象的想法转化为生动的火柴人故事，并制作成精美的折页书。</p>
              
              <div className="space-y-6">
                <div className="flex justify-between items-center text-sm font-headline font-bold text-on-surface-variant">
                  <span className="flex items-center gap-2">
                    <Rocket className="w-4 h-4 text-secondary" />
                    当前进度 (第 {currentLessonNumber} 节 / 共 12 节)
                  </span>
                  <span className="bg-secondary-container text-on-surface px-3 py-1 rounded-full">{progressPercent}%</span>
                </div>
                <div className="h-10 w-full border-4 border-on-surface rounded-2xl overflow-hidden p-1 bg-surface-container">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${progressPercent}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-primary-container border-2 border-on-surface rounded-xl relative overflow-hidden"
                  >
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, black 10px, black 20px)' }}></div>
                  </motion.div>
                </div>
              </div>
              
              <Link to={continueHref}>
                <Button className="mt-10 w-full py-8 text-3xl font-black rounded-3xl shadow-[0_8px_0_0_#C05050] hover:shadow-[0_4px_0_0_#C05050] hover:translate-y-1 active:shadow-none active:translate-y-2 transition-all">
                  <span>继续创作</span>
                  <Brush className="w-10 h-10" />
                </Button>
              </Link>
            </Card>
          </motion.div>
          
          <div className="absolute -top-16 -right-10 w-48 h-48 z-20 pointer-events-none transform -rotate-12 animate-wiggle">
            <img 
              src="https://lh3.googleusercontent.com/aida/ADBb0ughypILbbwz5pnpVPyZD86O_AGHwfO2PhbMhTONpgHk7zw9wDR9L2Lf3xh46_M4v59tw5OX1HrnVNK7TBla7KrIvG1g8GT5DKMk76_v5hJ6Sfc_o7WhWHU5nEAmB5O8Pf3me2EJYFp1exqol_CeNqWdaiJ1I5ECPY_Ji61HjPhfxU7a42VYCP9ACrQ3m_r-fAWX-jt8yjJEIFRpnqmMv-PQgX0l1vPwEnLatHot0wwW3QXd2s4Z-gWcCI8cQ6bQPHIoolvkuHlC" 
              alt="Sketch" 
              className="w-full h-full object-contain drop-shadow-2xl"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
            />
          </div>
        </section>

        {/* Mastered Skills */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <h3 className="font-headline text-4xl font-black px-4 py-2 marker-highlight-yellow inline-block -rotate-1">核心能力培养</h3>
            <Cloud className="text-secondary w-10 h-10 animate-bounce" />
          </div>
          <div className="flex flex-wrap gap-8">
            <SkillBadge icon={<Brain />} label="批判性思考" color="tertiary" rotation={-2} />
            <SkillBadge icon={<Lightbulb />} label="问题解决" color="secondary" rotation={2} />
            <SkillBadge icon={<Users />} label="沟通与协作" color="primary" rotation={-1} />
          </div>
        </section>

        {/* Milestones */}
        <section className="space-y-12">
          <div className="flex items-end justify-between">
            <div className="flex items-center gap-4">
              <h3 className="font-headline text-4xl font-black px-4 py-2 marker-highlight-blue inline-block rotate-1">学习计划 (12 课时)</h3>
              <Sun className="text-primary-container w-10 h-10" />
            </div>
            <span className="text-sm font-bold text-on-surface-variant/60 font-chinese-hand bg-white px-4 py-2 rounded-full border-2 border-dashed border-outline">点击课程开始学习</span>
          </div>
          <div className="relative pl-12 space-y-16">
            <div className="absolute left-[23px] top-4 bottom-4 w-3 bg-on-surface-variant/10 rounded-full" style={{ backgroundImage: 'repeating-linear-gradient(to bottom, #FF6B6B, #FF6B6B 10px, transparent 10px, transparent 30px)' }}></div>
            
            <Milestone id="1" title="01. 它？是怎么活的？" desc="探索混乱线条如何变身火柴人，掌握点线面基本功。" status="completed" icon={<Brush className="w-10 h-10" />} />
            <Milestone id="2" title="02. 人物设定" desc="重新观察自己，建立自我品牌，理解“人物设定”。" status="completed" icon={<UserCircle className="w-10 h-10" />} />
            <Milestone id="3" title="03. 你的名字" desc="利用网格本画出各种形状，为他人画像并建立连接。" status="completed" icon={<Edit className="w-10 h-10" />} />
            <Milestone id="4" title="04. 火柴人解析" desc="分解画法，观察奥运图标，动手摆放木头人。" status="completed" icon={<Dumbbell className="w-10 h-10" />} />
            <Milestone id="5" title="05. 视觉笔记" desc="看-观察-想象-展示，记录自己的一天。" status="active" icon={<BookOpen className="w-10 h-10" />} />
            
            {/* 06 to 12 Individual Milestones */}
            <Milestone id="6" title="06. 制作迷你折页书" desc="用视觉笔记将思维可视化" status="locked" icon={<Lock className="w-10 h-10" />} />
            <Milestone id="7" title="07. 从二维到三维（上）" desc="潜长透视学用平面绘画来表现空间人物游戏场景。" status="locked" icon={<Lock className="w-10 h-10" />} />
            <Milestone id="8" title="08. 从二维到三维（中）" desc="设计自己的理想房间，良好的照明、舒适的学习空间和休息区。" status="locked" icon={<Lock className="w-10 h-10" />} />
            <Milestone id="9" title="09. 从二维到三维（下）" desc="为空间注入灵魂，将人物设定的角色置入到你的空间中" status="locked" icon={<Lock className="w-10 h-10" />} />
            <Milestone id="10" title="10. 故事版基础" desc="如何讲好一个故事，创作分镜头。" status="locked" icon={<Lock className="w-10 h-10" />} />
            <Milestone id="11" title="11. 英雄之旅故事版" desc="莎士比亚三幕式，曲折的故事更动人。" status="locked" icon={<Lock className="w-10 h-10" />} />
            <Milestone id="12" title="12. 作品集制作" desc="制作一本精美的画册，展示你的成长经历。" status="locked" icon={<Lock className="w-10 h-10" />} />
          </div>
        </section>

        {/* WHERETO Map Integration */}
        <section className="space-y-16 pt-24 border-t-8 border-dashed border-outline-variant/20 relative">
          <div className="absolute top-0 right-0 -translate-y-1/2 opacity-20">
            <Ghost className="w-32 h-32" />
          </div>
          <div className="max-w-3xl space-y-6">
            <span className="bg-tertiary text-white px-6 py-2 rounded-full text-sm font-black uppercase tracking-widest shadow-lg inline-block animate-wiggle">框架映射</span>
            <h3 className="text-6xl font-black font-headline text-on-background tracking-tight leading-tight marker-highlight-green inline-block">WHERETO 学习<span className="text-primary italic">地图</span></h3>
            <p className="text-2xl text-on-surface-variant font-bold font-sketchy">可视化你的项目式学习（PBL）设计流程。每个阶段都代表了学生参与和深度理解的关键里程碑。</p>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
            <JourneyCard step="W" title="目标 (WHERE)" icon={<MapPin className="text-primary w-10 h-10" />} color="primary" desc="明确可视化目标，理解为什么要学习火柴人思维。" tasks={["核心问题映射", "可视化目标清单"]} rotation={-2} />
            <JourneyCard step="H" title="吸引 (HOOK)" icon={<Anchor className="text-secondary w-10 h-10" />} color="secondary" desc="激发好奇心，尝试用最简单的线条表达情感。" prompt="用 3 根线条画出一个正在大笑的火柴人。" rotation={2} className="mt-12" />
            <JourneyCard step="E" title="装备 (EQUIP)" icon={<Construction className="text-tertiary w-10 h-10" />} color="tertiary" desc="掌握点线面基本功，建立你的视觉工具箱。" tags={["点线面", "基本功"]} className="lg:translate-y-16" />
            <JourneyCard step="R" title="反思 (RETHINK)" icon={<RefreshCw className="text-primary w-10 h-10" />} color="primary" desc="重新观察自画像，迭代你的角色设定。" avatars={true} rotation={-2} className="lg:translate-x-16" />
            <JourneyCard step="E" title="评估 (EVALUATE)" icon={<CheckSquare className="text-secondary w-10 h-10" />} color="secondary" desc="对视觉笔记进行自评，确保逻辑清晰、表达传神。" progress={67} className="mt-20 md:mt-0" />
            <JourneyCard step="T/O" title="定制与组织 (TAILOR & ORGANIZE)" icon={<Brush className="text-tertiary w-10 h-10" />} color="tertiary" desc="针对不同场景应用火柴人，并组织最终的汇报展示。" placeholder="在此处添加你的汇报创意..." rotation={2} className="lg:translate-y-[-32px]" />
          </div>
        </section>

        {/* Mentor Note */}
        <section className="bg-primary-container p-12 rounded-[3rem] shadow-[12px_12px_0px_0px_rgba(31,41,55,1)] border-4 border-on-surface rotate-1 relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 opacity-10 group-hover:rotate-45 transition-transform duration-700">
            <Star className="w-40 h-40 fill-on-surface" />
          </div>
          <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
            <div className="w-32 h-32 flex-shrink-0 rotate-[-10deg] animate-wiggle">
              <StarIcon />
            </div>
            <div className="text-center md:text-left">
              <p className="font-chinese-hand text-4xl text-on-surface leading-tight">“火柴人不仅仅是画画，它是你思维的延伸。试着用最简单的线条表达最复杂的情感！”</p>
              <div className="flex items-center justify-center md:justify-start gap-4 mt-8">
                <div className="h-1 w-12 bg-on-surface/20 rounded-full"></div>
                <p className="font-headline font-black text-primary uppercase tracking-widest text-lg">导师寄语</p>
                <div className="h-1 w-12 bg-on-surface/20 rounded-full"></div>
              </div>
            </div>
          </div>
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-32 h-12 bg-white/60 border-2 border-on-surface rotate-[-2deg] opacity-70 rounded-lg"></div>
        </section>
      </main>
    </div>
  );
}

function SkillBadge({ icon, label, color, rotation }: any) {
  const colors: any = {
    primary: "border-primary bg-primary-container text-on-surface shadow-[4px_4px_0px_0px_rgba(31,41,55,1)]",
    secondary: "border-secondary bg-secondary-container text-on-surface shadow-[4px_4px_0px_0px_rgba(31,41,55,1)]",
    tertiary: "border-tertiary bg-tertiary-container text-on-surface shadow-[4px_4px_0px_0px_rgba(31,41,55,1)]",
  };
  return (
    <div className={cn("flex items-center gap-4 px-8 py-4 border-4 rounded-3xl transition-all hover:scale-110 hover:-rotate-2 cursor-default", colors[color])} style={{ transform: `rotate(${rotation}deg)` }}>
      <div className="w-8 h-8">
        {icon}
      </div>
      <span className="font-headline text-2xl font-black">{label}</span>
    </div>
  );
}

function Milestone({ id, title, desc, status, icon }: { id: string, title: string, desc: string, status: 'completed' | 'active' | 'locked', icon: React.ReactNode }) {
  const Content = (
    <div className={cn("relative group transition-all", status === 'locked' ? "opacity-50 grayscale" : "hover:scale-[1.05]")}>
      <div className={cn(
        "absolute -left-[35px] top-4 w-10 h-10 rounded-full border-4 border-on-surface z-10 flex items-center justify-center shadow-lg",
        status === 'completed' ? "bg-secondary-container" : status === 'active' ? "bg-primary-container animate-wiggle" : "bg-surface-container"
      )}>
        {status === 'completed' && <CheckCircle className="w-6 h-6 text-on-surface" />}
        {status === 'active' && <Play className="w-5 h-5 text-on-surface fill-on-surface" />}
        {status === 'locked' && <Lock className="w-5 h-5 text-on-surface/40" />}
      </div>
      <Card variant="sketchy" className={cn(
        "bg-white p-8 border-4 border-on-surface shadow-[6px_6px_0px_0px_rgba(31,41,55,1)]", 
        status === 'active' && "bg-primary/5 ring-4 ring-primary/20"
      )}>
        <div className="flex items-center gap-8">
          <div className="w-20 h-20 flex-shrink-0 border-4 border-dashed border-on-surface rounded-2xl flex items-center justify-center bg-surface-container-lowest group-hover:rotate-6 transition-transform">
            {icon}
          </div>
          <div className="flex-1">
            <h4 className="font-headline text-3xl font-black text-on-surface leading-tight">{title}</h4>
            <p className="text-lg font-handwritten text-on-surface-variant mt-2 italic leading-tight">{desc}</p>
          </div>
          {status === 'completed' && <div className="bg-secondary-container p-3 rounded-full border-2 border-on-surface"><CheckCircle className="text-on-surface w-8 h-8" /></div>}
          {status === 'active' && <span className="text-sm font-headline font-black text-white uppercase bg-primary px-4 py-2 rounded-xl border-2 border-on-surface shadow-[4px_4px_0px_0px_rgba(31,41,55,1)]">进行中</span>}
        </div>
      </Card>
    </div>
  );

  return (
    <Link to={`/lesson/${id}`}>
      {Content}
    </Link>
  );
}

function JourneyCard({ step, title, icon, color, desc, tasks, prompt, tags, avatars, progress, placeholder, rotation, className }: any) {
  const colorMap: any = {
    primary: 'border-primary shadow-[6px_6px_0px_0px_rgba(31,41,55,1)]',
    secondary: 'border-secondary shadow-[6px_6px_0px_0px_rgba(31,41,55,1)]',
    tertiary: 'border-tertiary shadow-[6px_6px_0px_0px_rgba(31,41,55,1)]',
  };

  return (
    <div className={cn("relative group", className)}>
      <div className={cn(
        "absolute -top-8 -left-8 w-16 h-16 rounded-full border-4 border-on-surface flex items-center justify-center font-black text-2xl z-10 shadow-xl",
        color === 'primary' ? "bg-primary-container text-on-surface" : 
        color === 'secondary' ? "bg-secondary-container text-on-surface" : 
        "bg-tertiary-container text-on-surface"
      )} style={{ transform: `rotate(${rotation * 10}deg)` }}>
        {step}
      </div>
      <Card variant="sketchy" rotation={rotation} className={cn("p-10 border-4 bg-white", colorMap[color])}>
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-surface-container rounded-2xl border-2 border-on-surface">
            {icon}
          </div>
          <h3 className="text-2xl font-black font-headline uppercase tracking-tight leading-none">{title}</h3>
        </div>
        <p className="text-on-surface-variant text-lg font-medium leading-relaxed mb-8">{desc}</p>
        
        {tasks && (
          <div className="space-y-4">
            {tasks.map((t: string) => (
              <div key={t} className="flex items-start gap-3 text-sm font-bold text-secondary">
                <div className="mt-1"><CheckCircleIcon /></div>
                <span>{t}</span>
              </div>
            ))}
          </div>
        )}

        {prompt && (
          <div className="p-5 bg-secondary/5 rounded-2xl border-l-8 border-secondary shadow-inner">
            <p className="text-xs uppercase font-black text-secondary tracking-widest mb-2">手绘挑战</p>
            <p className="text-lg italic font-handwritten text-on-surface">{prompt}</p>
          </div>
        )}

        {tags && (
          <div className="flex flex-wrap gap-3">
            {tags.map((t: string) => (
              <span key={t} className="px-4 py-1.5 bg-surface-container text-xs font-black rounded-full border-2 border-on-surface uppercase tracking-wider">{t}</span>
            ))}
          </div>
        )}

        {avatars && (
          <div className="mt-6 flex -space-x-4">
            {[1, 2, 3].map(i => (
              <img key={i} className="w-12 h-12 rounded-full border-4 border-white shadow-md" src={`https://picsum.photos/seed/s${i}/100/100`} alt={`Student ${i}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
            ))}
            <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center text-sm font-black border-4 border-white shadow-md">+5</div>
          </div>
        )}

        {progress && (
          <div className="space-y-3">
            <div className="h-4 w-full bg-surface-container rounded-full border-2 border-on-surface overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                whileInView={{ width: `${progress}%` }}
                viewport={{ once: true }}
                className="h-full bg-secondary"
              ></motion.div>
            </div>
            <p className="text-xs font-black text-secondary text-right">已完成 {progress}%</p>
          </div>
        )}

        {placeholder && (
          <div className="bg-surface-container/50 p-5 rounded-2xl border-4 border-dashed border-outline-variant group-hover:bg-white transition-colors">
            <span className="text-sm font-bold text-on-surface-variant italic">{placeholder}</span>
          </div>
        )}
      </Card>
    </div>
  );
}

const CheckCircleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const StarIcon = () => (
  <svg className="w-full h-full text-primary-container" viewBox="0 0 100 100">
    <path d="M50 10 L60 40 L95 40 L65 60 L75 90 L50 70 L25 90 L35 60 L5 40 L40 40 Z" fill="currentColor" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
  </svg>
);
