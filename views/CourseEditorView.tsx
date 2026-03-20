import React, { useState } from 'react';
import { CourseConfig, WeekConfig, LessonConfig, CourseVisibility } from '../types/course';
import { User } from '../types';
import { saveCourse as saveCourseToStorage } from '../api/courses';
import { LessonEditor } from '../components/course-editor/LessonEditor';
import { AIAssistantPanel } from '../components/course-editor/AIAssistantPanel';
import { CategorySelector } from '../components/CategorySelector';
import { canEditCourse } from '../utils/permissions';
import { readJson } from '../storage';

export const CourseEditorView: React.FC = () => {
  const [course, setCourse] = useState<CourseConfig | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [selectedLesson, setSelectedLesson] = useState<number>(1);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  // 获取当前用户
  const user = readJson<User | null>('futureide_user_v2', null) || readJson<User | null>('futureide_user_v1', null);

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

    const updated = {
      ...course,
      status: 'published' as const,
      visibility: CourseVisibility.PUBLIC,
      publishedAt: Date.now(),
      updatedAt: Date.now()
    };
    setCourse(updated);
    saveCourseToStorage(updated);
    alert('课程已发布！');
  };

  return (
    <div className="h-screen flex bg-slate-100">
      {/* 左侧：课程结构树 */}
      <div className="w-64 bg-white border-r border-slate-200 overflow-y-auto">
        <div className="p-4">
          <button
            onClick={createNewCourse}
            className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">add</span>
            创建新课程
          </button>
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
        {!course ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <span className="material-symbols-outlined text-6xl mb-4">school</span>
              <p>点击"创建新课程"开始</p>
            </div>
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
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value={CourseVisibility.DRAFT}>草稿（仅自己可见）</option>
                    <option value={CourseVisibility.PRIVATE}>私有（仅自己可见）</option>
                    <option value={CourseVisibility.PUBLIC}>公开（所有人可见）</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {course.visibility === CourseVisibility.PUBLIC && '公开课程将对所有教师和学生可见'}
                    {course.visibility === CourseVisibility.PRIVATE && '私有课程只有你自己可以查看'}
                    {course.visibility === CourseVisibility.DRAFT && '草稿状态的课程只有你自己可以查看'}
                  </p>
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
      <div className={`${showAIAssistant ? 'w-96' : 'w-12'} bg-white border-l border-slate-200 transition-all`}>
        <button
          onClick={() => setShowAIAssistant(!showAIAssistant)}
          className="w-full h-12 flex items-center justify-center hover:bg-slate-50"
        >
          <span className="material-symbols-outlined">smart_toy</span>
        </button>
        {showAIAssistant && course && (
          <AIAssistantPanel
            course={course}
            selectedWeek={selectedWeek}
            selectedLesson={selectedLesson}
            userId={user?.id ?? 'anonymous'}
            onSuggestion={(suggestion) => {
              console.log('AI suggestion:', suggestion);
            }}
          />
        )}
      </div>

      {/* 底部操作栏 */}
      {course && (
        <div className="fixed bottom-0 left-64 right-0 bg-white border-t border-slate-200 px-6 py-4 flex justify-between">
          <div className="flex gap-4 items-center">
            <span className="text-sm text-gray-500">
              状态: <span className="font-medium">{course.status === 'draft' ? '草稿' : '已发布'}</span>
            </span>
            <span className="text-sm text-gray-500">
              作者: <span className="font-medium">{course.authorName}</span>
            </span>
            <span className="text-sm text-gray-500">
              可见性: <span className="font-medium">
                {course.visibility === CourseVisibility.PUBLIC && '公开'}
                {course.visibility === CourseVisibility.PRIVATE && '私有'}
                {course.visibility === CourseVisibility.DRAFT && '草稿'}
              </span>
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
