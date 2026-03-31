import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PROJECTS, isProjectContentEnabled } from '../constants';
import { LearningProgressStore, User } from '../types';
import { Category } from '../types/category';
import { getAllCategories } from '../api/categories';
import { CourseConfig, getCourseVisibilityIcon, getCourseVisibilityLabel } from '../types/course';
import { deleteCourse, fetchAllCourses } from '../api/courses';
import { canDeleteCourse, canEditCourse, canViewCourse } from '../utils/permissions';
import { readJson } from '../storage';
import { AikeGradientTitle } from '../components/AikeGradientTitle';

const ALL_FILTER = '全部任务';

export const LibraryView: React.FC<{
  onSelectProject?: (id: string) => void;
  onSelectCourse?: (course: CourseConfig) => void;
  onEditCourse?: (course: CourseConfig) => void;
  progressStore?: LearningProgressStore;
}> = ({ onSelectProject, onSelectCourse, onEditCourse, progressStore }) => {
  const [activeFilter, setActiveFilter] = useState(ALL_FILTER);
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [courses, setCourses] = useState<CourseConfig[]>([]);
  const [deletingCourseId, setDeletingCourseId] = useState<string | null>(null);

  // 获取当前用户
  const user = readJson<User | null>('futureide_user_v2', null) || readJson<User | null>('futureide_user_v1', null);

  useEffect(() => {
    loadCategories();
    loadCourses();
  }, []);

  useEffect(() => {
    const handleCoursesUpdated = () => {
      loadCourses();
    };

    window.addEventListener('futureide:courses-updated', handleCoursesUpdated as EventListener);
    return () => {
      window.removeEventListener('futureide:courses-updated', handleCoursesUpdated as EventListener);
    };
  }, []);

  const loadCategories = async () => {
    try {
      const cats = await getAllCategories();
      setCategories(cats.filter(c => c.isActive));
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  };

  const loadCourses = async () => {
    try {
      const allCourses = await fetchAllCourses();
      setCourses(allCourses);
    } catch (error) {
      console.error('加载课程失败:', error);
    }
  };

  const normalizedSearchQuery = useMemo(
    () => searchQuery.trim().toLowerCase().replace(/\s+/g, ''),
    [searchQuery]
  );

  const filteredProjects = useMemo(() => {
    const categoryFiltered = activeFilter === ALL_FILTER
      ? PROJECTS
      : PROJECTS.filter(p => p.category === activeFilter);

    if (!normalizedSearchQuery) return categoryFiltered;

    return categoryFiltered.filter((project) => {
      const category = categories.find((item) => item.id === project.category);
      const searchableText = [
        project.title,
        project.category,
        category?.name ?? '',
        project.status,
        project.difficulty,
      ]
        .join('')
        .toLowerCase()
        .replace(/\s+/g, '');

      return searchableText.includes(normalizedSearchQuery);
    });
  }, [activeFilter, normalizedSearchQuery, categories]);

  const publishedCourses = useMemo(() => {
    const visibleCourses = courses.filter(
      (course) => course.status === 'published' && canViewCourse(user, course),
    );

    const categoryFiltered = activeFilter === ALL_FILTER
      ? visibleCourses
      : [];

    if (!normalizedSearchQuery) return categoryFiltered;

    return categoryFiltered.filter((course) => {
      const searchableText = [
        course.title,
        course.category,
        course.description,
        course.author,
        course.difficulty,
      ]
        .join('')
        .toLowerCase()
        .replace(/\s+/g, '');

      return searchableText.includes(normalizedSearchQuery);
    });
  }, [activeFilter, courses, normalizedSearchQuery, user]);

  const handleDeleteCourse = async (course: CourseConfig) => {
    if (!user || !canDeleteCourse(user, course)) return;

    const confirmed = window.confirm(`确定删除已发布课程《${course.title}》吗？如需调整公开范围，删除后可重新发布。`);
    if (!confirmed) return;

    setDeletingCourseId(course.id);
    try {
      const deleted = await deleteCourse(course.id);
      if (deleted) {
        await loadCourses();
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '删除失败，请稍后重试';
      window.alert(message);
    } finally {
      setDeletingCourseId(null);
    }
  };

  const showExpandedFilters = isFilterExpanded || activeFilter !== ALL_FILTER;

  const getLessonsCompleted = (projectId: string) => {
    const p = progressStore?.projects?.[projectId];
    if (!p?.weeks) return null;
    const count = (['1', '2', '3', '4'] as const).reduce((sum, w) => sum + (p.weeks[w]?.lessonsCompleted?.length ?? 0), 0);
    return count;
  };

  const getDynamicProgress = (projectId: string, fallback: number) => {
    const lessonsDone = getLessonsCompleted(projectId);
    if (lessonsDone === null) return fallback;
    const totalLessons = 16;
    return Math.max(0, Math.min(100, Math.round((lessonsDone / totalLessons) * 100)));
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 pb-20 scroll-smooth h-full">
        <header className="py-6 flex justify-between items-center sticky top-0 bg-background-light/95 backdrop-blur z-10">
            <div>
                <AikeGradientTitle title="我的课程" subtitle="选择任务，开始创造！" />
            </div>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-text-sub">search</span>
                </span>
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="block w-64 pl-10 pr-3 py-2.5 border-none rounded-xl bg-white text-text-main shadow-sm"
                  placeholder="模糊搜索课程名称..."
                  type="text"
                />
            </div>
        </header>

        <div className="max-w-7xl mx-auto flex flex-col gap-10">
            <div
              className="flex items-center gap-3 pb-2 min-w-0"
              onMouseEnter={() => setIsFilterExpanded(true)}
              onMouseLeave={() => setIsFilterExpanded(false)}
            >
                <motion.button
                    key={ALL_FILTER}
                    onClick={() => setActiveFilter(ALL_FILTER)}
                    animate={{
                      scale: [1, 1.02, 1],
                      boxShadow: [
                        '0 10px 24px rgba(15, 160, 189, 0.20)',
                        '0 14px 30px rgba(16, 185, 129, 0.30)',
                        '0 10px 24px rgba(15, 160, 189, 0.20)',
                      ],
                    }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="flex h-11 shrink-0 items-center justify-center gap-2 px-6 rounded-2xl text-sm font-black text-white bg-gradient-to-r from-primary via-[#15bfb7] to-accent-green active:scale-95"
                >
                    <span className="material-symbols-outlined text-[18px]">apps</span>
                    {ALL_FILTER}
                </motion.button>

                <div
                  className={`min-w-0 flex-1 overflow-hidden transition-all duration-300 ease-out ${
                    showExpandedFilters ? 'max-w-full opacity-100 translate-x-0' : 'max-w-0 opacity-0 -translate-x-2 pointer-events-none'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                  {categories.map((category) => (
                      <button
                          key={category.id}
                          onClick={() => setActiveFilter(category.id)}
                          className={`flex h-10 min-w-0 flex-1 items-center justify-center gap-2 px-3 rounded-xl text-xs lg:text-sm font-bold transition-all active:scale-95 ${
                            activeFilter === category.id
                              ? 'text-white shadow-lg'
                              : 'bg-white text-text-main hover:bg-slate-50 border border-slate-200'
                          }`}
                          style={activeFilter === category.id ? { backgroundColor: category.color } : {}}
                      >
                          <span className="material-symbols-outlined text-[18px]">{category.icon}</span>
                          <span className="truncate whitespace-nowrap">{category.name}</span>
                      </button>
                  ))}
                  </div>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProjects.length === 0 && publishedCourses.length === 0 && (
                  <div className="md:col-span-2 lg:col-span-3 xl:col-span-4 rounded-3xl border border-dashed border-slate-300 bg-white/80 px-6 py-12 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <span className="material-symbols-outlined text-[28px]">search_off</span>
                    </div>
                    <h3 className="text-lg font-bold text-text-main">未找到相关课程</h3>
                    <p className="mt-2 text-sm text-text-sub">
                      试试输入更短的关键词，或切换上面的分类筛选。
                    </p>
                  </div>
                )}

                {filteredProjects.map((project, i) => {
                    const dynamicProgress = getDynamicProgress(project.id, project.progress);
                    const isContentEnabled = isProjectContentEnabled(project.id);
                    return (
                    <motion.div
                        key={project.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => {
                          if (!isContentEnabled) return;
                          onSelectProject?.(project.id);
                        }}
                        className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft transition-all duration-300 ${
                          isContentEnabled
                            ? 'cursor-pointer hover:-translate-y-1 hover:shadow-xl'
                            : 'cursor-not-allowed opacity-95'
                        }`}
                    >
                        <div className="h-48 bg-cover bg-center relative" style={{ backgroundImage: `url('${project.image}')` }}>
                            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-lg px-2.5 py-1 text-xs font-bold text-text-main flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">schedule</span>
                                {project.timeEstimate}
                            </div>
                            <div className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide ${
                              project.difficulty === '挑战'
                                ? 'bg-red-100 text-red-600'
                                : project.difficulty === '高级'
                                  ? 'bg-purple-100 text-purple-700'
                                  : project.difficulty === '中级'
                                    ? 'bg-accent text-text-main'
                                    : 'bg-green-100 text-green-700'
                            }`}>
                                {project.difficulty}
                            </div>
                        </div>
                        <div className="p-5 flex flex-col flex-1">
                            <div className="flex gap-2 mb-3">
                                {(() => {
                                    const category = categories.find(c => c.id === project.category);
                                    if (category) {
                                        return (
                                            <span
                                                className="text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1"
                                                style={{ backgroundColor: `${category.color}20`, color: category.color }}
                                            >
                                                <span className="material-symbols-outlined text-[12px]">{category.icon}</span>
                                                {category.name}
                                            </span>
                                        );
                                    }
                                    return <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-md">{project.category}</span>;
                                })()}
                            </div>
                            <h4 className="text-lg font-bold text-text-main leading-tight mb-2 group-hover:text-primary transition-colors">{project.title}</h4>

                            {isContentEnabled && dynamicProgress > 0 && (
                                <div className="mt-auto pt-4 border-t border-slate-100 w-full">
                                    {project.totalStages ? (
                                        // Multi-stage progress bar
                                        <div className="flex flex-col gap-2">
                                            <div className="flex justify-between text-xs font-semibold">
                                                 <span className="text-primary">第 {Math.max(1, Math.ceil(dynamicProgress / (100 / project.totalStages)))} 周 / 共 {project.totalStages} 周</span>
                                                 <span className="text-text-sub">{dynamicProgress}%</span>
                                            </div>
                                            <div className="flex gap-1 h-2 w-full">
                                                {Array.from({ length: project.totalStages }).map((_, idx) => {
                                                    const stageSize = 100 / (project.totalStages || 1);
                                                    const isActive = dynamicProgress >= (idx + 1) * stageSize;
                                                    const isCurrent = dynamicProgress > idx * stageSize && dynamicProgress < (idx + 1) * stageSize;

                                                    return (
                                                        <div key={idx} className="flex-1 bg-slate-100 rounded-full overflow-hidden">
                                                            {(isActive || isCurrent) && (
                                                                <div
                                                                    className={`h-full rounded-full ${isActive ? 'bg-primary' : 'bg-primary/50'}`}
                                                                    style={{ width: isActive ? '100%' : `${(dynamicProgress % stageSize) / stageSize * 100}%` }}
                                                                ></div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        // Standard progress bar
                                        <>
                                            <div className="flex justify-between text-xs font-semibold mb-1.5">
                                                <span className="text-primary">{dynamicProgress}% 完成</span>
                                            </div>
                                            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                                <div className="bg-primary h-2 rounded-full" style={{ width: `${dynamicProgress}%` }}></div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {!isContentEnabled && (
                                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
                                    <span className="text-xs font-bold text-amber-600">内容筹备中</span>
                                    <span className="material-symbols-outlined text-slate-300">lock</span>
                                </div>
                            )}

                            {isContentEnabled && dynamicProgress === 0 && (
                                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
                                    <span className="text-xs font-bold text-text-sub">开始任务</span>
                                    <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform">arrow_forward</span>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )})}

                {publishedCourses.map((course, i) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (filteredProjects.length + i) * 0.08 }}
                    onClick={() => onSelectCourse?.(course)}
                    className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 h-full cursor-pointer"
                  >
                    <div
                      className="h-48 relative flex items-center justify-center bg-cover bg-center"
                      style={{ backgroundImage: `url('${course.image}')` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-900/12 to-transparent" />
                      <span className="material-symbols-outlined relative z-[1] text-white text-6xl drop-shadow-lg">school</span>
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-lg px-2.5 py-1 text-xs font-bold text-text-main flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">
                          {getCourseVisibilityIcon(course.visibility)}
                        </span>
                        {getCourseVisibilityLabel(course.visibility)}
                      </div>
                      <div className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide ${
                        course.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {course.status === 'published' ? '已发布' : '草稿'}
                      </div>
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                          教研发布
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          {course.category}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold text-text-main leading-tight mb-2 group-hover:text-primary transition-colors">
                        {course.title}
                      </h4>
                      <p className="text-sm text-text-sub mb-3 line-clamp-2">{course.description}</p>

                      <div className="flex items-center gap-2 text-xs text-text-sub mb-3">
                        <span className="material-symbols-outlined text-[14px]">person</span>
                        <span>{course.author}</span>
                      </div>

                      <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <div className="flex gap-3 text-xs text-text-sub">
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">visibility</span>
                            {course.viewCount || 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">group</span>
                            {course.enrolledCount || 0}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          {user && canDeleteCourse(user, course) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                void handleDeleteCourse(course);
                              }}
                              disabled={deletingCourseId === course.id}
                              className="flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-500 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <span className="material-symbols-outlined text-[14px]">delete</span>
                              {deletingCourseId === course.id ? '删除中' : '删除'}
                            </button>
                          )}
                          {user && canEditCourse(user, course) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditCourse?.(course);
                              }}
                              className="flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 transition-colors"
                            >
                              <span className="material-symbols-outlined text-[14px]">edit</span>
                              编辑
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
            </div>
        </div>
    </div>
  );
};
