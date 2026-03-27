import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Module, Lesson, LessonSegment, LessonQuiz, LessonGame, LessonSubmission } from '../types';
import { ThreeDBuilderChallenge } from './ThreeDBuilderChallenge';
import { SegmentCarousel } from './SegmentCarousel';
import { SegmentWorkflow } from './SegmentWorkflow';
import { SegmentChecklist } from './SegmentChecklist';
import { SegmentRoundingTrainer } from './SegmentRoundingTrainer';
import { SegmentExhibitBoard } from './SegmentExhibitBoard';
import { SegmentPromptBuilder } from './SegmentPromptBuilder';
import { SegmentImageAnnotator } from './SegmentImageAnnotator';
import { GlossaryHintText } from './GlossaryHintText';
import { HostLink } from './HostLink';
import { useCourseHostBridge, useCoursePersistence } from './HostBridge';
import {
  evaluateOverallSolo,
  evaluateSoloLevel,
  getDefaultSoloProgress,
  SoloLevelResult,
  SoloProgress,
  updateSoloProgress,
} from '../glossary';

interface ModuleDetailProps {
  module: Module;
  onBack: () => void;
}

const ENGINEERING_ACTION_RULES = [
  '遇到无解点先挂起，优先推进可解任务。',
  '先搭最小可行原型，再逐步补全细节。',
  '用模块化思维减少重复劳动，复用已有成果。',
  '每轮都做测试记录，基于反馈快速迭代。',
];

type AITriggerType = 'manual' | 'quiz' | 'game' | 'submission';

interface AIAskPayload {
  lessonId: number;
  segmentId: string;
  segmentTitle: string;
  source: AITriggerType;
  prompt: string;
  isCorrect?: boolean;
  studentAnswer?: string;
}

interface AIChatMessage {
  id: string;
  role: 'ai' | 'student';
  content: string;
  createdAt: number;
  lessonId: number;
  segmentId: string;
  segmentTitle: string;
}

const MODULE_KNOWLEDGE_POINTS: Record<string, string[]> = {
  P1: ['数字孪生定义', '真实数据和想象的区别', '三大流派关键词'],
  P2: ['测量精度', '比例尺', 'LOD 200 建模'],
  P3: ['AI提问格式', '环境问题验证', '痛点归类'],
  P4: ['提示词反复改', '方案定下来', '可行性检查'],
  P5: ['切片参数', '支撑策略', '打印后处理'],
  P6: ['问题-方案-效果表达', '同伴反馈', '展示顺序'],
};

const clampAbility = (value: number) => Math.max(1, Math.min(5, value));

const abilityLabel = (value: number) => {
  if (value <= 2) return '基础';
  if (value <= 4) return '进阶';
  return '挑战';
};

const SOLO_PROGRESS_KEY = 'fc-solo-progress';

const makeAIMessage = (
  role: 'ai' | 'student',
  content: string,
  payload: { lessonId: number; segmentId: string; segmentTitle: string },
): AIChatMessage => ({
  id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  role,
  content,
  createdAt: Date.now(),
  lessonId: payload.lessonId,
  segmentId: payload.segmentId,
  segmentTitle: payload.segmentTitle,
});

function generateAdaptiveQuestion(moduleId: string, payload: AIAskPayload, ability: number): string {
  const level = abilityLabel(ability);
  const focus = MODULE_KNOWLEDGE_POINTS[moduleId] ?? ['问题定义', '方案表达', '落地检查'];
  const focusWord = focus[Math.min(focus.length - 1, Math.floor((ability - 1) / 2))];

  if (payload.source === 'submission') {
    if ((payload.studentAnswer ?? '').trim().length < 18) {
      return `AI追问（${level}）：你刚才写得有点短。请再补一句：这个问题影响的是谁？他们具体哪里不方便？`;
    }
    return `AI追问（${level}）：你已经写出了初步想法。现在请补充一个检查有没有变好的标准：怎么判断改造后真的变好了？`;
  }

  if (payload.source === 'quiz' || payload.source === 'game') {
    if (payload.isCorrect) {
      return `AI追问（${level}）：答得不错。请把“${focusWord}”再往前走一步，说说它在你们项目里要怎么实际操作？`;
    }
    return `AI追问（${level}）：先别急，回到“${payload.prompt}”。请你先用自己的话解释关键词，再试着举一个校园里的真实例子。`;
  }

  return `AI引导（${level}）：围绕“${payload.segmentTitle}”，先回答三个小问题：你看到了什么问题？你想改哪一步？你怎么检查结果对不对？`;
}

function generateAIReply(moduleId: string, userText: string, ability: number): string {
  const focus = MODULE_KNOWLEDGE_POINTS[moduleId] ?? ['问题定义', '方案表达', '落地检查'];
  const focusWord = focus[Math.min(focus.length - 1, Math.floor((ability - 1) / 2))];

  if (userText.trim().length < 16) {
    return `我收到了。你可以再具体一点，按“对象 + 问题 + 影响”补一句。下一问：这个问题和“${focusWord}”有什么关系？`;
  }

  if (ability >= 4) {
    return `思路不错。现在做挑战题：请给出一个取舍判断，例如“效率更高但成本更高”，并说明你们为什么这样选。`;
  }

  return `很好，继续推进。下一问：把你的想法改写成一句可执行任务（谁在什么地点做什么），并说出一个完成标准。`;
}

function getMetaCardWeight(items: string[] | undefined, baseWeight: number, itemWeight: number, charWeight: number) {
  const safeItems = items ?? [];
  const totalChars = safeItems.reduce((sum, item) => sum + item.length, 0);
  return baseWeight + safeItems.length * itemWeight + Math.min(14, Math.ceil(totalChars / 16)) * charWeight;
}

