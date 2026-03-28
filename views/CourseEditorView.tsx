import React, { useEffect, useMemo, useState } from 'react';
import { CourseConfig, WeekConfig, LessonConfig, CourseVisibility, getCourseVisibilityLabel } from '../types/course';
import { LearningProgressStore, SubmissionsStore, User, UserRole } from '../types';
import { fetchCourseById, publishCourse as publishCourseToCloud, saveCourse as saveCourseToStorage } from '../api/courses';
import { LessonEditor } from '../components/course-editor/LessonEditor';
import { AIAssistantPanel } from '../components/course-editor/AIAssistantPanel';
import { CategorySelector } from '../components/CategorySelector';
import { LessonRenderer } from '../components/course/LessonRenderer';
import { canEditCourse } from '../utils/permissions';
import { readJson } from '../storage';

type CourseEditorMode = 'study' | 'edit';

export const CourseEditorView: React.FC<{
  courseId?: string;
  mode?: CourseEditorMode;
  onBack?: () => void;
  userId: string;
  progressStore: LearningProgressStore;
  setProgressStore: React.Dispatch<React.SetStateAction<LearningProgressStore>>;
  submissionsStore: SubmissionsStore;
  setSubmissionsStore: React.Dispatch<React.SetStateAction<SubmissionsStore>>;
}> = ({
  courseId,
  mode = 'study',
  onBack,
  userId: _userId,
  progressStore,
  setProgressStore,
  submissionsStore,
  setSubmissionsStore,
}) => {
  const [course, setCourse] = useState<CourseConfig | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [selectedLesson, setSelectedLesson] = useState<number>(1);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [loadingCourse, setLoadingCourse] = useState(false);

  // 获取当前用户
  const user = readJson<User | null>('futureide_user_v2', null) || readJson<User | null>('futureide_user_v1', null);
  const canCurrentUserEdit = Boolean(course && user && canEditCourse(user, course));
  const effectiveMode: CourseEditorMode = mode === 'edit' && canCurrentUserEdit ? 'edit' : 'study';

  useEffect(() => {
    let cancelled = false;

    const loadCourse = async () => {
      if (!courseId) {
        if (mode === 'edit') {
          setCourse(null);
        }
        return;
      }

      setLoadingCourse(true);
      const loadedCourse = await fetchCourseById(courseId);
      if (!cancelled) {
        setCourse(loadedCourse);
        setSelectedWeek(1);
        setSelectedLesson(1);
        setLoadingCourse(false);
      }
    };

    void loadCourse();

    return () => {
      cancelled = true;
    };
  }, [courseId, mode]);

  // 创建新课程
  const createNewCourse = () => {
    if (!user) {
      alert('请先登录');
      return;
    }

    const newCourse: CourseConfig = {
      id: `course_${Date.now()}`,
      title: '新课程',
      category: '未分类',
      description: '',
      image: '/default-course-cover.png',
      difficulty: '初级',
      totalWeeks: 4,
      totalLessons: 16,
      estimatedHours: 12,
      author: user.name,
      authorId: user.id,
      authorName: user.name,
      visibility: CourseVisibility.DRAFT,
      enrolledCount: 0,
      viewCount: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: 'draft',
      weeks: Array.from({ length: 4 }, (_, i) => createEmptyWeek(i + 1))
    };
    setCourse(newCourse);
  };

  const selectedWeekConfig = course?.weeks[selectedWeek - 1] ?? null;
  const selectedLessonConfig = selectedWeekConfig?.lessons[selectedLesson - 1] ?? null;

  const getSubmission = (fieldId: string) => {
    if (!course) return '';
    const key = `${selectedWeek}.${selectedLesson}.${fieldId}`;
    return submissionsStore.projects[course.id]?.[key] ?? '';
  };

  const submitText = (fieldId: string, value: string) => {
    if (!course) return;
    const key = `${selectedWeek}.${selectedLesson}.${fieldId}`;
    setSubmissionsStore((prev) => ({
      ...prev,
      projects: {
        ...prev.projects,
        [course.id]: {
          ...(prev.projects[course.id] ?? {}),
          [key]: value,
        },
      },
    }));
  };

  const isLessonCompleted = (week: number, lesson: number) => {
    if (!course) return false;
    const weekKey = String(week);
    return progressStore.projects[course.id]?.weeks?.[weekKey]?.lessonsCompleted?.includes(lesson as any) ?? false;
  };

  const isLessonLocked = (week: number, lesson: number) => {
    if (week === 1 && lesson === 1) return false;
    if (lesson > 1) {
      return !isLessonCompleted(week, lesson - 1);
    }

    const previousWeekLessons = course?.weeks[week - 2]?.lessons.length ?? 0;
    return week > 1 && !isLessonCompleted(week - 1, previousWeekLessons);
  };

  const canCompleteLesson = useMemo(() => {
    if (!selectedLessonConfig) return false;
    return selectedLessonConfig.requiredFields.every((fieldId) => getSubmission(fieldId).trim().length > 0);
  }, [selectedLessonConfig, submissionsStore, course, selectedWeek, selectedLesson]);

  const completeLesson = () => {
    if (!course || !selectedLessonConfig || !canCompleteLesson) return;
    const weekKey = String(selectedWeek);

    setProgressStore((prev) => {
      const projectData = prev.projects[course.id] ?? { weeks: {} };
      const weekData = projectData.weeks[weekKey] ?? { lessonsCompleted: [] };
      if (weekData.lessonsCompleted.includes(selectedLesson as any)) return prev;

      return {
        ...prev,
        projects: {
          ...prev.projects,
          [course.id]: {
            ...projectData,
            weeks: {
              ...projectData.weeks,
              [weekKey]: {
                lessonsCompleted: [...weekData.lessonsCompleted, selectedLesson as any].sort(),
              },
            },
          },
        },
      };
    });
  };

  // 保存课程
  const saveCourse = async () => {
    if (!course || !user) return;

    // 检查权限
    if (!canEditCourse(user, course)) {
      alert('你没有权限编辑此课程');
      return;
    }

    try {
      const updated = { ...course, updatedAt: Date.now() };
      saveCourseToStorage(updated);
      setCourse(updated);
      alert('课程保存成功！');
    } catch (error) {
      alert('保存失败，请重试');
    }
  };

  // 发布课程
  const publishCourse = async () => {
    if (!course || !user) return;

    // 检查权限
    if (!canEditCourse(user, course)) {
      alert('你没有权限发布此课程');
      return;
    }

    if (course.status === 'published' && user.role !== UserRole.ADMIN) {
      alert('该课程已发布，不能直接覆盖修改；如需调整，请先删除后重新发布。');
      return;
    }

    const updated = {
      ...course,
      status: 'published' as const,
      visibility: course.status === 'published'
        ? course.visibility
        : (course.visibility === CourseVisibility.DRAFT ? CourseVisibility.SCHOOL : course.visibility),
      publishedAt: Date.now(),
      updatedAt: Date.now()
    };
    setCourse(updated);
    await publishCourseToCloud(updated);
    alert('课程已发布！');
  };

  return (
    <div className="h-screen flex bg-slate-100">
      {/* 左侧：课程结构树 */}
      <div className="w-64 bg-white border-r border-slate-200 overflow-y-auto">
        <div className="p-4">
          <div className="flex gap-2">
            {onBack ? (
              <button
                onClick={onBack}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              </button>
            ) : null}
            {effectiveMode === 'edit' ? (
              <button
                onClick={createNewCourse}
                className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined">add</span>
                创建新课程
              </button>
            ) : (
              <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2">
                <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">课程浏览</div>
                <div className="mt-1 text-sm font-semibold text-slate-700">已打开课程内容</div>
              </div>
            )}
          </div>
        </div>

        {course && (
          <div className="px-4 pb-4">
            <h3 className="font-bold text-sm text-gray-700 mb-2">{course.title}</h3>
            {course.weeks.map((week, weekIdx) => (
              <div key={week.id} className="mb-2">
                <button
                  onClick={() => setSelectedWeek(weekIdx + 1)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedWeek === weekIdx + 1
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'hover:bg-slate-100'
                  }`}
                >
                  Week {weekIdx + 1}: {week.title}
                </button>
                {selectedWeek === weekIdx + 1 && (
                  <div className="ml-4 mt-1 space-y-1">
                    {week.lessons.map((lesson, lessonIdx) => (
                      <button
                        key={lesson.id}
                        onClick={() => setSelectedLesson(lessonIdx + 1)}
                        className={`w-full text-left px-2 py-1 rounded text-xs transition-colors ${
                          selectedLesson === lessonIdx + 1
                            ? 'bg-indigo-50 text-indigo-600'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        课时 {lessonIdx + 1}: {lesson.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 中间：编辑区域 */}
      <div className="flex-1 overflow-y-auto">
        {loadingCourse ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <span className="material-symbols-outlined text-6xl mb-4 animate-pulse">school</span>
              <p>正在加载课程...</p>
            </div>
          </div>
        ) : !course ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <span className="material-symbols-outlined text-6xl mb-4">school</span>
              <p>{effectiveMode === 'edit' ? '点击"创建新课程"开始' : '没有找到这门课程'}</p>
            </div>
          </div>
        ) : effectiveMode === 'study' && selectedWeekConfig && selectedLessonConfig ? (
          <div className="p-6 max-w-5xl mx-auto">
            <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">{course.category}</div>
                  <h1 className="mt-2 text-3xl font-black text-slate-900">{course.title}</h1>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">{course.description}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  <div>作者：<span className="font-bold text-slate-900">{course.authorName || course.author}</span></div>
                  <div className="mt-1">难度：<span className="font-bold text-slate-900">{course.difficulty}</span></div>
                </div>
              </div>
            </div>

            <LessonRenderer
              lesson={selectedLessonConfig}
              weekNumber={selectedWeek}
              lessonNumber={selectedLesson}
              locked={isLessonLocked(selectedWeek, selectedLesson)}
              completed={isLessonCompleted(selectedWeek, selectedLesson)}
              canComplete={canCompleteLesson}
              onComplete={completeLesson}
              getSubmission={getSubmission}
              submitText={submitText}
            />
          </div>
        ) : (
          <div className="p-6 max-w-4xl mx-auto">
            {/* 课程元数据编辑 */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
              <h2 className="text-xl font-bold mb-4">课程信息</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">课程名称</label>
                  <input
                    type="text"
                    value={course.title}
                    onChange={(e) => setCourse({ ...course, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                  <CategorySelector
                    value={course.category}
                    onChange={(categoryId) => setCourse({ ...course, category: categoryId })}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">课程描述</label>
                  <textarea
                    value={course.description}
                    onChange={(e) => setCourse({ ...course, description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">难度</label>
                  <select
                    value={course.difficulty}
                    onChange={(e) => setCourse({ ...course, difficulty: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="初级">初级</option>
                    <option value="中级">中级</option>
                    <option value="高级">高级</option>
                    <option value="挑战">挑战</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">预计学时</label>
                  <input
                    type="number"
                    value={course.estimatedHours}
                    onChange={(e) => setCourse({ ...course, estimatedHours: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">可见性</label>
                  <select
                    value={course.visibility}
                    onChange={(e) => setCourse({ ...course, visibility: e.target.value as CourseVisibility })}
                    disabled={course.status === 'published'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value={CourseVisibility.DRAFT}>草稿（仅自己可见）</option>
                    <option value={CourseVisibility.PRIVATE}>私有（仅自己可见）</option>
                    <option value={CourseVisibility.SCHOOL}>校内（仅本校师生可见）</option>
                    <option value={CourseVisibility.PUBLIC}>公开（所有人可见）</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {course.visibility === CourseVisibility.PUBLIC && '公开课程将对所有教师和学生可见'}
                    {course.visibility === CourseVisibility.SCHOOL && '校内课程仅本校师生与管理员可见'}
                    {course.visibility === CourseVisibility.PRIVATE && '私有课程只有你自己可以查看'}
                    {course.visibility === CourseVisibility.DRAFT && '草稿状态的课程只有你自己可以查看'}
                  </p>
                  {course.status === 'published' ? (
                    <p className="text-xs text-amber-600 mt-1">公开范围发布后不可修改，如需调整请删除后重新发布。</p>
                  ) : null}
                </div>
              </div>
            </div>

            {/* 周编辑 */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
              <h2 className="text-xl font-bold mb-4">第 {selectedWeek} 周</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">周标题</label>
                  <input
                    type="text"
                    value={course.weeks[selectedWeek - 1].title}
                    onChange={(e) => {
                      const newWeeks = [...course.weeks];
                      newWeeks[selectedWeek - 1] = { ...newWeeks[selectedWeek - 1], title: e.target.value };
                      setCourse({ ...course, weeks: newWeeks });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">周描述</label>
                  <textarea
                    value={course.weeks[selectedWeek - 1].description}
                    onChange={(e) => {
                      const newWeeks = [...course.weeks];
                      newWeeks[selectedWeek - 1] = { ...newWeeks[selectedWeek - 1], description: e.target.value };
                      setCourse({ ...course, weeks: newWeeks });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    rows={2}
                  />
                </div>
              </div>
            </div>

            {/* 课时编辑器 */}
            <LessonEditor
              lesson={course.weeks[selectedWeek - 1].lessons[selectedLesson - 1]}
              onChange={(updated) => {
                const newWeeks = [...course.weeks];
                const newLessons = [...newWeeks[selectedWeek - 1].lessons];
                newLessons[selectedLesson - 1] = updated;
                newWeeks[selectedWeek - 1] = { ...newWeeks[selectedWeek - 1], lessons: newLessons };
                setCourse({ ...course, weeks: newWeeks });
              }}
            />
          </div>
        )}
      </div>

      {/* 右侧：AI 助手 */}
      <div className={`${effectiveMode === 'edit' && showAIAssistant ? 'w-96' : 'w-12'} bg-white border-l border-slate-200 transition-all`}>
        <button
          onClick={() => setShowAIAssistant(!showAIAssistant)}
          className="w-full h-12 flex items-center justify-center hover:bg-slate-50"
        >
          <span className="material-symbols-outlined">smart_toy</span>
        </button>
        {effectiveMode === 'edit' && showAIAssistant && course && (
          <AIAssistantPanel
            course={course}
            selectedWeek={selectedWeek}
            selectedLesson={selectedLesson}
            userId={user?.id ?? 'anonymous'}
            onSuggestion={() => undefined}
          />
        )}
      </div>

      {/* 底部操作栏 */}
      {course && effectiveMode === 'edit' && (
        <div className="fixed bottom-0 left-64 right-0 bg-white border-t border-slate-200 px-6 py-4 flex justify-between">
          <div className="flex gap-4 items-center">
            <span className="text-sm text-gray-500">
              状态: <span className="font-medium">{course.status === 'draft' ? '草稿' : '已发布'}</span>
            </span>
            <span className="text-sm text-gray-500">
              作者: <span className="font-medium">{course.authorName}</span>
            </span>
            <span className="text-sm text-gray-500">
              可见性: <span className="font-medium">{getCourseVisibilityLabel(course.visibility)}</span>
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={saveCourse}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium"
            >
              保存草稿
            </button>
            <button
              onClick={publishCourse}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium"
            >
              发布课程
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// 创建空白周配置
function createEmptyWeek(weekNumber: number): WeekConfig {
  return {
    id: `week${weekNumber}`,
    weekNumber,
    title: `第 ${weekNumber} 周`,
    description: '',
    duration: '4 课时 / 180分钟',
    difficulty: '初级',
    theme: {
      primary: 'blue',
      gradient: ['from-blue-500', 'to-blue-600']
    },
    lessons: Array.from({ length: 4 }, (_, i) => createEmptyLesson(i + 1))
  };
}

// 创建空白课时配置
function createEmptyLesson(lessonNumber: number): LessonConfig {
  return {
    id: `lesson${lessonNumber}`,
    title: `第 ${lessonNumber} 课时`,
    timeRange: `${(lessonNumber - 1) * 45}-${lessonNumber * 45}'`,
    gradientColors: ['from-blue-500', 'to-blue-600'],
    sections: [],
    requiredFields: []
  };
}
