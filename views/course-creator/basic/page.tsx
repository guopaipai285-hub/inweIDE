import React from 'react';
import { useNavigate } from '../../CourseCreatorView';
import { Header } from '../Header';
import { StepIndicator } from '../StepIndicator';
import { EntryDifficulty, useCourseDraft } from '../CourseDraftContext';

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

  return (
    <div className="bg-background-light min-h-screen flex flex-col font-sans">
      <Header themeColor="teal" />

      <main className="flex-1 py-10 px-4 md:px-8 max-w-6xl mx-auto w-full">
        <StepIndicator currentStep={2} />

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 font-display">填写课程基础信息</h1>
              <p className="text-slate-500 mt-1">统一规范课程元信息，便于后续进入教研审核与平台归档。</p>
            </div>
            {draft.integration.projectTitle ? (
              <div className="px-3 py-2 rounded-lg bg-primary-teal/10 text-primary-teal text-sm font-semibold">
                关联项目：{draft.integration.projectTitle}
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">课程名称</span>
              <input
                value={draft.basicInfo.title}
                onChange={(e) => updateBasicInfo({ title: e.target.value })}
                placeholder="例如：AI+机器人创新实践"
                className="w-full h-11 px-4 rounded-lg border border-slate-200 focus:border-primary-teal outline-none"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">学段/年级</span>
              <input
                value={draft.basicInfo.grade}
                onChange={(e) => updateBasicInfo({ grade: e.target.value })}
                placeholder="例如：初中七年级"
                className="w-full h-11 px-4 rounded-lg border border-slate-200 focus:border-primary-teal outline-none"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">学科归属</span>
              <select
                value={draft.basicInfo.subject}
                onChange={(e) => updateBasicInfo({ subject: e.target.value })}
                className="w-full h-11 px-4 rounded-lg border border-slate-200 focus:border-primary-teal outline-none"
              >
                <option value="">请选择学科</option>
                {subjects.map((subject) => (
                  <option value={subject} key={subject}>{subject}</option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">总课时</span>
              <input
                value={draft.basicInfo.classHours}
                onChange={(e) => updateBasicInfo({ classHours: e.target.value })}
                placeholder="例如：8课时"
                className="w-full h-11 px-4 rounded-lg border border-slate-200 focus:border-primary-teal outline-none"
              />
            </label>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">录入难度</h3>
            {isFixedStandardMode ? (
              <div className="rounded-xl border border-primary-teal bg-primary-teal/5 p-4">
                <div className="font-semibold text-slate-900">标准录入（固定）</div>
                <div className="text-xs text-slate-600 mt-1">活动/体验 与 社团/兴趣 两类课程统一使用标准录入，不启用轻量和进阶模式。</div>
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
                        ? 'border-primary-teal bg-primary-teal/5'
                        : 'border-slate-200 hover:border-primary-teal/50'
                    }`}
                  >
                    <div className="font-semibold text-slate-900">{option.title}</div>
                    <div className="text-xs text-slate-500 mt-1">{option.helper}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 mt-6">
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">课程简介</span>
              <textarea
                value={draft.basicInfo.summary}
                onChange={(e) => updateBasicInfo({ summary: e.target.value })}
                rows={4}
                placeholder="面向教师与审核者，概述课程价值、实施方式与预期成果。"
                className="w-full p-4 rounded-lg border border-slate-200 focus:border-primary-teal outline-none resize-y"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-700">核心学习目标（每行一条）</span>
              <textarea
                value={draft.basicInfo.objectives}
                onChange={(e) => updateBasicInfo({ objectives: e.target.value })}
                rows={5}
                placeholder={'示例：\n1. 理解机器人结构与控制逻辑\n2. 能进行简单原型设计与迭代\n3. 完成团队协作与成果表达'}
                className="w-full p-4 rounded-lg border border-slate-200 focus:border-primary-teal outline-none resize-y"
              />
            </label>
          </div>
        </div>

        <div className="mt-8 flex justify-between items-center">
          <button
            onClick={() => navigate('/course-dev')}
            className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-600 font-semibold hover:bg-slate-50"
          >
            上一步
          </button>
          <button
            onClick={() => navigate(nextPath)}
            className="px-8 py-2.5 rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green text-white font-bold shadow-[0_14px_28px_rgba(15,160,189,0.22)] hover:brightness-105"
          >
            {draft.courseType === 'pbl' ? '下一步：核心设计' : '下一步：快速录入'}
          </button>
        </div>
      </main>
    </div>
  );
}
