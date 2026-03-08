import React from 'react';
import { motion } from 'framer-motion';
import { PROJECTS } from '../constants';
import { LearningProgressStore } from '../types';

export const LibraryView: React.FC<{
  onSelectProject?: (id: string) => void;
  progressStore?: LearningProgressStore;
}> = ({ onSelectProject, progressStore }) => {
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
                <h2 className="text-2xl font-black tracking-tight text-text-main">工程项目库</h2>
                <p className="text-text-sub text-sm">选择任务，开始创造！</p>
            </div>
            <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-text-sub">search</span>
                </span>
                <input className="block w-64 pl-10 pr-3 py-2.5 border-none rounded-xl bg-white text-text-main shadow-sm" placeholder="搜索..." type="text"/>
            </div>
        </header>

        <div className="max-w-7xl mx-auto flex flex-col gap-10">
            {/* Filters */}
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {['全部任务', '机器人', '编程', '3D 设计', '电子'].map((filter, i) => (
                    <button 
                        key={filter}
                        className={`flex h-10 shrink-0 items-center justify-center px-5 rounded-xl text-sm font-bold transition-transform active:scale-95 ${i === 0 ? 'bg-text-main text-white shadow-lg' : 'bg-white text-text-main hover:bg-slate-50 border border-slate-200'}`}
                    >
                        {filter}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {PROJECTS.map((project, i) => {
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
                                <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-md">{project.category}</span>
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
            </div>
        </div>
    </div>
  );
};
