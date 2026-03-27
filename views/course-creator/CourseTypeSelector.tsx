import React from 'react';
import { Header } from './Header';
import { StepIndicator } from './StepIndicator';
import { CourseTypeCard } from './CourseTypeCard';
import { useNavigate } from '../CourseCreatorView';
import { CourseType, EntryDifficulty, useCourseDraft } from './CourseDraftContext';
import { COURSE_CREATOR_THEME, COURSE_CREATOR_WIDTHS } from './courseCreatorTheme';
import { deleteCourse, getCourseById } from '../../api/courses';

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
  const { draft, topicsByType, activeTopicId, createTopic, openTopic, deleteTopic, getTopicDraft, revertPublishedTopic, updatePreferences } = useCourseDraft();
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

  const handleOpenTopic = (topicId: string, status: 'draft' | 'published') => {
    openTopic(selectedType, topicId);
    navigate(status === 'published' ? '/preview' : '/basic', status === 'published' ? 'published' : 'author');
  };

  const handleDeleteTopic = async (topicId: string, status: 'draft' | 'published') => {
    const linkedDraft = getTopicDraft(selectedType, topicId);
    const linkedCourseId = linkedDraft?.integration.projectId?.trim();

    if (status === 'published' && linkedCourseId) {
      const confirmed = window.confirm('删除后，这门课程会从课程库下架，当前教研课题会恢复为未发布草稿。如需再次上线，需要重新发布。确定继续吗？');
      if (!confirmed) return;

      try {
        const deleted = await deleteCourse(linkedCourseId);
        if (!deleted) {
          window.alert('未找到对应的已发布课程，请稍后重试。');
          return;
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : '删除课程失败，请稍后重试';
        window.alert(message);
        return;
      }
    }

    if (status === 'published') {
      revertPublishedTopic(selectedType, topicId);
      return;
    }

    deleteTopic(selectedType, topicId);
  };

  const handleGoHome = () => {
    window.dispatchEvent(new CustomEvent('futureide:course-creator-home-request'));
  };

  const courseTypes = [
    {
      id: 'pbl',
      title: 'PBL 项目式学习',
      description: '以真实问题为驱动，引导学生进行跨学科深度探究与成果产出。',
      iconUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBD3_qbNSKmQhVI_2Lgjk4OBH7yNGnMORC3G_PA7Pu5LX5fWDFkQg9CSRqCWGzqNLWJr5R7E_Ot1NHvMBXbyVsHl6cDLIjUixijxOt4Vg_gB2KIkwdHeKQT7iVNtivMP6jsKCebS4EKHt3aF_Q4drFsMcheycdIo1MHw31338et55pS8AnMXmHpiAn_33gZ9l20VY3b2xHkMG0XMjAJf3C1yS3H45kY9UbhpebTV9npHw9kzYBS6cyb6l3UiqYdU1cijRBZNDr93aw',
      artIconName: 'schema',
      artGradientClass: 'bg-gradient-to-br from-cyan-200 via-white to-sky-100',
      artGlowClass: 'bg-cyan-300/90',
      artSymbolClass: 'text-cyan-700',
      artMiniClass: 'bg-cyan-400/75',
      artBarHeights: ['h-4', 'h-7', 'h-5'],
      hoverCardClass: 'hover:border-cyan-400 hover:bg-cyan-50/80 hover:shadow-[0_18px_38px_rgba(6,182,212,0.16)]',
      selectedCardClass: 'border-cyan-500 bg-cyan-50 shadow-[0_24px_48px_rgba(6,182,212,0.22)]',
      hoverIconClass: 'group-hover:border-cyan-500 group-hover:shadow-[0_20px_40px_rgba(6,182,212,0.22)]',
      selectedIconClass: 'border-cyan-500 shadow-[0_24px_44px_rgba(6,182,212,0.26)]',
      hoverTitleClass: 'group-hover:text-cyan-600',
      selectedTitleClass: 'text-cyan-700'
    },
    {
      id: 'standard',
      title: '标准学科课程',
      description: '紧扣国家课程大纲，通过系统化的教案设计实现学科教学目标。',
      iconUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAUJKQjGloLRjAYB0o2WWM4IVSy9ZKkwK-EUDRuaU4D993MOI1aed2QXHzM1Cs6RKs9oIl3lFyyolutJ25kWbiGDocvNbvAHoMlucuZW_A7Zslk75AJkxpH47qR8x9b7jY3YxF5qe3BPE0iFHbhw4s6doC4Zbk6-iVEsRJLrkoKg06Ofv9eDI8vXT99PmwaKpPEOXcGyHmsP1nJplekcVEW3efAvslU5-rje-OVkOEvYEi24WFZ2yr9gpw_LCY5A60yNUwd3_j2WQQ',
      artIconName: 'menu_book',
      artGradientClass: 'bg-gradient-to-br from-violet-200 via-white to-fuchsia-100',
      artGlowClass: 'bg-violet-300/90',
      artSymbolClass: 'text-violet-700',
      artMiniClass: 'bg-violet-400/75',
      artBarHeights: ['h-6', 'h-4', 'h-7'],
      hoverCardClass: 'hover:border-violet-400 hover:bg-violet-50/80 hover:shadow-[0_18px_38px_rgba(139,92,246,0.16)]',
      selectedCardClass: 'border-violet-500 bg-violet-50 shadow-[0_24px_48px_rgba(139,92,246,0.22)]',
      hoverIconClass: 'group-hover:border-violet-500 group-hover:shadow-[0_20px_40px_rgba(139,92,246,0.22)]',
      selectedIconClass: 'border-violet-500 shadow-[0_24px_44px_rgba(139,92,246,0.26)]',
      hoverTitleClass: 'group-hover:text-violet-600',
      selectedTitleClass: 'text-violet-700'
    },
    {
      id: 'activity',
      title: '活动/体验类课程',
      description: '强调沉浸式互动与具身学习，在各类实践活动中获得情感认知。',
      iconUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA-W042k8_N_XucMEyrR3e9BNHc_E5gNNG-PTw8ft45xJAd5I4xO6LTCftrYxFMhwsmH_dzL5FmNswDR2FSKUDjxrZvAr2D2IVEKaE_tUkJldtnvPCTdDxWa700kyKBvKKbG6qqbaqLGFFuoViwzXfhYCaQQ_p18VDyWkQWzBUsUY3wzDgmHNpUb2PoUybnjna5Wu6I8skhQ1ShMCFnJS2gkx5z59xcqFGmOBfakSYhmMA9wWqFAVotpy8nqMjdr3AvrnV3KqQyX0E',
      artIconName: 'interests',
      artGradientClass: 'bg-gradient-to-br from-amber-200 via-white to-orange-100',
      artGlowClass: 'bg-amber-300/90',
      artSymbolClass: 'text-amber-700',
      artMiniClass: 'bg-amber-400/75',
      artBarHeights: ['h-5', 'h-8', 'h-4'],
      hoverCardClass: 'hover:border-amber-400 hover:bg-amber-50/85 hover:shadow-[0_18px_38px_rgba(245,158,11,0.16)]',
      selectedCardClass: 'border-amber-500 bg-amber-50 shadow-[0_24px_48px_rgba(245,158,11,0.22)]',
      hoverIconClass: 'group-hover:border-amber-500 group-hover:shadow-[0_20px_40px_rgba(245,158,11,0.22)]',
      selectedIconClass: 'border-amber-500 shadow-[0_24px_44px_rgba(245,158,11,0.26)]',
      hoverTitleClass: 'group-hover:text-amber-600',
      selectedTitleClass: 'text-amber-700'
    },
    {
      id: 'club',
      title: '社团/兴趣类课程',
      description: '丰富的课后延时服务选项，关注学生的个性特长与兴趣拓展。',
      iconUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBANNeXksWn5rXZsP18neHFRHc6tJ0Gjsj9AvMnu01Ur1FCX8sglJs8vExCKU-XvWirtIqIe6BINeVw337oI21bj4TDyVjegC8SCiYmAi9Gh7VlyDtr63_qUIntd-fBNdFJ8ABi0FsaaRiGMu9rHfsJEAzxEzYCnGy_J5aon4p6gKmkNZSUUsHw0ysHGAO799_aKiOoJgyQ6qweXacGTQFtzkrRrf4qjIIqoXTUqh79DCQmrEKycEgdrjKysePU7Irgb2HVrkgp370',
      artIconName: 'rocket_launch',
      artGradientClass: 'bg-gradient-to-br from-emerald-200 via-white to-teal-100',
      artGlowClass: 'bg-emerald-300/90',
      artSymbolClass: 'text-emerald-700',
      artMiniClass: 'bg-emerald-400/75',
      artBarHeights: ['h-7', 'h-5', 'h-4'],
      hoverCardClass: 'hover:border-emerald-400 hover:bg-emerald-50/85 hover:shadow-[0_18px_38px_rgba(16,185,129,0.16)]',
      selectedCardClass: 'border-emerald-500 bg-emerald-50 shadow-[0_24px_48px_rgba(16,185,129,0.22)]',
      hoverIconClass: 'group-hover:border-emerald-500 group-hover:shadow-[0_20px_40px_rgba(16,185,129,0.22)]',
      selectedIconClass: 'border-emerald-500 shadow-[0_24px_44px_rgba(16,185,129,0.26)]',
      hoverTitleClass: 'group-hover:text-emerald-600',
      selectedTitleClass: 'text-emerald-700'
    }
  ];

  return (
    <div className={COURSE_CREATOR_THEME.pageClass}>
      <Header themeColor="teal" onBack={handleGoHome} showActions={false} />
      <main className="flex-1 px-4 py-8 md:px-8 md:py-10">
        <div className="mx-auto w-full" style={{ maxWidth: `${COURSE_CREATOR_WIDTHS.wide}px` }}>
          <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,400px)] xl:items-stretch">
            <div className={`${COURSE_CREATOR_THEME.heroCard} p-6 md:p-8`}>
              <div className="mx-auto w-full max-w-[600px] space-y-5 text-center">
                <h1 className="font-display text-3xl font-black text-steam-dark md:text-5xl">
                  <span className="block">从课程类型开始</span>
                  <span className="mt-4 block text-steam-blue md:mt-5">搭建你的教研新课</span>
                </h1>
                <p className="mx-auto w-full max-w-[820px] px-4 text-[15px] font-semibold leading-8 text-steam-dark/70">
                  选择课程类型后，可以直接新建课题，或继续编辑这个类型下的历史课题。
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-[2rem] border-4 border-steam-dark bg-white xl:h-full">
              <img
                src="/hero-bg.png"
                alt="教研课程开发工作台示意图"
                className="h-[260px] w-full object-cover sm:h-[320px] xl:h-full"
              />
            </div>
          </section>

          <section className="mt-8">
            <StepIndicator currentStep={1} />

            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className={COURSE_CREATOR_THEME.sectionTitle}>课程类型模板</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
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
          </section>

          <section className="mt-8 p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-black uppercase tracking-wider text-steam-blue">课题入口</div>
                <h2 className="mt-1 text-xl font-black text-steam-dark">{courseTypeTitle[selectedType]}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={COURSE_CREATOR_THEME.tag}>历史课题 {historyTopics.length}</span>
                <button onClick={handleCreateTopic} className={COURSE_CREATOR_THEME.primaryButton}>
                  <span className="material-icons-round text-[18px]">add_circle</span>
                  新建课题
                </button>
              </div>
            </div>

            <div className="mt-5 border-t-2 border-steam-dark/10 pt-5">
              <div className="mb-3 text-sm font-black text-steam-dark">历史课题</div>
              <div className="space-y-3 max-h-80 overflow-auto pr-1">
                {historyTopics.length === 0 ? (
                  <div className={`${COURSE_CREATOR_THEME.mutedCard} border-dashed p-6 text-center text-sm font-semibold text-gray-400`}>
                    暂无历史课题
                  </div>
                ) : (
                  historyTopics.map((topic) => {
                    const linkedDraft = getTopicDraft(selectedType, topic.id);
                    const linkedCourseId = linkedDraft?.integration.projectId?.trim() || '';
                    const linkedCourse = linkedCourseId ? getCourseById(linkedCourseId) : null;
                    const effectiveStatus = linkedDraft?.meta.status === 'published' && linkedCourse?.status === 'published'
                      ? 'published'
                      : 'draft';
                    const effectiveTitle = linkedDraft?.basicInfo.title?.trim() || topic.title;
                    const effectiveSavedAt = linkedDraft?.meta.lastSavedAt || topic.lastSavedAt;
                    const isActive = draft.courseType === selectedType && activeTopicId === topic.id;
                    return (
                      <div
                        key={topic.id}
                        className={`rounded-3xl border-2 p-4 transition-colors ${
                          isActive
                            ? 'border-steam-dark bg-paper-bg shadow-cartoon-sm'
                            : 'border-steam-dark/10 bg-white hover:border-steam-blue/40 hover:bg-paper-bg/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => handleOpenTopic(topic.id, effectiveStatus)}
                            className="flex-1 min-w-0 text-left"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="truncate text-base font-black text-steam-dark">{effectiveTitle}</div>
                              <span
                                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-black ${
                                  effectiveStatus === 'published'
                                    ? 'bg-steam-green/15 text-steam-dark'
                                    : 'bg-steam-blue/10 text-steam-blue'
                                }`}
                              >
                                {effectiveStatus === 'published' ? '已发布' : '草稿'}
                              </span>
                            </div>
                            <div className="mt-2 text-xs font-semibold text-gray-500">最近更新：{formatSavedAt(effectiveSavedAt)}</div>
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              void handleDeleteTopic(topic.id, effectiveStatus);
                            }}
                            className={COURSE_CREATOR_THEME.ghostButton}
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

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <button onClick={handleGoHome} className={COURSE_CREATOR_THEME.secondaryButton}>
              <span className="material-icons-round text-[18px]">arrow_back</span>
              {draft.integration.returnTo ? '返回主平台' : '退出本页'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
