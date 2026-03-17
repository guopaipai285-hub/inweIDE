import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PROJECTS } from '../constants';
import { LearningProgressStore, User, UserRole } from '../types';
import { Category } from '../types/category';
import { getAllCategories } from '../api/categories';
import { CourseConfig, CourseVisibility } from '../types/course';
import { getAllCourses } from '../api/courses';
import { getVisibleCourses, getOwnCourses, canEditCourse } from '../utils/permissions';
import { readJson } from '../storage';

const ALL_FILTER = '全部任务';

export const LibraryView: React.FC<{
  onSelectProject?: (id: string) => void;
  onSelectCourse?: (id: string) => void;
  progressStore?: LearningProgressStore;
}> = ({ onSelectProject, onSelectCourse, progressStore }) => {
  const [activeFilter, setActiveFilter] = useState(ALL_FILTER);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<'projects' | 'my-courses' | 'public-courses'>('projects');
  const [courses, setCourses] = useState<CourseConfig[]>([]);

  // 获取当前用户
  const user = readJson<User | null>('futureide_user_v2', null) || readJson<User | null>('futureide_user_v1', null);

  useEffect(() => {
    loadCategories();
    loadCourses();
  }, []);

  const loadCategories = async () => {
    try {
      const cats = await getAllCategories();
      setCategories(cats.filter(c => c.isActive));
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  };

  const loadCourses = () => {
    try {
      const allCourses = getAllCourses();
      setCourses(allCourses);
    } catch (error) {
      console.error('加载课程失败:', error);
    }
  };

  const categoryFilters = useMemo(() => {
    return [ALL_FILTER, ...categories.map(c => c.id)];
  }, [categories]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === ALL_FILTER) return PROJECTS;
    return PROJECTS.filter(p => p.category === activeFilter);
  }, [activeFilter]);

  const filteredContent = useMemo(() => {
    if (activeTab === 'projects') {
      return { type: 'projects' as const, items: filteredProjects };
    } else if (activeTab === 'my-courses' && user) {
      return { type: 'courses' as const, items: getOwnCourses(user, courses) };
    } else if (activeTab === 'public-courses' && user) {
      const publicCourses = courses.filter(c =>
        c.visibility === CourseVisibility.PUBLIC && c.status === 'published'
      );
      return { type: 'courses' as const, items: publicCourses };
    }
    return { type: 'projects' as const, items: [] };
  }, [activeTab, filteredProjects, courses, user]);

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
                <h2 className="text-2xl font-black tracking-tight text-text-main">
                  {activeTab === 'projects' ? '工程项目库' : activeTab === 'my-courses' ? '我的课程' : '公开课程'}
                </h2>
                <p className="text-text-sub text-sm">选择任务，开始创造！</p>
            </div>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-text-sub">search</span>
                </span>
                <input className="block w-64 pl-10 pr-3 py-2.5 border-none rounded-xl bg-white text-text-main shadow-sm" placeholder="搜索..." type="text"/>
            </div>
        </header>

        {/* 标签页切换 */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('projects')}
            className={`flex h-10 shrink-0 items-center justify-center gap-2 px-5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'projects'
                ? 'bg-text-main text-white shadow-lg'
                : 'bg-white text-text-main hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">folder</span>
            工程项目
          </button>
          {user?.role === UserRole.TEACHER && (
            <button
              onClick={() => setActiveTab('my-courses')}
              className={`flex h-10 shrink-0 items-center justify-center gap-2 px-5 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'my-courses'
                  ? 'bg-text-main text-white shadow-lg'
                  : 'bg-white text-text-main hover:bg-slate-50 border border-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">school</span>
              我的课程
            </button>
          )}
          <button
            onClick={() => setActiveTab('public-courses')}
            className={`flex h-10 shrink-0 items-center justify-center gap-2 px-5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'public-courses'
                ? 'bg-text-main text-white shadow-lg'
                : 'bg-white text-text-main hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">public</span>
            公开课程
          </button>
        </div>

        <div className="max-w-7xl mx-auto flex flex-col gap-10">
            {/* Filters - 仅在项目标签页显示 */}
            {activeTab === 'projects' && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  <button
                      key={ALL_FILTER}
                      onClick={() => setActiveFilter(ALL_FILTER)}
                      className={`flex h-10 shrink-0 items-center justify-center px-5 rounded-xl text-sm font-bold transition-transform active:scale-95 ${activeFilter === ALL_FILTER ? 'bg-text-main text-white shadow-lg' : 'bg-white text-text-main hover:bg-slate-50 border border-slate-200'}`}
                  >
                      {ALL_FILTER}
                  </button>
                  {categories.map((category) => (
                      <button
                          key={category.id}
                          onClick={() => setActiveFilter(category.id)}
                          className={`flex h-10 shrink-0 items-center justify-center gap-2 px-5 rounded-xl text-sm font-bold transition-transform active:scale-95 ${activeFilter === category.id ? 'text-white shadow-lg' : 'bg-white text-text-main hover:bg-slate-50 border border-slate-200'}`}
                          style={activeFilter === category.id ? { backgroundColor: category.color } : {}}
                      >
                          <span className="material-symbols-outlined text-[18px]">{category.icon}</span>
                          {category.name}
                      </button>
                  ))}
              </div>
            )}

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredContent.type === 'projects' && filteredContent.items.map((project, i) => {
                    const dynamicProgress = getDynamicProgress(project.id, project.progress);
                    return (
                    <motion.div
                        key={project.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => onSelectProject && onSelectProject(project.id)}
                        className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 h-full cursor-pointer"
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

                            {dynamicProgress > 0 && (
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

                            {dynamicProgress === 0 && (
                                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
                                    <span className="text-xs font-bold text-text-sub">开始任务</span>
                                    <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform">arrow_forward</span>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )})}

                {/* 课程卡片 */}
                {filteredContent.type === 'courses' && filteredContent.items.map((course, i) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => onSelectCourse && onSelectCourse(course.id)}
                    className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 h-full cursor-pointer"
                  >
                    <div className="h-48 bg-gradient-to-br from-primary to-purple-600 relative flex items-center justify-center">
                      <span className="material-symbols-outlined text-white text-6xl">school</span>
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-lg px-2.5 py-1 text-xs font-bold text-text-main flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">
                          {course.visibility === CourseVisibility.PUBLIC ? 'public' : course.visibility === CourseVisibility.SCHOOL ? 'domain' : 'lock'}
                        </span>
                        {course.visibility === CourseVisibility.PUBLIC ? '公开' : course.visibility === CourseVisibility.SCHOOL ? '校内' : '私有'}
                      </div>
                      <div className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide ${
                        course.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {course.status === 'published' ? '已发布' : '草稿'}
                      </div>
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <h4 className="text-lg font-bold text-text-main leading-tight mb-2 group-hover:text-primary transition-colors">
                        {course.title}
                      </h4>
                      <p className="text-sm text-text-sub mb-3 line-clamp-2">{course.description}</p>

                      <div className="flex items-center gap-2 text-xs text-text-sub mb-3">
                        <span className="material-symbols-outlined text-[14px]">person</span>
                        <span>{course.author}</span>
                      </div>

                      <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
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
                        {user && canEditCourse(user, course) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              // TODO: 跳转到编辑页面
                              console.log('编辑课程:', course.id);
                            }}
                            className="flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[14px]">edit</span>
                            编辑
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
            </div>
        </div>
    </div>
  );
};
