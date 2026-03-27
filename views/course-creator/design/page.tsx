import React from 'react';
import { requestIDETextChat } from '../../../api';
import { cn } from '../../../utils/cn';
import { useNavigate } from '../../CourseCreatorView';
import { Header } from '../Header';
import { StepIndicator } from '../StepIndicator';
import { CourseDraft, EntryDifficulty, useCourseDraft } from '../CourseDraftContext';
import { COURSE_CREATOR_THEME, COURSE_CREATOR_WIDTHS } from '../courseCreatorTheme';

const modeLabel: Record<EntryDifficulty, string> = {
  easy: '轻量录入',
  normal: '标准录入',
  advanced: '进阶录入',
};

const modeHint: Record<EntryDifficulty, string> = {
  easy: '聚焦问题定义与成果方向，快速成稿。',
  normal: '补齐执行流程与评价依据，便于直接落地。',
  advanced: '补充分层支持、扩展任务与项目治理策略。',
};

const DESIGN_AI_PANEL_WIDTH = 420;

type AssistantMessage = {
  id: string;
  role: 'ai' | 'user';
  text: string;
};

const assistantQuickPrompts = [
  '帮我补齐项目执行表',
  '把活动流程拆成可执行步骤',
  '帮我生成评价量规',
];

function createAssistantIntro(draft: CourseDraft): AssistantMessage {
  return {
    id: 'assistant-intro',
    role: 'ai',
    text: `我是项目执行表 AI 助手。你可以让我帮你补齐核心任务、活动流程、预期成果与评价量规。当前课程：${draft.basicInfo.title.trim() || '未命名课程'}。`,
  };
}

function buildAssistantContext(draft: CourseDraft, mode: EntryDifficulty): Record<string, string> {
  const ctx: Record<string, string> = {
    mode: modeLabel[mode],
  };
  if (draft.basicInfo.title) ctx.courseTitle = draft.basicInfo.title;
  if (draft.basicInfo.subject) ctx.subject = draft.basicInfo.subject;
  if (draft.basicInfo.grade) ctx.grade = draft.basicInfo.grade;
  if (draft.basicInfo.summary) ctx.summary = draft.basicInfo.summary;
  if (draft.basicInfo.objectives) ctx.objectives = draft.basicInfo.objectives;
  if (draft.coreDesign.drivingQuestion) ctx.drivingQuestion = draft.coreDesign.drivingQuestion;
  if (draft.coreDesign.scenario) ctx.scenario = draft.coreDesign.scenario;
  if (draft.coreDesign.finalProduct) ctx.finalProduct = draft.coreDesign.finalProduct;
  if (draft.coreDesign.milestones) ctx.milestones = draft.coreDesign.milestones;
  if (draft.quickDesign.coreTask) ctx.coreTask = draft.quickDesign.coreTask;
  if (draft.quickDesign.activityFlow) ctx.activityFlow = draft.quickDesign.activityFlow;
  if (draft.quickDesign.expectedOutcome) ctx.expectedOutcome = draft.quickDesign.expectedOutcome;
  if (draft.quickDesign.assessment) ctx.assessment = draft.quickDesign.assessment;
  return ctx;
}

