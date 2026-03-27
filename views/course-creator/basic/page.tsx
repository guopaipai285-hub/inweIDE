import React from 'react';
import { useNavigate } from '../../CourseCreatorView';
import { Header } from '../Header';
import { StepIndicator } from '../StepIndicator';
import { EntryDifficulty, useCourseDraft } from '../CourseDraftContext';
import { COURSE_CREATOR_THEME, COURSE_CREATOR_WIDTHS } from '../courseCreatorTheme';

const subjects = ['信息科技', '科学', '综合实践', '劳动', '语文', '数学', '英语', '跨学科'];
const difficultyOptions: { id: EntryDifficulty; title: string; helper: string }[] = [
  { id: 'easy', title: '轻量录入（推荐）', helper: '只填关键项，约 5-8 分钟完成。' },
  { id: 'normal', title: '标准录入', helper: '增加活动与评价项，约 10-15 分钟完成。' },
  { id: 'advanced', title: '进阶录入', helper: '补充分层支持与拓展任务，适合深度备课。' },
];

export default function BasicInfoPage() {
  const navigate = useNavigate();
  const { draft, updateBasicInfo, updatePreferences } = useCourseDraft();
  const isFixedStandardMode = draft.courseType === 'activity' || draft.courseType === 'club';

  const nextPath = draft.courseType === 'pbl' ? '/design' : '/quick-design';

  React.useEffect(() => {
    if (isFixedStandardMode && draft.preferences.entryDifficulty !== 'normal') {
      updatePreferences({ entryDifficulty: 'normal' });
    }
  }, [isFixedStandardMode, draft.preferences.entryDifficulty, updatePreferences]);

  const handleGoHome = () => {
    window.dispatchEvent(new CustomEvent('futureide:course-creator-home-request'));
  };

  return (
    <div className={COURSE_CREATOR_THEME.pageClass}>
      <Header themeColor="teal" onBack={handleGoHome} />

      <main className="flex-1 px-4 py-8 md:px-8 md:py-10">
        <div className="mx-auto w-full" style={{ maxWidth: `${COURSE_CREATOR_WIDTHS.content}px` }}>
          <StepIndicator currentStep={2} />

          <section className={`${COURSE_CREATOR_THEME.heroCard} p-6 md:p-8`}>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="text-sm font-black uppercase tracking-widest text-steam-blue">基础信息</div>
                <h1 className="mt-2 font-display text-3xl font-black text-steam-dark md:text-4xl">先把课程骨架立起来</h1>
                <p className="mt-3 max-w-2xl text-base font-medium leading-7 text-gray-600">
                  这一页负责确定课程名称、学段、学科、总课时和核心目标，后面的设计与预览都会基于这里的内容展开。
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className={COURSE_CREATOR_THEME.tag}>当前类型：{draft.courseType}</span>
                {draft.integration.projectTitle ? <span className={COURSE_CREATOR_THEME.tag}>关联项目：{draft.integration.projectTitle}</span> : null}
              </div>
            </div>
          </section>

          <section className={`${COURSE_CREATOR_THEME.panelCard} mt-8 p-6 md:p-8`}>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <label className="space-y-2">
              <span className={COURSE_CREATOR_THEME.fieldLabel}>课程名称</span>
              <input
                value={draft.basicInfo.title}
                onChange={(e) => updateBasicInfo({ title: e.target.value })}
                placeholder="例如：AI+机器人创新实践"
                className={COURSE_CREATOR_THEME.input}
              />
            </label>

            <label className="space-y-2">
              <span className={COURSE_CREATOR_THEME.fieldLabel}>学段/年级</span>
              <input
                value={draft.basicInfo.grade}
                onChange={(e) => updateBasicInfo({ grade: e.target.value })}
                placeholder="例如：初中七年级"
                className={COURSE_CREATOR_THEME.input}
              />
            </label>

            <label className="space-y-2">
              <span className={COURSE_CREATOR_THEME.fieldLabel}>学科归属</span>
              <select
                value={draft.basicInfo.subject}
                onChange={(e) => updateBasicInfo({ subject: e.target.value })}
                className={COURSE_CREATOR_THEME.select}
              >
                <option value="">请选择学科</option>
                {subjects.map((subject) => (
                  <option value={subject} key={subject}>{subject}</option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className={COURSE_CREATOR_THEME.fieldLabel}>总课时</span>
              <input
                value={draft.basicInfo.classHours}
                onChange={(e) => updateBasicInfo({ classHours: e.target.value })}
                placeholder="例如：8课时"
                className={COURSE_CREATOR_THEME.input}
              />
            </label>
            </div>

            <div className="mt-8 rounded-[1.75rem] border-2 border-steam-dark/10 bg-paper-bg/70 p-5">
            <h3 className="mb-3 text-sm font-black text-steam-dark">录入难度</h3>
            {isFixedStandardMode ? (
              <div className="rounded-2xl border-2 border-steam-blue/20 bg-white p-4">
                <div className="font-black text-steam-dark">标准录入（固定）</div>
                <div className="mt-1 text-xs font-semibold text-gray-600">活动/体验 与 社团/兴趣 两类课程统一使用标准录入。</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {difficultyOptions.map((option) => (
                  <button
                    type="button"
                    key={option.id}
                    onClick={() => updatePreferences({ entryDifficulty: option.id })}
                    className={`text-left p-4 rounded-xl border transition-all ${
                      draft.preferences.entryDifficulty === option.id
                        ? 'border-steam-dark bg-white shadow-cartoon-sm'
                        : 'border-steam-dark/10 bg-white hover:border-steam-blue/40'
                    }`}
                  >
                    <div className="font-black text-steam-dark">{option.title}</div>
                    <div className="mt-1 text-xs font-semibold text-gray-500">{option.helper}</div>
                  </button>
                ))}
              </div>
            )}
            </div>

            <div className="grid grid-cols-1 gap-6 mt-8">
            <label className="space-y-2">
              <span className={COURSE_CREATOR_THEME.fieldLabel}>课程简介</span>
              <textarea
                value={draft.basicInfo.summary}
                onChange={(e) => updateBasicInfo({ summary: e.target.value })}
                rows={4}
                placeholder="面向教师与审核者，概述课程价值、实施方式与预期成果。"
                className={COURSE_CREATOR_THEME.textarea}
              />
            </label>

            <label className="space-y-2">
              <span className={COURSE_CREATOR_THEME.fieldLabel}>核心学习目标（每行一条）</span>
              <textarea
                value={draft.basicInfo.objectives}
                onChange={(e) => updateBasicInfo({ objectives: e.target.value })}
                rows={5}
                placeholder={'示例：\n1. 理解机器人结构与控制逻辑\n2. 能进行简单原型设计与迭代\n3. 完成团队协作与成果表达'}
                className={COURSE_CREATOR_THEME.textarea}
              />
            </label>
            </div>
          </section>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate('/course-dev')}
            className={COURSE_CREATOR_THEME.secondaryButton}
          >
            <span className="material-icons-round text-[18px]">arrow_back</span>
            上一步
          </button>
          <button
            onClick={() => navigate(nextPath)}
            className={COURSE_CREATOR_THEME.primaryButton}
          >
            {draft.courseType === 'pbl' ? '下一步：核心设计' : '下一步：快速录入'}
          </button>
          </div>
        </div>
      </main>
    </div>
  );
}