export const ModuleDetail: React.FC<ModuleDetailProps> = ({ module, onBack }) => {
  const chatStorageKey = `fc-ai-chat-${module.id}`;
  const abilityStorageKey = `fc-ai-ability-${module.id}`;
  const defaultContext = useMemo(
    () => ({
      lessonId: module.lessons[0]?.id ?? 1,
      segmentId: 'module-overview',
      segmentTitle: module.title,
    }),
    [module.id, module.lessons, module.title],
  );

  const [isAIOpen, setIsAIOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<AIChatMessage[]>([]);
  const [aiInput, setAiInput] = useState('');
  const [aiAbility, setAiAbility] = useState(1);
  const [aiContext, setAiContext] = useState(defaultContext);
  const courseHostBridge = useCourseHostBridge();
  const { getItem, setItem } = useCoursePersistence();
  const metaCardWeights = useMemo(() => {
    const objectivesWeight = getMetaCardWeight(module.objectives, 20, 5, 1.4);
    const toolsWeight = getMetaCardWeight(module.tools, 12, 3, 0.8);
    const deliverablesWeight = module.deliverables ? getMetaCardWeight(module.deliverables, 15, 4, 1.1) : 0;
    const rulesWeight = getMetaCardWeight(ENGINEERING_ACTION_RULES, 18, 4, 1.2);
    const totalWeight = objectivesWeight + toolsWeight + deliverablesWeight + rulesWeight;

    return {
      objectives: `${(objectivesWeight / totalWeight) * 100}%`,
      tools: `${(toolsWeight / totalWeight) * 100}%`,
      deliverables: deliverablesWeight ? `${(deliverablesWeight / totalWeight) * 100}%` : undefined,
      rules: `${(rulesWeight / totalWeight) * 100}%`,
    };
  }, [module.deliverables, module.objectives, module.tools]);

  useEffect(() => {
    const rawMessages = getItem(chatStorageKey);
    const rawAbility = getItem(abilityStorageKey);

    if (rawMessages) {
      try {
        const parsed = JSON.parse(rawMessages);
        if (Array.isArray(parsed)) {
          setAiMessages(parsed);
        } else {
          setAiMessages([]);
        }
      } catch {
        setAiMessages([]);
      }
    } else {
      setAiMessages([]);
    }

    if (rawAbility) {
      const parsedAbility = Number(rawAbility);
      setAiAbility(Number.isFinite(parsedAbility) ? clampAbility(parsedAbility) : 1);
    } else {
      setAiAbility(1);
    }

    setAiInput('');
    setAiContext(defaultContext);
    setIsAIOpen(false);
  }, [chatStorageKey, abilityStorageKey, defaultContext, getItem]);

  useEffect(() => {
    setItem(chatStorageKey, JSON.stringify(aiMessages), 'ai-chat-history');
  }, [aiMessages, chatStorageKey, setItem]);

  useEffect(() => {
    setItem(abilityStorageKey, String(aiAbility), 'ai-ability');
  }, [aiAbility, abilityStorageKey, setItem]);

  const handleAskAI = (payload: AIAskPayload) => {
    const abilityDelta =
      payload.source === 'submission'
        ? (payload.studentAnswer?.trim().length ?? 0) >= 40
          ? 1
          : 0
        : payload.source === 'quiz' || payload.source === 'game'
          ? payload.isCorrect
            ? 1
            : 0
          : 0;

    const nextAbility = clampAbility(aiAbility + abilityDelta);
    setAiAbility(nextAbility);
    setAiContext({
      lessonId: payload.lessonId,
      segmentId: payload.segmentId,
      segmentTitle: payload.segmentTitle,
    });
    setIsAIOpen(true);

    const introMessage =
      aiMessages.length === 0
        ? makeAIMessage(
            'ai',
            `我是本阶段 AI 助教。你当前在${module.phase}，我会按你的完成情况逐步提问并扩展知识点。`,
            {
              lessonId: payload.lessonId,
              segmentId: payload.segmentId,
              segmentTitle: payload.segmentTitle,
            },
          )
        : null;

    const questionMessage = makeAIMessage(
      'ai',
      generateAdaptiveQuestion(module.id, payload, nextAbility),
      {
        lessonId: payload.lessonId,
        segmentId: payload.segmentId,
        segmentTitle: payload.segmentTitle,
      },
    );

    setAiMessages((prev) => (introMessage ? [...prev, introMessage, questionMessage] : [...prev, questionMessage]));
  };

  const handleSendAIMessage = () => {
    const content = aiInput.trim();
    if (!content) return;

    const nextAbility = clampAbility(aiAbility + (content.length >= 40 ? 1 : 0));
    setAiAbility(nextAbility);

    const currentContext = aiContext ?? defaultContext;
    const studentMessage = makeAIMessage('student', content, currentContext);
    const aiReply = makeAIMessage('ai', generateAIReply(module.id, content, nextAbility), currentContext);

    setAiMessages((prev) => [...prev, studentMessage, aiReply]);
    setAiInput('');
  };

  return (
    <div className="relative">
      <div
        className={`animate-fade-in pb-20 transition-all duration-300 ease-out ${
          isAIOpen ? 'md:pr-[420px] md:-translate-x-3 md:scale-[0.985] origin-top' : ''
        }`}
      >
      {/* Detail Header */}
      <div className={`relative ${module.color} text-white pt-24 pb-16 px-4 md:px-8 border-b-4 border-steam-dark`}>
        <div className="max-w-5xl mx-auto relative z-10">
          <button 
            onClick={onBack}
            className="mb-6 flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full font-bold backdrop-blur-sm transition-all w-fit"
          >
            <span className="material-icons-round">arrow_back</span>
            返回地图
          </button>
          
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-white/20 rounded-3xl flex items-center justify-center border-4 border-white/30 backdrop-blur-sm shadow-lg">
              <span className="material-icons-round text-5xl md:text-6xl">{module.icon}</span>
            </div>
            <div>
               <div className="text-sm md:text-base font-bold opacity-90 uppercase tracking-widest mb-1 flex items-center gap-2">
                 <span>{module.id}</span>
                 <span className="w-1 h-1 bg-white rounded-full"></span>
                 <span>{module.phase}</span>
               </div>
               <h1 className="font-display font-black text-4xl md:text-6xl mb-4 leading-tight">
                 {module.title}
               </h1>
               <div className="flex flex-wrap gap-3">
                 <span className="px-3 py-1 bg-white/20 rounded-lg text-sm font-bold border border-white/20">
                    ⏱ {module.duration}
                 </span>
                 {module.objectives && (
                    <span className="px-3 py-1 bg-white/20 rounded-lg text-sm font-bold border border-white/20">
                        🎯 {module.objectives.length} 个学习目标
                    </span>
                 )}
               </div>
            </div>
          </div>
        </div>

        {/* Background Pattern */}
        <div className="absolute top-0 right-0 w-full h-full opacity-10" style={{backgroundImage: 'radial-gradient(circle, #fff 2px, transparent 2px)', backgroundSize: '30px 30px'}}></div>
      </div>

      {/* Special Content for P4: 3D Challenge */}
      {module.id === 'P4' && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-12 relative z-20 mb-16">
          <ThreeDBuilderChallenge />
        </div>
      )}

      <div className={`max-w-6xl mx-auto px-4 md:px-8 ${module.id === 'P4' ? '' : 'mt-16'}`}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:flex xl:items-stretch">
          <div
            className="bg-white rounded-3xl border-2 border-steam-dark/30 shadow-cartoon-sm p-4 xl:min-w-[220px] xl:max-w-none"
            style={{ flexBasis: metaCardWeights.objectives, flexGrow: 1.2 }}
          >
            <h3 className="font-display font-bold text-base text-steam-dark mb-3 flex items-center gap-2">
              <span className="material-icons-round text-steam-red text-[20px]">track_changes</span>
              核心目标
            </h3>
            <ul className="space-y-2">
              {module.objectives?.map((obj, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-700 text-xs font-semibold">
                  <span className="w-5 h-5 rounded-full bg-steam-red/10 text-steam-red flex items-center justify-center shrink-0 text-[10px] font-black">
                    {i + 1}
                  </span>
                  {obj}
                </li>
              ))}
            </ul>
          </div>

          <div
            className="bg-white rounded-3xl border-2 border-steam-dark/30 shadow-cartoon-sm p-4 xl:min-w-[190px] xl:max-w-none"
            style={{ flexBasis: metaCardWeights.tools, flexGrow: 0.9 }}
          >
            <h3 className="font-display font-bold text-base text-steam-dark mb-3 flex items-center gap-2">
              <span className="material-icons-round text-steam-blue text-[20px]">construction</span>
              关键工具
            </h3>
            <div className="flex flex-wrap gap-2">
              {module.tools.map((tool, i) => (
                <span key={i} className="px-2 py-1.5 bg-paper-bg border border-gray-200 rounded-xl text-xs font-bold text-gray-600">
                  {tool}
                </span>
              ))}
            </div>
          </div>

          {module.deliverables ? (
            <div
              className="bg-steam-yellow rounded-3xl border-2 border-steam-dark/30 shadow-cartoon-sm p-4 relative overflow-hidden xl:min-w-[220px] xl:max-w-none"
              style={{ flexBasis: metaCardWeights.deliverables, flexGrow: 1 }}
            >
              <span className="material-icons-round absolute -right-4 -bottom-4 text-7xl text-black/10 rotate-12">emoji_events</span>
              <h3 className="font-display font-bold text-base text-steam-dark mb-3 relative z-10 flex items-center gap-2">
                <span className="material-icons-round text-[20px]">star</span>
                本章成果
              </h3>
              <ul className="space-y-2 relative z-10">
                {module.deliverables.map((item, i) => (
                  <li key={i} className="flex items-center gap-2 font-bold text-steam-dark text-xs">
                    <span className="material-icons-round text-[16px]">check_box</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div
            className="bg-white rounded-3xl border-2 border-steam-dark/30 shadow-cartoon-sm p-4 xl:min-w-[230px] xl:max-w-none"
            style={{ flexBasis: metaCardWeights.rules, flexGrow: 1.15 }}
          >
            <h3 className="font-display font-bold text-base text-steam-dark mb-3 flex items-center gap-2">
              <span className="material-icons-round text-steam-green text-[20px]">rule</span>
              工程行动准则
            </h3>
            <ul className="space-y-2">
              {ENGINEERING_ACTION_RULES.map((rule, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-700 text-xs font-semibold leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-steam-green/10 text-steam-green flex items-center justify-center shrink-0 text-[10px] font-black">
                    {i + 1}
                  </span>
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 space-y-12">
          {module.lessons.map((lesson, index) => (
            <section
              key={lesson.id}
              id={`lesson-${lesson.id}`}
              className="min-h-[calc(100vh-240px)] scroll-mt-24"
            >
              <LessonCard
                moduleId={module.id}
                lesson={lesson}
                index={index}
                totalLessons={module.lessons.length}
                aiAbility={aiAbility}
                onAskAI={handleAskAI}
              />
            </section>
          ))}
        </div>
      </div>
      {import.meta.env.DEV && courseHostBridge.onExportLocalData && (
        <div className="max-w-6xl mx-auto px-4 md:px-8 mt-8 flex justify-center">
          <button
            type="button"
            onClick={courseHostBridge.onExportLocalData}
            className="rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green px-3 py-1.5 text-xs font-black text-white shadow-[0_10px_20px_rgba(15,160,189,0.18)] hover:brightness-105"
            title="导出本地数据"
          >
            导出本地数据
          </button>
        </div>
      )}
      </div>

      <AIAssistantPanel
        isOpen={isAIOpen}
        module={module}
        messages={aiMessages}
        ability={aiAbility}
        context={aiContext}
        input={aiInput}
        onInputChange={setAiInput}
        onSend={handleSendAIMessage}
        onClose={() => setIsAIOpen(false)}
      />
    </div>
  );
};

const LessonCard: React.FC<{
  moduleId: string;
  lesson: Lesson;
  index: number;
  totalLessons: number;
  aiAbility: number;
  onAskAI: (payload: AIAskPayload) => void;
}> = ({
  moduleId,
  lesson,
  index,
  totalLessons,
  aiAbility,
  onAskAI,
}) => {
  const segments = lesson.segments ?? [];
  const hasSegments = segments.length > 0;
  const completionKey = `fc-lesson-complete-${moduleId}-${lesson.id}`;
  const [isComplete, setIsComplete] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const { getItem, setItem } = useCoursePersistence();

  useEffect(() => {
    setIsComplete(getItem(completionKey) === '1');
  }, [completionKey, getItem]);

  const toggleComplete = () => {
    const next = !isComplete;
    setIsComplete(next);
    setItem(completionKey, next ? '1' : '0', 'lesson-complete');
    if (next) {
      setConfettiKey((k) => k + 1);
      setShowConfetti(true);
      window.setTimeout(() => setShowConfetti(false), 950);
    }
  };

  const scrollToNext = () => {
    if (typeof document === 'undefined') return;
    const nextLessonId = lesson.id + 1;
    const target = document.getElementById(`lesson-${nextLessonId}`);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative overflow-hidden bg-white rounded-[2rem] border-4 border-gray-100 hover:border-steam-dark hover:shadow-cartoon transition-all duration-300 p-6 md:p-8 flex flex-col">
      {showConfetti ? <ConfettiBurst key={confettiKey} /> : null}

      <h3 className="font-display font-black text-2xl md:text-3xl text-steam-dark mb-4">
        {toCnLessonLabel(lesson.id)}：<GlossaryHintText text={lesson.title} />
      </h3>
      <div aria-hidden className="w-full h-4 md:h-5 rounded-full lesson-shimmer-strip mb-5" />
      <p className="text-gray-600 leading-relaxed font-medium text-base">
        <GlossaryHintText text={lesson.description} />
      </p>

      {hasSegments && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-gray-500">
            <span className="flex items-center gap-2">
              <span className="material-icons-round text-sm text-steam-blue">view_list</span>
              学习模块（10-15 分钟/模块）
            </span>
            <span>{segments.length} 个模块</span>
          </div>

          {segments.map((segment, idx) => (
            <SegmentCard
              key={segment.id}
              lessonId={lesson.id}
              lessonTitle={lesson.title}
              index={idx}
              segment={segment}
              aiAbility={aiAbility}
              onAskAI={onAskAI}
            />
          ))}
        </div>
      )}

      <div className="mt-auto pt-6">
        <div className="rounded-2xl border border-gray-200 bg-paper-bg/70 p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border-2 border-steam-dark ${isComplete ? 'bg-steam-green/20' : 'bg-white'}`}>
              <span className={`material-icons-round ${isComplete ? 'text-steam-green' : 'text-gray-400'}`}>check_circle</span>
            </div>
            <div>
              <div className="font-bold text-steam-dark text-sm">完成本课后，点击按钮即可标记完成</div>
              <div className="text-xs text-gray-500 font-medium mt-0.5">
                {isComplete ? '已标记本课完成' : '完成后点击“完成本课”即可'}
              </div>
            </div>
          </div>

          <div className="flex gap-2 sm:justify-end">
            <button
              type="button"
              onClick={toggleComplete}
              className={`px-4 py-2 rounded-xl text-xs font-black border-2 border-steam-dark transition-colors ${
                isComplete ? 'bg-steam-green text-steam-dark' : 'bg-white text-steam-dark hover:bg-gray-50'
              }`}
            >
              {isComplete ? '取消完成' : '完成本课'}
            </button>
            {lesson.id < 16 && index < totalLessons - 1 ? (
              <button
                type="button"
                onClick={scrollToNext}
                className="px-4 py-2 rounded-xl text-xs font-black bg-steam-blue text-white border-2 border-steam-dark shadow-cartoon-sm hover:shadow-cartoon active:translate-y-[1px] transition-all flex items-center gap-1"
              >
                下一课
                <span className="material-icons-round text-sm">arrow_downward</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

const CONFETTI_COLORS = ['#EF476F', '#FFD166', '#06D6A0', '#118AB2', '#073B4C'];

function ConfettiBurst() {
  const pieces = Array.from({ length: 18 }, (_, i) => i);
  return (
    <div className="confetti-burst" aria-hidden>
      {pieces.map((i) => {
        const x = -90 + (i % 9) * 22;
        const dx = -140 + ((i * 37) % 280);
        const delay = (i % 6) * 20;
        const rot = (i * 43) % 360;
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        return (
          <span
            key={i}
            className="confetti-piece"
            style={{
              backgroundColor: color,
              // @ts-expect-error CSS vars for animation
              ['--x']: `${x}px`,
              // @ts-expect-error CSS vars for animation
              ['--dx']: `${dx}px`,
              // @ts-expect-error CSS vars for animation
              ['--delay']: `${delay}ms`,
              // @ts-expect-error CSS vars for animation
              ['--rot']: `${rot}deg`,
            }}
          />
        );
      })}
    </div>
  );
}

function toCnLessonLabel(lessonId: number): string {
  const map: Record<number, string> = {
    1: '第一课',
    2: '第二课',
    3: '第三课',
    4: '第四课',
    5: '第五课',
    6: '第六课',
    7: '第七课',
    8: '第八课',
    9: '第九课',
    10: '第十课',
    11: '第十一课',
    12: '第十二课',
    13: '第十三课',
    14: '第十四课',
    15: '第十五课',
    16: '第十六课',
  };
  return map[lessonId] ?? `第${lessonId}课`;
}

const SegmentCard: React.FC<{
  lessonId: number;
  lessonTitle: string;
  index: number;
  segment: LessonSegment;
  aiAbility: number;
  onAskAI: (payload: AIAskPayload) => void;
}> = ({ lessonId, lessonTitle, index, segment, aiAbility, onAskAI }) => {
  return (
    <div className="bg-paper-bg/60 rounded-2xl border border-gray-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-steam-blue bg-steam-blue/10 px-2 py-1 rounded-full">
            模块 {index + 1}
          </span>
          <h4 className="font-black text-steam-dark text-base">
            <GlossaryHintText text={segment.title} />
          </h4>
        </div>
        <span className="text-[11px] font-bold text-gray-500">{segment.duration}</span>
      </div>
      <p className="text-sm text-gray-700 leading-relaxed font-medium">
        <GlossaryHintText text={segment.description} />
      </p>

      {segment.workflow ? <SegmentWorkflow workflow={segment.workflow} /> : null}
      {segment.roundingTrainer ? <SegmentRoundingTrainer trainer={segment.roundingTrainer} /> : null}
      {segment.checklist ? <SegmentChecklist checklist={segment.checklist} /> : null}
      {segment.exhibitBoard ? <SegmentExhibitBoard board={segment.exhibitBoard} /> : null}
      {segment.carousel ? <SegmentCarousel carousel={segment.carousel} /> : null}
      {segment.promptBuilder ? <SegmentPromptBuilder builder={segment.promptBuilder} /> : null}
      {segment.imageAnnotator ? <SegmentImageAnnotator annotator={segment.imageAnnotator} /> : null}

      {segment.actions && segment.actions.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {segment.actions.map((a, i) => (
            <HostLink
              key={`${segment.id}-action-${i}`}
              href={a.href}
              kind={a.variant === 'ide' ? 'ide' : 'external'}
              titleForHost={a.label}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-steam-dark text-sm font-black transition-all ${
                a.variant === 'ide'
                  ? 'bg-steam-dark text-white shadow-cartoon-sm hover:shadow-cartoon'
                  : a.variant === 'primary'
                    ? 'bg-steam-blue text-white hover:opacity-95'
                    : 'bg-white text-steam-dark hover:bg-gray-50'
              }`}
            >
              <span className="material-icons-round text-[18px]">
                {a.variant === 'ide' ? 'terminal' : 'open_in_new'}
              </span>
              {a.label}
            </HostLink>
          ))}
        </div>
      ) : null}

      {segment.resources && segment.resources.length > 0 && (
        <div className="bg-white/70 rounded-xl border border-gray-200 p-3">
          <div className="flex items-center gap-2 text-[11px] font-bold text-gray-600 mb-2">
            <span className="material-icons-round text-sm text-steam-blue">link</span>
            教学示范与参考
          </div>
          <div className="space-y-2">
            {segment.resources.map((res, i) => (
              <HostLink
                key={`${segment.id}-res-${i}`}
                href={res.url}
                kind="external"
                titleForHost={res.title}
                className="group flex items-start gap-2 text-xs font-semibold text-steam-blue hover:text-steam-dark"
              >
                <span className="material-icons-round text-sm mt-0.5 text-gray-400 group-hover:text-steam-blue">open_in_new</span>
                <span>
                  <span className="underline decoration-steam-blue/30 group-hover:decoration-steam-blue">{res.title}</span>
                  {res.note ? <span className="block text-[11px] text-gray-500 font-medium mt-0.5">{res.note}</span> : null}
                </span>
              </HostLink>
            ))}
          </div>
        </div>
      )}

      {segment.qa && (
        <SegmentQuiz
          lessonId={lessonId}
          segmentId={segment.id}
          segmentTitle={segment.title}
          lessonTitle={lessonTitle}
          qa={segment.qa}
          onAskAI={onAskAI}
        />
      )}
      {segment.game && (
        <SegmentGame
          lessonId={lessonId}
          segmentId={segment.id}
          segmentTitle={segment.title}
          lessonTitle={lessonTitle}
          game={segment.game}
          onAskAI={onAskAI}
        />
      )}
      {segment.submission && (
        <SegmentSubmission
          lessonId={lessonId}
          segmentId={segment.id}
          segmentTitle={segment.title}
          lessonTitle={lessonTitle}
          submission={segment.submission}
          aiAbility={aiAbility}
          onAskAI={onAskAI}
        />
      )}
    </div>
  );
};

const SegmentQuiz: React.FC<{
  lessonId: number;
  segmentId: string;
  segmentTitle: string;
  lessonTitle: string;
  qa: LessonQuiz;
  onAskAI: (payload: AIAskPayload) => void;
}> = ({ lessonId, segmentId, segmentTitle, lessonTitle, qa, onAskAI }) => {
  const storageKey = `fc-quiz-${lessonId}-${segmentId}`;
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const { getItem, setItem } = useCoursePersistence();

  useEffect(() => {
    const saved = getItem(storageKey);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (typeof parsed?.selected === 'number') setSelected(parsed.selected);
      if (typeof parsed?.submitted === 'boolean') setSubmitted(parsed.submitted);
    } catch {
      // ignore malformed storage
    }
  }, [storageKey, getItem]);

  useEffect(() => {
    setItem(storageKey, JSON.stringify({ selected, submitted }), 'segment-quiz');
  }, [selected, submitted, storageKey, setItem]);

  const isCorrect = selected === qa.answerIndex;
  const submitDisabled = selected === null || submitted;

  const askAIDirectly = () => {
    onAskAI({
      lessonId,
      segmentId,
      segmentTitle: `${toCnLessonLabel(lessonId)} ${lessonTitle} · ${segmentTitle}`,
      source: 'manual',
      prompt: qa.question,
      studentAnswer: selected !== null ? qa.options[selected] : '',
    });
  };

  const handleSubmit = () => {
    if (selected === null) return;
    setSubmitted(true);
    onAskAI({
      lessonId,
      segmentId,
      segmentTitle: `${toCnLessonLabel(lessonId)} ${lessonTitle} · ${segmentTitle}`,
      source: 'quiz',
      prompt: qa.question,
      isCorrect,
      studentAnswer: qa.options[selected],
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-black text-steam-dark">提问回答 · {qa.question}</div>
        <AITriggerButton onClick={askAIDirectly} />
      </div>
      <div className="grid grid-cols-1 gap-2">
        {qa.options.map((option, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setSelected(idx);
              setSubmitted(false);
            }}
            className={`text-left px-3 py-2 rounded-lg border text-sm font-semibold transition-colors ${
              selected === idx
                ? 'border-steam-blue bg-steam-blue/10 text-steam-dark'
                : 'border-gray-200 hover:border-steam-blue/40'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={submitDisabled}
        onClick={handleSubmit}
        className={`w-full mt-1 text-sm font-black rounded-lg py-2.5 transition-colors ${
          submitted
            ? 'bg-gray-300 text-gray-700'
            : submitDisabled
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-steam-blue text-white'
        }`}
      >
        {submitted ? '已提交' : '提交答案'}
      </button>
      {submitted && (
        <div className={`text-sm font-semibold ${isCorrect ? 'text-green-600' : 'text-red-500'}`}>
          {isCorrect ? '回答正确！' : '再想想～'}
          <span className="block text-gray-500 font-medium mt-1">{qa.explanation}</span>
        </div>
      )}
    </div>
  );
};

const SegmentGame: React.FC<{
  lessonId: number;
  segmentId: string;
  segmentTitle: string;
  lessonTitle: string;
  game: LessonGame;
  onAskAI: (payload: AIAskPayload) => void;
}> = ({ lessonId, segmentId, segmentTitle, lessonTitle, game, onAskAI }) => {
  const storageKey = `fc-game-${lessonId}-${segmentId}`;
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const { getItem, setItem } = useCoursePersistence();

  useEffect(() => {
    const saved = getItem(storageKey);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed?.selected)) setSelected(parsed.selected);
      if (typeof parsed?.checked === 'boolean') setChecked(parsed.checked);
    } catch {
      // ignore malformed storage
    }
  }, [storageKey, getItem]);

  useEffect(() => {
    setItem(storageKey, JSON.stringify({ selected, checked }), 'segment-game');
  }, [selected, checked, storageKey, setItem]);

  const toggleOption = (idx: number) => {
    setChecked(false);
    setSelected((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const isCorrect = useMemo(() => {
    const sortedSelected = [...selected].sort().join(',');
    const sortedCorrect = [...game.correct].sort().join(',');
    return sortedSelected === sortedCorrect;
  }, [selected, game.correct]);

  const handleCheck = () => {
    setChecked(true);
    onAskAI({
      lessonId,
      segmentId,
      segmentTitle: `${toCnLessonLabel(lessonId)} ${lessonTitle} · ${segmentTitle}`,
      source: 'game',
      prompt: game.prompt,
      isCorrect,
      studentAnswer: selected.map((idx) => game.options[idx]).join('；'),
    });
  };

  const askAIDirectly = () => {
    onAskAI({
      lessonId,
      segmentId,
      segmentTitle: `${toCnLessonLabel(lessonId)} ${lessonTitle} · ${segmentTitle}`,
      source: 'manual',
      prompt: game.prompt,
      studentAnswer: selected.map((idx) => game.options[idx]).join('；'),
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-black text-steam-dark">交互游戏 · {game.prompt}</div>
        <AITriggerButton onClick={askAIDirectly} />
      </div>
      <div className="flex flex-wrap gap-2">
        {game.options.map((option, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => toggleOption(idx)}
            className={`px-3 py-2 rounded-full border text-sm font-semibold transition-colors ${
              selected.includes(idx)
                ? 'border-steam-green bg-steam-green/15 text-steam-dark'
                : 'border-gray-200 hover:border-steam-green/40'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={handleCheck}
        disabled={selected.length === 0 || checked}
        className={`w-full mt-1 text-sm font-black rounded-lg py-2.5 transition-colors ${
          checked
            ? 'bg-gray-300 text-gray-700'
            : selected.length === 0
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-steam-green text-white'
        }`}
      >
        {checked ? '已提交' : '检查结果'}
      </button>
      {checked && (
        <div className={`text-sm font-semibold ${isCorrect ? 'text-green-600' : 'text-red-500'}`}>
          {isCorrect ? '匹配成功！' : '部分选项需要调整'}
          <span className="block text-gray-500 font-medium mt-1">{game.explanation}</span>
        </div>
      )}
    </div>
  );
};

const SegmentSubmission: React.FC<{
  lessonId: number;
  segmentId: string;
  segmentTitle: string;
  lessonTitle: string;
  submission: LessonSubmission;
  aiAbility: number;
  onAskAI: (payload: AIAskPayload) => void;
}> = ({ lessonId, segmentId, segmentTitle, lessonTitle, submission, aiAbility, onAskAI }) => {
  const storageKey = `fc-submission-${lessonId}-${segmentId}`;
  const [text, setText] = useState('');
  const [savedText, setSavedText] = useState('');
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [soloResult, setSoloResult] = useState<SoloLevelResult | null>(null);
  const [overallSolo, setOverallSolo] = useState<ReturnType<typeof evaluateOverallSolo> | null>(null);
  const { getItem, setItem } = useCoursePersistence();

  useEffect(() => {
    const saved = getItem(storageKey);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (typeof parsed?.text === 'string') {
        setText(parsed.text);
        setSavedText(parsed.text);
      }
      if (typeof parsed?.savedAt === 'string') setSavedAt(parsed.savedAt);
      if (parsed?.soloResult && typeof parsed.soloResult?.label === 'string') {
        setSoloResult(parsed.soloResult as SoloLevelResult);
      }
      if (parsed?.overallSolo && typeof parsed.overallSolo?.label === 'string') {
        setOverallSolo(parsed.overallSolo as ReturnType<typeof evaluateOverallSolo>);
      }
    } catch {
      // ignore malformed storage
    }
  }, [storageKey, getItem]);

  const handleSave = () => {
    const timestamp = new Date().toLocaleString();
    const nextSoloResult = evaluateSoloLevel(text);
    setSoloResult(nextSoloResult);
    setSavedAt(timestamp);
    setSavedText(text);

    let progress: SoloProgress = getDefaultSoloProgress();
    const rawProgress = getItem(SOLO_PROGRESS_KEY);
    if (rawProgress) {
      try {
        const parsedProgress = JSON.parse(rawProgress);
        if (parsedProgress && typeof parsedProgress === 'object') {
          progress = parsedProgress as SoloProgress;
        }
      } catch {
        progress = getDefaultSoloProgress();
      }
    }

    const nextProgress = updateSoloProgress(progress, nextSoloResult);
    const nextOverall = evaluateOverallSolo(nextProgress);
    setOverallSolo(nextOverall);

    setItem(SOLO_PROGRESS_KEY, JSON.stringify(nextProgress), 'solo-progress');
    setItem(
      storageKey,
      JSON.stringify({
        text,
        savedAt: timestamp,
        soloResult: nextSoloResult,
        overallSolo: nextOverall,
      }),
      'segment-submission',
    );
    onAskAI({
      lessonId,
      segmentId,
      segmentTitle: `${toCnLessonLabel(lessonId)} ${lessonTitle} · ${segmentTitle}`,
      source: 'submission',
      prompt: submission.label,
      studentAnswer: text,
    });
  };

  const askAIDirectly = () => {
    onAskAI({
      lessonId,
      segmentId,
      segmentTitle: `${toCnLessonLabel(lessonId)} ${lessonTitle} · ${segmentTitle}`,
      source: 'manual',
      prompt: submission.label,
      studentAnswer: text,
    });
  };

  const adaptiveHints = useMemo(() => {
    if (segmentId !== 'l2-m4') return [];
    if (aiAbility <= 2) {
      return [
        '这个地方是谁在用？（比如学生、老师、游客）',
        '他们在这里会做什么？',
        '现在最不方便的一点是什么？',
      ];
    }
    if (aiAbility <= 4) {
      return [
        '这个建筑怎么让人更容易看懂自然？',
        '人在这里要遵守什么规则，为什么？',
        '哪一个做法能减少对湿地和鸟类的打扰？',
      ];
    }
    return [
      '如果今天来的人翻倍，你觉得哪一步会堵住？',
      '你会怎么改路线，让人看得见湿地又不惊扰鸟类？',
      '你会用什么“可观察标准”判断这次改造是否有效？',
    ];
  }, [segmentId, aiAbility]);

  const isSynced = savedText.trim().length > 0 && text === savedText;
  const canSave = text.trim().length > 0 && !isSynced;
  const isDirty = text !== savedText;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-black text-steam-dark">提交内容 · {submission.label}</div>
        <AITriggerButton onClick={askAIDirectly} />
      </div>
      {adaptiveHints.length > 0 ? (
        <div className="rounded-lg border border-steam-blue/20 bg-steam-blue/5 p-2.5">
          <div className="text-xs font-black text-steam-dark mb-1 flex items-center gap-1.5">
            <span className="material-icons-round text-sm">smart_toy</span>
            AI 分级提问（当前：{abilityLabel(aiAbility)}）
          </div>
          <ul className="space-y-1">
            {adaptiveHints.map((hint, idx) => (
              <li key={hint} className="text-xs text-gray-700 font-semibold leading-relaxed">
                {idx + 1}. {hint}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={askAIDirectly}
            className="mt-2 inline-flex items-center gap-1 text-xs font-black text-steam-blue hover:text-steam-dark"
          >
            <span className="material-icons-round text-sm">refresh</span>
            让 AI 再问一题
          </button>
        </div>
      ) : null}
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={submission.placeholder}
        className="w-full min-h-[96px] text-sm p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-steam-blue/30"
      />
      <button
        type="button"
        onClick={handleSave}
        disabled={!canSave}
        className={`w-full text-sm font-black rounded-lg py-2.5 transition-colors ${
          isSynced
            ? 'bg-gray-300 text-gray-700'
            : canSave
              ? 'bg-steam-dark text-white'
              : isDirty
                ? 'bg-steam-dark/10 text-steam-dark'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isSynced ? '已提交' : '提交记录'}
      </button>
      {soloResult ? (
        <div className="rounded-lg border border-steam-yellow/40 bg-steam-yellow/10 p-2.5 space-y-1.5">
          <div className="text-xs font-black text-steam-dark flex items-center gap-1.5">
            <span className="material-icons-round text-sm">emoji_objects</span>
            术语理解评估（SOLO）
          </div>
          <div className="text-xs font-black text-steam-blue">{soloResult.label}</div>
          <p className="text-xs font-semibold text-gray-700 leading-relaxed">{soloResult.summary}</p>
          <div className="text-[11px] font-semibold text-gray-600">本次命中词汇：</div>
          {soloResult.recognizedTerms.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {soloResult.recognizedTerms.map((term) => (
                <span key={term} className="px-2 py-1 rounded-full bg-white border border-steam-dark/20 text-[11px] font-black text-steam-dark">
                  {term}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-[11px] font-semibold text-gray-500">暂未命中词汇表术语。</div>
          )}
          {overallSolo ? (
            <div className="mt-1 rounded-md border border-white/70 bg-white/80 p-2">
              <div className="text-[11px] font-black text-steam-dark">{overallSolo.label}</div>
              <div className="text-[11px] font-semibold text-gray-600">{overallSolo.summary}</div>
            </div>
          ) : null}
        </div>
      ) : null}
      {savedAt && <div className="text-[10px] text-gray-400">已保存：{savedAt}</div>}
    </div>
  );
};

const AITriggerButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="ai-trigger-btn inline-flex items-center gap-1.5 text-[11px] font-black text-steam-dark bg-steam-yellow/70 border border-steam-dark/20 px-2.5 py-1 rounded-full"
    aria-label="打开 AI 助教"
  >
    <span className="material-icons-round text-[14px]">smart_toy</span>
    AI助教
  </button>
);

const AIAssistantPanel: React.FC<{
  isOpen: boolean;
  module: Module;
  messages: AIChatMessage[];
  ability: number;
  context: { lessonId: number; segmentId: string; segmentTitle: string } | null;
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onClose: () => void;
}> = ({ isOpen, module, messages, ability, context, input, onInputChange, onSend, onClose }) => {
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, isOpen]);

  const handleKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/25 backdrop-blur-[1px] z-[55] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={`fixed z-[60] top-[76px] right-0 bottom-0 w-full sm:w-[420px] bg-white border-l-2 border-steam-dark/15 shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="px-4 py-3 border-b border-gray-200 bg-steam-dark text-white">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-black hover:bg-white/25 transition-colors mb-2"
            >
              <span className="material-icons-round text-sm">keyboard_return</span>
              返回学习界面
            </button>
            <div className="flex items-start gap-3">
              <div>
                <div className="text-sm font-black flex items-center gap-2">
                  <span className="material-icons-round text-base">smart_toy</span>
                  AI 学习助教
                </div>
                <div className="text-[11px] font-semibold mt-1 opacity-90">
                  当前阶段：{module.phase} · 难度：{abilityLabel(ability)}
                </div>
                <div className="text-[11px] font-semibold mt-1 opacity-80">
                  当前上下文：{context?.segmentTitle ?? module.title}
                </div>
              </div>
            </div>
          </div>

          <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-paper-bg/40">
            {messages.length === 0 ? (
              <div className="text-xs font-semibold text-gray-500 bg-white border border-gray-200 rounded-xl p-3">
                点击任意题目右侧的闪烁 AI 图标，或先提交一次答案，我会根据你的表现自动追问。
              </div>
            ) : null}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`rounded-xl px-3 py-2 border text-sm leading-relaxed ${
                  message.role === 'ai'
                    ? 'bg-white border-gray-200 text-gray-700'
                    : 'bg-steam-blue/10 border-steam-blue/20 text-steam-dark'
                }`}
              >
                <div className="text-[10px] font-black mb-1 text-gray-500">
                  {message.role === 'ai' ? 'AI 助教' : '学生输入'} · {toCnLessonLabel(message.lessonId)} · {message.segmentTitle}
                </div>
                <div className="font-semibold whitespace-pre-wrap">{message.content}</div>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-200 p-3 bg-white">
            <textarea
              value={input}
              onChange={(event) => onInputChange(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="继续和 AI 对话（Cmd/Ctrl + Enter 发送）"
              className="w-full min-h-[74px] text-sm p-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-steam-blue/30 resize-y"
            />
            <button
              type="button"
              onClick={onSend}
              className="w-full mt-2 rounded-lg bg-steam-blue text-white text-sm font-black py-2.5"
            >
              发送给 AI 助教
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