function buildAssistantFallbackReply(input: string, draft: CourseDraft) {
  const title = draft.basicInfo.title.trim() || '当前课程';
  const drivingQuestion = draft.coreDesign.drivingQuestion.trim() || '围绕一个真实校园问题展开探究与产出';
  const product = draft.coreDesign.finalProduct || '实物模型';
  const subject = draft.basicInfo.subject.trim() || '综合实践';

  if (input.includes('评价') || input.includes('量规')) {
    return [
      '可以先用这版评价量规：',
      '1. 问题理解：能准确说清任务目标、对象和限制条件。',
      '2. 过程参与：分工明确，能按步骤推进并及时记录。',
      '3. 成果质量：最终产出完整，能够回应真实问题。',
      '4. 表达反思：能清楚说明方案依据、改进点和下一步。',
    ].join('\n');
  }

  if (input.includes('流程') || input.includes('步骤')) {
    return [
      '可以把活动流程写成这四段：',
      '1. 导入：用真实情境快速唤起问题意识。',
      '2. 探究：围绕关键任务收集信息、讨论方案。',
      '3. 制作：完成作品或方案，并进行迭代优化。',
      '4. 展示：汇报成果，依据评价标准进行复盘。',
    ].join('\n');
  }

  return [
    `先给你一版《${title}》项目执行表可直接用的内容：`,
    `核心任务定义：围绕“${drivingQuestion}”，完成一份可展示、可解释的${product}，并说明设计依据。`,
    `活动流程：导入情境 → 明确任务 → 小组探究 → 方案制作 → 展示反馈 → 反思改进。`,
    `预期成果与证据：提交${product}、过程记录单、展示说明；通过作品完整度、表达清晰度和任务达成度进行判断。`,
    `评价量规：从问题理解、${subject}知识运用、协作执行、成果表达四个维度进行评价。`,
  ].join('\n');
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  rows?: number;
}) {
  return (
    <label className="block space-y-2">
      <span className={COURSE_CREATOR_THEME.fieldLabel}>{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className={COURSE_CREATOR_THEME.textarea}
      />
    </label>
  );
}

export default function CoreDesignPage() {
  const navigate = useNavigate();
  const { draft, updateCoreDesign, updateQuickDesign } = useCourseDraft();
  const mode = draft.preferences.entryDifficulty;
  const [isAssistantOpen, setIsAssistantOpen] = React.useState(false);
  const [assistantInput, setAssistantInput] = React.useState('');
  const [assistantMessages, setAssistantMessages] = React.useState<AssistantMessage[]>(() => [createAssistantIntro(draft)]);
  const [isAssistantLoading, setIsAssistantLoading] = React.useState(false);
  const assistantEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    assistantEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [assistantMessages, isAssistantOpen]);

  React.useEffect(() => {
    if (draft.courseType !== 'pbl') navigate('/quick-design');
  }, [draft.courseType, navigate]);

  React.useEffect(() => {
    setAssistantMessages((prev) => {
      if (prev.length !== 1 || prev[0]?.id !== 'assistant-intro') return prev;
      return [createAssistantIntro(draft)];
    });
  }, [draft.basicInfo.title]);

  const shellMaxWidth = isAssistantOpen
    ? COURSE_CREATOR_WIDTHS.content + DESIGN_AI_PANEL_WIDTH + 24
    : COURSE_CREATOR_WIDTHS.content;

  const handleOpenAssistant = () => {
    setIsAssistantOpen(true);
  };

  const handleSendAssistant = async (prompt?: string) => {
    const text = (prompt ?? assistantInput).trim();
    if (!text || isAssistantLoading) return;

    if (!isAssistantOpen) setIsAssistantOpen(true);

    const nextMessages: AssistantMessage[] = [
      ...assistantMessages,
      { id: `user-${Date.now()}`, role: 'user', text },
    ];

    setAssistantMessages(nextMessages);
    setAssistantInput('');
    setIsAssistantLoading(true);

    try {
      const response = await requestIDETextChat({
        projectId: draft.integration.projectId || `course-creator-${draft.basicInfo.title.trim() || 'pbl'}`,
        stage: 'engineering',
        messages: nextMessages.map(({ role, text: messageText }) => ({ role, text: messageText })),
        scene: 'COURSE_CREATOR_DESIGN',
        context: buildAssistantContext(draft, mode),
      });

      setAssistantMessages([
        ...nextMessages,
        { id: `ai-${Date.now()}`, role: 'ai', text: response.text },
      ]);
    } catch (error) {
      console.error('Course creator AI chat error:', error);
      setAssistantMessages([
        ...nextMessages,
        { id: `ai-fallback-${Date.now()}`, role: 'ai', text: buildAssistantFallbackReply(text, draft) },
      ]);
    } finally {
      setIsAssistantLoading(false);
    }
  };

  const handleGoHome = () => {
    window.dispatchEvent(new CustomEvent('futureide:course-creator-home-request'));
  };

  return (
    <div className={COURSE_CREATOR_THEME.pageClass}>
      <Header themeColor="teal" onBack={handleGoHome} />

      <main className="flex-1 px-4 py-8 md:px-8 md:py-10">
        <div className="mx-auto w-full" style={{ maxWidth: `${shellMaxWidth}px` }}>
          <StepIndicator currentStep={3} />

          <div className={cn(
            'mt-8 grid grid-cols-1 gap-6',
            isAssistantOpen && 'xl:grid-cols-[minmax(0,1fr)_420px] xl:items-start',
          )}>
            <div className="min-w-0">
              <section className={`${COURSE_CREATOR_THEME.heroCard} p-6 md:p-8`}>
                <div className="text-xs font-black uppercase tracking-widest text-steam-blue">PBL 核心设计</div>
                <h1 className="mt-2 font-display text-3xl font-black text-steam-dark md:text-4xl">真实问题驱动 + 项目化实施</h1>
                <p className="mt-3 text-base font-medium text-gray-600">当前模式：{modeLabel[mode]}。{modeHint[mode]}</p>
              </section>

              <section className={`${COURSE_CREATOR_THEME.panelCard} mt-8 p-6 md:p-8`}>
                <div className="mb-6 rounded-[1.75rem] border-2 border-steam-dark/10 bg-paper-bg/70 p-5">
                  <div className="font-black text-steam-dark">问题定义表（必填）</div>
                  <div className="mt-1 text-xs font-semibold text-gray-600">这部分决定项目是否“真问题、真任务、真产出”。</div>
                  <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <TextField
                      label="驱动问题"
                      value={draft.coreDesign.drivingQuestion}
                      onChange={(value) => updateCoreDesign({ drivingQuestion: value })}
                      rows={3}
                      placeholder="例如：我们如何为校园设计一个低成本、可落地的节能方案？"
                    />
                    <TextField
                      label="真实情境"
                      value={draft.coreDesign.scenario}
                      onChange={(value) => updateCoreDesign({ scenario: value })}
                      rows={3}
                      placeholder="用 3-4 句话写清问题背景、目标对象和真实约束。"
                    />
                    <label className="block space-y-2">
                      <span className={COURSE_CREATOR_THEME.fieldLabel}>最终产品形式</span>
                      <select
                        value={draft.coreDesign.finalProduct}
                        onChange={(e) => updateCoreDesign({ finalProduct: e.target.value as typeof draft.coreDesign.finalProduct })}
                        className={COURSE_CREATOR_THEME.select}
                      >
                        <option>实物模型</option>
                        <option>研究报告</option>
                        <option>多媒体展示</option>
                        <option>软件/APP原型</option>
                        <option>社区行动方案</option>
                      </select>
                    </label>
                    <TextField
                      label="里程碑（每行一项）"
                      value={draft.coreDesign.milestones}
                      onChange={(value) => updateCoreDesign({ milestones: value })}
                      rows={4}
                      placeholder={'第1课时：问题理解与分组\n第2课时：方案设计与验证\n第3课时：制作迭代\n第4课时：展示反思'}
                    />
                  </div>
                </div>

                {mode !== 'easy' ? (
                  <div className="mb-6 rounded-[1.75rem] border-2 border-steam-dark/10 bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="font-black text-steam-dark">项目执行表（标准）</div>
                        <div className="mt-1 text-xs font-semibold text-gray-600">把“做什么、怎么做、怎么评”明确下来，便于教学执行。</div>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenAssistant}
                        className="inline-flex items-center gap-2 rounded-2xl border-2 border-steam-dark bg-[#dff8fb] px-4 py-2.5 text-sm font-black text-steam-blue shadow-cartoon-sm transition-all hover:-translate-y-0.5 hover:shadow-cartoon"
                      >
                        <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                        AI助手
                      </button>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                      <TextField
                        label="核心任务定义"
                        value={draft.quickDesign.coreTask}
                        onChange={(value) => updateQuickDesign({ coreTask: value })}
                        rows={3}
                        placeholder="写出学生要完成的核心任务与完成标准。"
                      />
                      <TextField
                        label="活动流程（建议按时间段）"
                        value={draft.quickDesign.activityFlow}
                        onChange={(value) => updateQuickDesign({ activityFlow: value })}
                        rows={4}
                        placeholder={'导入10分钟：...\n任务实践20分钟：...\n展示反馈10分钟：...\n复盘5分钟：...'}
                      />
                      <TextField
                        label="预期成果与证据"
                        value={draft.quickDesign.expectedOutcome}
                        onChange={(value) => updateQuickDesign({ expectedOutcome: value })}
                        rows={3}
                        placeholder="说明学生最终提交什么，以及你用什么证据判断达成。"
                      />
                      <TextField
                        label="评价量规"
                        value={draft.quickDesign.assessment}
                        onChange={(value) => updateQuickDesign({ assessment: value })}
                        rows={3}
                        placeholder="例如：过程观察 + 阶段产出检查 + 成果答辩。"
                      />
                    </div>
                  </div>
                ) : null}

                {mode === 'advanced' ? (
                  <div className="rounded-[1.75rem] border-2 border-steam-dark/10 bg-white p-5">
                    <div className="font-black text-steam-dark">治理与扩展表（进阶）</div>
                    <div className="mt-1 text-xs font-semibold text-gray-600">用于处理分层支持、风险预案和项目外延应用。</div>
                    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                      <TextField
                        label="分层支持策略"
                        value={draft.quickDesign.supportPlan}
                        onChange={(value) => updateQuickDesign({ supportPlan: value })}
                        rows={3}
                        placeholder="基础组、标准组、挑战组分别给出支持任务和验收方式。"
                      />
                      <TextField
                        label="扩展任务与迁移应用"
                        value={draft.quickDesign.extension}
                        onChange={(value) => updateQuickDesign({ extension: value })}
                        rows={3}
                        placeholder="写清跨学科联动、校内外展示或后续迭代计划。"
                      />
                    </div>
                  </div>
                ) : null}
              </section>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => navigate('/basic')}
                  className={COURSE_CREATOR_THEME.secondaryButton}
                >
                  <span className="material-icons-round text-[18px]">arrow_back</span>
                  上一步
                </button>
                <button
                  onClick={() => navigate('/preview')}
                  className={COURSE_CREATOR_THEME.primaryButton}
                >
                  生成对话预览
                </button>
              </div>
            </div>

            {isAssistantOpen ? (
              <aside className="xl:sticky xl:top-8">
                <section className={`${COURSE_CREATOR_THEME.panelCard} flex min-h-[560px] flex-col p-5 md:min-h-[640px] md:p-6 xl:h-[760px]`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-2 rounded-full bg-steam-blue/10 px-3 py-1 text-xs font-black text-steam-blue">
                        <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                        AI助手
                      </div>
                      <h2 className="mt-3 text-xl font-black text-steam-dark">项目执行表助手</h2>
                      <p className="mt-1 text-sm font-medium text-gray-500">帮你补齐核心任务、活动流程、成果证据和评价量规。</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAssistantOpen(false)}
                      className="inline-flex size-10 items-center justify-center rounded-2xl border-2 border-steam-dark/10 bg-white text-gray-500 transition-colors hover:bg-paper-bg hover:text-steam-dark"
                    >
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className={COURSE_CREATOR_THEME.tag}>当前模式：{modeLabel[mode]}</span>
                    <span className={COURSE_CREATOR_THEME.tag}>当前课程：{draft.basicInfo.title.trim() || '未命名课程'}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {assistantQuickPrompts.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleSendAssistant(item)}
                        className="rounded-full border border-steam-blue/20 bg-steam-blue/5 px-3 py-1.5 text-xs font-black text-steam-blue transition-colors hover:bg-steam-blue/10"
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
                    {assistantMessages.map((message) => (
                      <div key={message.id} className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                        <div
                          className={cn(
                            'max-w-[88%] rounded-[1.5rem] px-4 py-3 text-sm leading-7',
                            message.role === 'user'
                              ? 'bg-steam-blue text-white'
                              : 'border border-steam-dark/10 bg-paper-bg text-steam-dark',
                          )}
                        >
                          <div className="whitespace-pre-wrap">{message.text}</div>
                        </div>
                      </div>
                    ))}

                    {isAssistantLoading ? (
                      <div className="flex justify-start">
                        <div className="rounded-[1.5rem] border border-steam-dark/10 bg-paper-bg px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="size-2 rounded-full bg-steam-blue animate-bounce" />
                            <span className="size-2 rounded-full bg-steam-blue animate-bounce [animation-delay:120ms]" />
                            <span className="size-2 rounded-full bg-steam-blue animate-bounce [animation-delay:240ms]" />
                          </div>
                        </div>
                      </div>
                    ) : null}

                    <div ref={assistantEndRef} />
                  </div>

                  <div className="mt-4 border-t border-steam-dark/10 pt-4">
                    <div className="flex gap-2">
                      <input
                        value={assistantInput}
                        onChange={(e) => setAssistantInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            void handleSendAssistant();
                          }
                        }}
                        placeholder="例如：帮我补一版活动流程"
                        className="h-12 flex-1 rounded-2xl border-2 border-steam-dark/10 bg-white px-4 text-sm text-steam-dark outline-none transition-colors focus:border-steam-blue"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSendAssistant()}
                        disabled={isAssistantLoading || !assistantInput.trim()}
                        className="inline-flex h-12 items-center justify-center rounded-2xl border-2 border-steam-dark bg-steam-yellow px-4 text-sm font-black text-steam-dark shadow-cartoon-sm transition-all hover:-translate-y-0.5 hover:shadow-cartoon disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                      >
                        发送
                      </button>
                    </div>
                  </div>
                </section>
              </aside>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
