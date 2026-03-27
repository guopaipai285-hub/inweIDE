import React from 'react';
import { useNavigate } from '../../CourseCreatorView';
import { Header } from '../Header';
import { StepIndicator } from '../StepIndicator';
import {
  CourseType,
  EntryDifficulty,
  NonPblCourseType,
  useCourseDraft,
} from '../CourseDraftContext';
import { COURSE_CREATOR_THEME, COURSE_CREATOR_WIDTHS } from '../courseCreatorTheme';

const pageTitle: Record<Exclude<CourseType, 'pbl'>, string> = {
  standard: '标准学科课程录入',
  activity: '活动/体验课程录入',
  club: '社团/兴趣课程录入',
};

const modeLabel: Record<EntryDifficulty, string> = {
  easy: '轻量录入',
  normal: '标准录入',
  advanced: '进阶录入',
};

function Field({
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

export default function QuickDesignPage() {
  const navigate = useNavigate();
  const {
    draft,
    updatePreferences,
    updateQuickDesign,
    updateTypedQuickDesign,
  } = useCourseDraft();

  React.useEffect(() => {
    if (draft.courseType === 'pbl') navigate('/design', { replace: true });
  }, [draft.courseType, navigate]);

  const courseType = draft.courseType as NonPblCourseType;
  const isFixedStandardMode = courseType === 'activity' || courseType === 'club';

  React.useEffect(() => {
    if (isFixedStandardMode && draft.preferences.entryDifficulty !== 'normal') {
      updatePreferences({ entryDifficulty: 'normal' });
    }
  }, [isFixedStandardMode, draft.preferences.entryDifficulty, updatePreferences]);

  const effectiveMode: EntryDifficulty = isFixedStandardMode ? 'normal' : draft.preferences.entryDifficulty;

  const setTyped = <T extends NonPblCourseType>(
    type: T,
    patch: Partial<typeof draft.typedQuickDesign[T]>,
    quickPatch?: Partial<typeof draft.quickDesign>,
  ) => {
    updateTypedQuickDesign(type, patch);
    if (quickPatch) updateQuickDesign(quickPatch);
  };

  const renderStandardForm = () => {
    const typed = draft.typedQuickDesign.standard;

    return (
      <div className="space-y-5">
        <div className="rounded-[1.75rem] border-2 border-steam-dark/10 bg-paper-bg/70 p-5">
          <div className="text-sm font-black text-steam-dark">学科精准录入表（{modeLabel[effectiveMode]}）</div>
          <p className="text-xs font-semibold text-gray-600 mt-1">
            {effectiveMode === 'easy' ? '聚焦知识主线与课堂路径，快速产出可执行教案。' : null}
            {effectiveMode === 'normal' ? '补齐误区、评价与结果证据，形成标准化录入方案。' : null}
            {effectiveMode === 'advanced' ? '新增分层与拓展治理字段，支持深度教研与分层实施。' : null}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Field
            label="单元主题"
            value={typed.unitTopic}
            onChange={(value) => setTyped('standard', { unitTopic: value }, {
              coreTask: value ? `围绕「${value}」完成概念理解与迁移练习。` : draft.quickDesign.coreTask,
            })}
            placeholder="例如：分式方程在真实问题中的应用"
            rows={2}
          />

          <Field
            label="核心知识链（每行一条）"
            value={typed.keyKnowledge}
            onChange={(value) => setTyped('standard', { keyKnowledge: value })}
            placeholder={'示例：\n概念辨析\n例题结构\n易错点定位\n迁移应用'}
            rows={4}
          />
        </div>

        {effectiveMode !== 'easy' ? (
          <Field
            label="常见误区与纠偏策略"
            value={typed.misconceptions}
            onChange={(value) => setTyped('standard', { misconceptions: value })}
            placeholder="例如：把公式套用当成理解；纠偏：反例对比 + 条件判断训练。"
            rows={3}
          />
        ) : null}

        <div className="rounded-[1.75rem] border-2 border-steam-dark/10 bg-white p-5">
          <div className="text-sm font-black text-steam-dark mb-3">课堂实施与迁移表</div>
          <div className="grid grid-cols-1 gap-4">
            <Field
              label="课堂任务路径（建议按时间段）"
              value={typed.practiceArrangement}
              onChange={(value) => setTyped('standard', { practiceArrangement: value }, {
                activityFlow: value,
              })}
              placeholder={'导入5分钟：...\n讲授15分钟：...\n练习15分钟：...\n小结5分钟：...'}
              rows={4}
            />

            <Field
              label="课后作业与迁移任务"
              value={typed.homeworkBridge}
              onChange={(value) => setTyped('standard', { homeworkBridge: value }, {
                expectedOutcome: value || draft.quickDesign.expectedOutcome,
              })}
              placeholder="例如：设计一道生活情境题并说明解题步骤。"
              rows={3}
            />

            {effectiveMode !== 'easy' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Field
                  label="核心任务定义"
                  value={draft.quickDesign.coreTask}
                  onChange={(value) => updateQuickDesign({ coreTask: value })}
                  placeholder="写清本课任务目标、完成标准与提交形式。"
                  rows={3}
                />
                <Field
                  label="评价方式"
                  value={draft.quickDesign.assessment}
                  onChange={(value) => updateQuickDesign({ assessment: value })}
                  placeholder="例如：过程观察 + 同伴互评 + 阶段产出评分"
                  rows={3}
                />
              </div>
            ) : null}
          </div>
        </div>

        {effectiveMode === 'advanced' ? (
          <div className="rounded-[1.75rem] border-2 border-steam-dark/10 bg-white p-5">
            <div className="text-sm font-black text-steam-dark mb-3">进阶治理表</div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Field
                label="分层支持策略"
                value={draft.quickDesign.supportPlan}
                onChange={(value) => updateQuickDesign({ supportPlan: value })}
                placeholder="基础组、标准组、挑战组分别给出支持动作与验收标准。"
                rows={3}
              />
              <Field
                label="拓展任务与跨学科延展"
                value={draft.quickDesign.extension}
                onChange={(value) => updateQuickDesign({ extension: value })}
                placeholder="例如：与信息科技/劳动学科联动，进行公开展示。"
                rows={3}
              />
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  const renderActivityForm = () => {
    const typed = draft.typedQuickDesign.activity;

    return (
      <div className="space-y-5">
        <div className="rounded-[1.75rem] border-2 border-steam-yellow/30 bg-steam-yellow/20 p-5">
          <div className="text-sm font-black text-steam-dark">活动脚本录入（标准模式）</div>
          <p className="text-xs font-semibold text-gray-700 mt-1">活动/体验课程固定使用标准录入。</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Field
            label="体验主题"
            value={typed.experienceTheme}
            onChange={(value) => setTyped('activity', { experienceTheme: value }, {
              coreTask: value ? `围绕「${value}」完成一次体验挑战。` : draft.quickDesign.coreTask,
            })}
            placeholder="例如：校园微生态观察与创作"
            rows={2}
          />

          <Field
            label="热身环节（5-8分钟）"
            value={typed.warmup}
            onChange={(value) => setTyped('activity', { warmup: value })}
            placeholder="例如：图片盲猜 + 快速投票，激活已有经验。"
            rows={2}
          />
        </div>

        <Field
          label="核心挑战任务"
          value={typed.challengeTask}
          onChange={(value) => setTyped('activity', { challengeTask: value }, {
            coreTask: value || draft.quickDesign.coreTask,
          })}
          placeholder="例如：小组在30分钟内完成观察记录卡+作品草图。"
          rows={3}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Field
            label="安全提醒与课堂规则"
            value={typed.safetyNotice}
            onChange={(value) => setTyped('activity', { safetyNotice: value })}
            placeholder="例如：户外活动不单独行动，工具使用按教师口令进行。"
            rows={3}
          />

          <Field
            label="反思引导问题"
            value={typed.reflectionPrompt}
            onChange={(value) => setTyped('activity', { reflectionPrompt: value }, {
              expectedOutcome: value ? `学生能结合反思问题说明自己的体验收获：${value}` : draft.quickDesign.expectedOutcome,
            })}
            placeholder="例如：今天你观察到的变化中，哪一点最值得继续研究？"
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Field
            label="活动流程串联"
            value={draft.quickDesign.activityFlow}
            onChange={(value) => updateQuickDesign({ activityFlow: value })}
            placeholder={'热身（8分钟）\n挑战任务（20分钟）\n展示交流（10分钟）\n反思迁移（7分钟）'}
            rows={4}
          />
          <Field
            label="评价方式"
            value={draft.quickDesign.assessment}
            onChange={(value) => updateQuickDesign({ assessment: value })}
            placeholder="例如：参与度观察 + 作品展示 + 反思记录"
            rows={3}
          />
        </div>
      </div>
    );
  };

  const renderClubForm = () => {
    const typed = draft.typedQuickDesign.club;

    return (
      <div className="space-y-5">
        <div className="rounded-[1.75rem] border-2 border-steam-green/30 bg-steam-green/10 p-5">
          <div className="text-sm font-black text-steam-dark">社团运行录入（标准模式）</div>
          <p className="text-xs font-semibold text-gray-700 mt-1">社团/兴趣课程固定使用标准录入。</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Field
            label="社团主题"
            value={typed.clubTopic}
            onChange={(value) => setTyped('club', { clubTopic: value }, {
              coreTask: value ? `围绕「${value}」完成社团作品制作。` : draft.quickDesign.coreTask,
            })}
            placeholder="例如：智能小车创客社·春季项目"
            rows={2}
          />

          <Field
            label="工具与材料清单"
            value={typed.toolList}
            onChange={(value) => setTyped('club', { toolList: value })}
            placeholder={'例如：\n开源主控板\n传感器套件\n基础手工工具'}
            rows={4}
          />
        </div>

        <Field
          label="创作冲刺安排（每行一周/一课时）"
          value={typed.creationSprint}
          onChange={(value) => setTyped('club', { creationSprint: value }, {
            activityFlow: value,
          })}
          placeholder={'第1次：需求确认与分工\n第2次：原型搭建\n第3次：调试优化\n第4次：展示发布'}
          rows={4}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Field
            label="展示发布计划"
            value={typed.showcasePlan}
            onChange={(value) => setTyped('club', { showcasePlan: value }, {
              expectedOutcome: value || draft.quickDesign.expectedOutcome,
            })}
            placeholder="例如：月末社团开放日路演 + 作品讲解板。"
            rows={3}
          />

          <Field
            label="社团运行机制"
            value={typed.operationPlan}
            onChange={(value) => setTyped('club', { operationPlan: value })}
            placeholder="例如：每次例会10分钟复盘，轮值组长负责材料盘点。"
            rows={3}
          />
        </div>

        <Field
          label="评价方式"
          value={draft.quickDesign.assessment}
          onChange={(value) => updateQuickDesign({ assessment: value })}
          placeholder="例如：作品完成度 + 协作表现 + 展示反馈"
          rows={2}
        />
      </div>
    );
  };

  const handleGoHome = () => {
    window.dispatchEvent(new CustomEvent('futureide:course-creator-home-request'));
  };

  return (
    <div className={COURSE_CREATOR_THEME.pageClass}>
      <Header themeColor="teal" onBack={handleGoHome} />

      <main className="flex-1 px-4 py-8 md:px-8 md:py-10">
        <div className="mx-auto w-full" style={{ maxWidth: `${COURSE_CREATOR_WIDTHS.content}px` }}>
        <StepIndicator currentStep={3} />

        <section className={`${COURSE_CREATOR_THEME.heroCard} p-6 md:p-8`}>
          <div className="flex flex-col gap-3">
            <div className="text-xs font-black uppercase tracking-widest text-steam-blue">分类型录入</div>
            <h1 className="font-display text-3xl font-black text-steam-dark md:text-4xl">{pageTitle[courseType]}</h1>
            <p className="text-base font-medium text-gray-600">
              当前模式：{modeLabel[effectiveMode]}。
              {isFixedStandardMode ? ' 该类型固定为标准录入。' : ' 可按轻量/标准/进阶切换录入精度。'}
            </p>
          </div>
        </section>

        <section className={`${COURSE_CREATOR_THEME.panelCard} mt-8 p-6 md:p-8`}>
          <div className="mb-6 rounded-[1.75rem] bg-paper-bg/70 border-2 border-steam-dark/10 p-5">
            <div className="font-black text-steam-dark">课程标准对齐提示（自动内置）</div>
            <ul className="mt-2 space-y-1 pl-5 text-sm font-medium text-gray-600 list-disc">
              <li>上海市项目化学习指导意见（2023）要求学科项目化学习课时占比不低于 5%。</li>
              <li>义务教育课程方案和课程标准（2022年版）强调核心素养导向与过程性评价。</li>
            </ul>
          </div>

          {courseType === 'standard' ? renderStandardForm() : null}
          {courseType === 'activity' ? renderActivityForm() : null}
          {courseType === 'club' ? renderClubForm() : null}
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
      </main>
    </div>
  );
}
