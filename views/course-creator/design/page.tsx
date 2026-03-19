import React from 'react';
import { useNavigate } from '../../CourseCreatorView';
import { Header } from '../Header';
import { StepIndicator } from '../StepIndicator';
import { EntryDifficulty, useCourseDraft } from '../CourseDraftContext';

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
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full p-3 rounded-lg border border-slate-200 focus:border-primary-teal outline-none resize-y"
      />
    </label>
  );
}

export default function CoreDesignPage() {
  const navigate = useNavigate();
  const { draft, updateCoreDesign, updateQuickDesign } = useCourseDraft();
  const mode = draft.preferences.entryDifficulty;

  React.useEffect(() => {
    if (draft.courseType !== 'pbl') navigate('/quick-design');
  }, [draft.courseType, navigate]);

  return (
    <div className="bg-background-light min-h-screen flex flex-col font-sans text-slate-900">
      <Header themeColor="teal" />

      <main className="flex-1 py-8 px-4 md:px-8 max-w-6xl mx-auto w-full">
        <StepIndicator currentStep={3} />

        <section className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8">
          <div className="flex flex-col gap-2 mb-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-primary-teal">PBL精准录入表</div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 font-display">真实问题驱动 + 项目化实施</h1>
            <p className="text-slate-600">当前模式：{modeLabel[mode]}。{modeHint[mode]}</p>
          </div>

          <div className="mb-6 rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="font-semibold text-slate-800">问题定义表（必填）</div>
            <div className="text-xs text-slate-600 mt-1">这部分决定项目是否“真问题、真任务、真产出”。</div>
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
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
                <span className="text-sm font-semibold text-slate-700">最终产品形式</span>
                <select
                  value={draft.coreDesign.finalProduct}
                  onChange={(e) => updateCoreDesign({ finalProduct: e.target.value as typeof draft.coreDesign.finalProduct })}
                  className="w-full h-11 px-4 rounded-lg border border-slate-200 focus:border-primary-teal outline-none"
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
            <div className="mb-6 rounded-xl border border-slate-200 p-4">
              <div className="font-semibold text-slate-800">项目执行表（标准）</div>
              <div className="text-xs text-slate-600 mt-1">把“做什么、怎么做、怎么评”明确下来，便于教学执行。</div>
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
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
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="font-semibold text-slate-800">治理与扩展表（进阶）</div>
              <div className="text-xs text-slate-600 mt-1">用于处理分层支持、风险预案和项目外延应用。</div>
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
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

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/basic')}
            className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-600 font-semibold hover:bg-slate-50"
          >
            上一步
          </button>
          <button
            onClick={() => navigate('/preview')}
            className="px-8 py-2.5 rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green text-white font-bold shadow-[0_14px_28px_rgba(15,160,189,0.22)] hover:brightness-105"
          >
            生成对话预览
          </button>
        </div>
      </main>
    </div>
  );
}
