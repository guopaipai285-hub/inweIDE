'use client';

import React, { useMemo, useState } from 'react';
import { CURRICULUM_MODULES } from '../data';
import { Module } from '../types';
import { CourseOverview } from './CourseOverview';
import { Hero } from './Hero';
import { ModuleCard } from './ModuleCard';
import { ModuleDetail } from './ModuleDetail';
import { ToolsAndBadges } from './ToolsAndBadges';
import { CourseHostBridge, CourseHostBridgeProvider } from './HostBridge';

const ENGINEERING_PRINCIPLES = [
  '不要因为一个无解的问题，耽搁另外一个有解的问题。',
  '先做能做的部分，分成小块一步一步做。',
  '通过“原型—测试—反馈”循环，快速迭代方案。',
];

export interface CourseModuleRootProps {
  modules?: Module[];
  hostBridge?: CourseHostBridge;
  onActiveModuleChange?: (moduleId: string | null) => void;
}

const getScrollBehavior = (): ScrollBehavior => {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'auto';
  }
  return 'smooth';
};

export const CourseModuleRoot: React.FC<CourseModuleRootProps> = ({
  modules = CURRICULUM_MODULES,
  hostBridge,
  onActiveModuleChange,
}) => {
  const [activeModule, setActiveModule] = useState<Module | null>(null);
  const effectiveModules = useMemo(() => modules, [modules]);

  const handleModuleSelect = (module: Module) => {
    setActiveModule(module);
    onActiveModuleChange?.(module.id);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
    }
  };

  const handleBack = () => {
    setActiveModule(null);
    onActiveModuleChange?.(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
    }
  };

  const handleScrollToLearningPath = () => {
    if (typeof document === 'undefined') return;
    const target = document.getElementById('learning-waterfall');
    if (!target) return;
    target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
  };

  return (
    <CourseHostBridgeProvider bridge={hostBridge}>
      <div className="min-h-screen font-body text-steam-dark bg-paper-bg pb-10">
        <main className="pt-6">
          {activeModule ? (
            <ModuleDetail module={activeModule} onBack={handleBack} />
          ) : (
            <>
              <Hero onViewLearningPath={handleScrollToLearningPath} />

              <CourseOverview />

              <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-14 deferred-section">
                <div className="bg-white rounded-3xl border-4 border-steam-dark shadow-cartoon p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-5">
                    <span className="material-icons-round text-steam-red text-3xl">engineering</span>
                    <div>
                      <h3 className="font-display font-black text-2xl text-steam-dark">工程思维三原则</h3>
                      <p className="text-sm text-gray-500 font-medium">来自课件案例，可直接作为课堂行动准则</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {ENGINEERING_PRINCIPLES.map((rule, idx) => (
                      <div key={idx} className="rounded-2xl border border-gray-200 bg-paper-bg p-4">
                        <div className="text-xs font-black text-steam-blue mb-1">原则 {idx + 1}</div>
                        <p className="text-sm font-semibold text-gray-700 leading-relaxed">{rule}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section
                id="learning-waterfall"
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 deferred-section scroll-mt-24"
              >
                <div className="text-center mb-16">
                  <h2 className="font-display font-black text-3xl md:text-4xl mb-4">学习瀑布流入口</h2>
                  <p className="text-gray-600 font-medium max-w-2xl mx-auto">
                    16 个课时的学习路线，从数字孪生到发布，逐步完成“校园微更新”。
                    <br />
                    <span className="text-sm text-steam-blue font-bold mt-2 inline-block animate-pulse">
                      点击阶段卡片进入瀑布流学习 👇
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10 pb-8">
                  {effectiveModules.map((module, index) => (
                    <ModuleCard key={module.id} module={module} index={index} onClick={handleModuleSelect} />
                  ))}
                </div>
              </section>

              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 deferred-section">
                <ToolsAndBadges />
              </section>
            </>
          )}
        </main>
      </div>
    </CourseHostBridgeProvider>
  );
};
