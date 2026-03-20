import React from 'react';
import { Header } from './Header';
import { StepIndicator } from './StepIndicator';
import { CourseTypeCard } from './CourseTypeCard';
import { useNavigate } from '../CourseCreatorView';
import { CourseType, EntryDifficulty, useCourseDraft } from './CourseDraftContext';

const modeByType: Record<CourseType, EntryDifficulty> = {
  pbl: 'normal',
  standard: 'normal',
  activity: 'normal',
  club: 'normal',
};

const courseTypeTitle: Record<CourseType, string> = {
  pbl: 'PBL 项目式学习',
  standard: '标准学科课程',
  activity: '活动/体验类课程',
  club: '社团/兴趣类课程',
};

const formatSavedAt = (value: string) => {
  if (!value) return '未保存';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '未保存';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

export default function SelectTypePage() {
  const navigate = useNavigate();
  const { draft, topicsByType, activeTopicId, createTopic, openTopic, deleteTopic, updatePreferences } = useCourseDraft();
  const [selectedType, setSelectedType] = React.useState<CourseType>(draft.courseType);

  React.useEffect(() => {
    setSelectedType(draft.courseType);
  }, [draft.courseType]);

  const historyTopics = React.useMemo(() => topicsByType[selectedType] ?? [], [selectedType, topicsByType]);

  const handleCreateTopic = () => {
    createTopic(selectedType);
    updatePreferences({ entryDifficulty: modeByType[selectedType] });
    navigate('/basic');
  };

  const handleOpenTopic = (topicId: string) => {
    openTopic(selectedType, topicId);
    navigate('/basic');
  };

  const handleDeleteTopic = (topicId: string) => {
    deleteTopic(selectedType, topicId);
  };

  const handleExit = () => {
    if (draft.integration.returnTo) {
      window.location.assign(draft.integration.returnTo);
      return;
    }
    navigate(-1);
  };

  const courseTypes = [
    {
      id: 'pbl',
      title: 'PBL 项目式学习',
      description: '以真实问题为驱动，引导学生进行跨学科深度探究与成果产出。',
      iconUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBD3_qbNSKmQhVI_2Lgjk4OBH7yNGnMORC3G_PA7Pu5LX5fWDFkQg9CSRqCWGzqNLWJr5R7E_Ot1NHvMBXbyVsHl6cDLIjUixijxOt4Vg_gB2KIkwdHeKQT7iVNtivMP6jsKCebS4EKHt3aF_Q4drFsMcheycdIo1MHw31338et55pS8AnMXmHpiAn_33gZ9l20VY3b2xHkMG0XMjAJf3C1yS3H45kY9UbhpebTV9npHw9kzYBS6cyb6l3UiqYdU1cijRBZNDr93aw',
      gradientFrom: 'from-primary-teal/10',
      gradientTo: 'to-cyan-400/10'
    },
    {
      id: 'standard',
      title: '标准学科课程',
      description: '紧扣国家课程大纲，通过系统化的教案设计实现学科教学目标。',
      iconUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAUJKQjGloLRjAYB0o2WWM4IVSy9ZKkwK-EUDRuaU4D993MOI1aed2QXHzM1Cs6RKs9oIl3lFyyolutJ25kWbiGDocvNbvAHoMlucuZW_A7Zslk75AJkxpH47qR8x9b7jY3YxF5qe3BPE0iFHbhw4s6doC4Zbk6-iVEsRJLrkoKg06Ofv9eDI8vXT99PmwaKpPEOXcGyHmsP1nJplekcVEW3efAvslU5-rje-OVkOEvYEi24WFZ2yr9gpw_LCY5A60yNUwd3_j2WQQ',
      gradientFrom: 'from-indigo-500/10',
      gradientTo: 'to-purple-400/10'
    },
    {
      id: 'activity',
      title: '活动/体验类课程',
      description: '强调沉浸式互动与具身学习，在各类实践活动中获得情感认知。',
      iconUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA-W042k8_N_XucMEyrR3e9BNHc_E5gNNG-PTw8ft45xJAd5I4xO6LTCftrYxFMhwsmH_dzL5FmNswDR2FSKUDjxrZvAr2D2IVEKaE_tUkJldtnvPCTdDxWa700kyKBvKKbG6qqbaqLGFFuoViwzXfhYCaQQ_p18VDyWkQWzBUsUY3wzDgmHNpUb2PoUybnjna5Wu6I8skhQ1ShMCFnJS2gkx5z59xcqFGmOBfakSYhmMA9wWqFAVotpy8nqMjdr3AvrnV3KqQyX0E',
      gradientFrom: 'from-orange-500/10',
      gradientTo: 'to-yellow-400/10'
    },
    {
      id: 'club',
      title: '社团/兴趣类课程',
      description: '丰富的课后延时服务选项，关注学生的个性特长与兴趣拓展。',
      iconUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBANNeXksWn5rXZsP18neHFRHc6tJ0Gjsj9AvMnu01Ur1FCX8sglJs8vExCKU-XvWirtIqIe6BINeVw337oI21bj4TDyVjegC8SCiYmAi9Gh7VlyDtr63_qUIntd-fBNdFJ8ABi0FsaaRiGMu9rHfsJEAzxEzYCnGy_J5aon4p6gKmkNZSUUsHw0ysHGAO799_aKiOoJgyQ6qweXacGTQFtzkrRrf4qjIIqoXTUqh79DCQmrEKycEgdrjKysePU7Irgb2HVrkgp370',
      gradientFrom: 'from-green-500/10',
      gradientTo: 'to-teal-400/10'
    }
  ];

  return (
    <div className="bg-background-light min-h-screen flex flex-col font-sans">
      <Header themeColor="teal" />
      <main className="flex-1 flex flex-col items-center justify-start py-12 px-4 relative max-w-7xl mx-auto w-full">
        <StepIndicator currentStep={1} />

        <div className="w-full flex flex-col items-center">
          <div className="flex w-full justify-between items-end mb-8 max-w-5xl">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-slate-900 font-display">开启您的教学旅程</h1>
              <p className="text-sm text-slate-500">先选课程类型，再进入新建或历史课题。</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 text-green-600 text-xs font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              自动保存中...
            </div>
          </div>

          {(draft.integration.projectTitle || draft.integration.projectId) && (
            <div className="mb-6 w-full max-w-5xl flex items-center gap-3">
              <span className="text-xs uppercase tracking-wider text-slate-500">主平台上下文</span>
              {draft.integration.projectTitle ? (
                <span className="text-xs px-2.5 py-1 rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green text-white font-semibold shadow-[0_10px_22px_rgba(15,160,189,0.18)]">
                  项目：{draft.integration.projectTitle}
                </span>
              ) : null}
              {draft.integration.projectId ? (
                <span className="text-xs px-2 py-1 rounded bg-slate-100 text-slate-600 font-semibold">
                  ID: {draft.integration.projectId}
                </span>
              ) : null}
            </div>
          )}

          <div className="mb-6 w-full max-w-5xl text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            说明：每个课程类型的数据完全独立保存；同一类型下可维护多个历史课题。
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl">
            {courseTypes.map(({ id, ...type }) => (
              <div key={id}>
                <CourseTypeCard
                  {...type}
                  isSelected={selectedType === id}
                  onSelect={() => setSelectedType(id as CourseType)}
                />
              </div>
            ))}
          </div>

          <section className="mt-8 w-full max-w-6xl bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500">当前类型</div>
                <h2 className="text-base font-bold text-slate-900 truncate">{courseTypeTitle[selectedType]}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCreateTopic}
                  className="h-9 px-4 rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green text-white text-sm font-semibold shadow-[0_12px_24px_rgba(15,160,189,0.22)] hover:brightness-105"
                >
                  新建课题
                </button>
                <span className="text-xs px-3 py-1 rounded-full bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green text-white font-semibold shadow-[0_10px_22px_rgba(15,160,189,0.18)]">
                  历史课题 {historyTopics.length}
                </span>
              </div>
            </div>

            <div className="mt-3 border-t border-slate-200 pt-3">
              <div className="text-xs text-slate-500 mb-2">历史文档入口</div>
              <div className="space-y-2 max-h-72 overflow-auto pr-1">
                {historyTopics.length === 0 ? (
                  <div className="text-xs text-slate-400 py-6 text-center border border-dashed border-slate-200 rounded-lg">
                    暂无历史课题
                  </div>
                ) : (
                  historyTopics.map((topic) => {
                    const isActive = draft.courseType === selectedType && activeTopicId === topic.id;
                    return (
                      <div
                        key={topic.id}
                        className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${
                          isActive
                            ? 'border-primary-teal bg-primary-teal/5'
                            : 'border-slate-200 hover:border-primary-teal/40 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenTopic(topic.id)}
                            className="flex-1 text-left min-w-0"
                          >
                            <div className="flex items-center gap-2">
                              <div className="text-sm font-semibold text-slate-800 truncate">{topic.title}</div>
                              <span className={`shrink-0 text-[10px] px-2 py-0.5 rounded ${topic.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                {topic.status === 'published' ? '已发布' : '草稿'}
                              </span>
                            </div>
                            <div className="mt-1 text-[11px] text-slate-500">最近更新：{formatSavedAt(topic.lastSavedAt)}</div>
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              handleDeleteTopic(topic.id);
                            }}
                            className="shrink-0 h-7 px-2.5 rounded-lg border border-rose-200 text-rose-600 text-[11px] font-semibold hover:bg-rose-50"
                          >
                            删除
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>

          <div className="mt-12 w-full max-w-6xl flex flex-wrap justify-between items-center gap-3">
            <button
              onClick={handleExit}
              className="px-8 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-bold hover:bg-slate-100 transition-colors"
            >
              {draft.integration.returnTo ? '返回主平台' : '取消退出'}
            </button>

            <div className="text-xs text-slate-400">
              进入下一步前，请先选择“新建课题”或“历史课题”。
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
