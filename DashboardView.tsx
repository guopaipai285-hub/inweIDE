import React from 'react';
import { motion } from 'framer-motion';
import { CURRENT_USER } from '../constants';

export const DashboardView: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth h-full">
        <header className="mb-8 flex items-center justify-between">
             <h2 className="text-2xl font-black tracking-tight text-text-main">评估仪表盘</h2>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Profile Summary */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-soft border border-slate-100 flex items-center gap-6">
                <div className="relative flex-shrink-0">
                    <div className="size-24 rounded-full bg-cover bg-center border-4 border-background-light shadow-md" style={{ backgroundImage: `url('${CURRENT_USER.avatar}')` }}></div>
                    <div className="absolute -bottom-2 -right-2 bg-accent text-text-main text-xs font-bold px-3 py-1 rounded-full border-2 border-white shadow-sm">Lv.{CURRENT_USER.level}</div>
                </div>
                <div className="flex flex-col flex-1">
                    <h2 className="text-2xl font-bold text-text-main">{CURRENT_USER.name}</h2>
                    <p className="text-text-sub text-sm mb-3">{CURRENT_USER.role}</p>
                    <div className="flex gap-4">
                        <div>
                            <span className="block text-xl font-bold text-primary">{CURRENT_USER.projectsCompleted}</span>
                            <span className="text-[10px] text-text-sub font-bold uppercase tracking-wider">项目</span>
                        </div>
                        <div className="w-px h-full bg-slate-100"></div>
                        <div>
                            <span className="block text-xl font-bold text-primary">{CURRENT_USER.points}</span>
                            <span className="text-[10px] text-text-sub font-bold uppercase tracking-wider">积分</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Badges */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-soft border border-slate-100">
                <h3 className="text-lg font-bold text-text-main flex items-center gap-2 mb-4">
                    <span className="material-symbols-outlined text-accent text-xl">military_tech</span>
                    近期徽章
                </h3>
                <div className="flex gap-4">
                    {[
                        { icon: 'terminal', color: 'orange', label: '编程大师' },
                        { icon: 'precision_manufacturing', color: 'blue', label: '机器人建造者' },
                        { icon: 'smart_toy', color: 'purple', label: 'AI 逻辑' },
                        { icon: 'psychology', color: 'green', label: '问题解决者' },
                    ].map((badge, i) => (
                        <div key={i} className="flex flex-col items-center gap-2 group cursor-pointer w-20">
                            <div className={`size-14 rounded-full bg-${badge.color}-100 flex items-center justify-center text-${badge.color}-500 ring-2 ring-transparent group-hover:ring-${badge.color}-200 transition-all`}>
                                <span className="material-symbols-outlined text-3xl">{badge.icon}</span>
                            </div>
                            <span className="text-xs font-semibold text-text-sub text-center leading-tight">{badge.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Radar Chart Section */}
            <div className="lg:col-span-6 bg-white rounded-3xl p-8 shadow-soft border border-slate-100 flex flex-col items-center">
                 <h3 className="text-lg font-bold text-text-main w-full text-left mb-4">能力画像</h3>
                 <div className="relative w-64 h-64">
                    <div className="absolute inset-0 flex items-center justify-center">
                        <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="20" fill="none" stroke="#e2e8f0" />
                            <circle cx="50" cy="50" r="35" fill="none" stroke="#e2e8f0" />
                            <circle cx="50" cy="50" r="50" fill="none" stroke="#e2e8f0" />
                            <motion.polygon 
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                points="50,15 85,50 50,70 25,50" 
                                style={{ fill: 'rgba(255, 210, 63, 0.2)', stroke: '#FFD23F', strokeWidth: 2 }} 
                            />
                            <circle cx="50" cy="15" r="3" fill="#FFD23F" />
                            <circle cx="85" cy="50" r="3" fill="#FFD23F" />
                            <circle cx="50" cy="70" r="3" fill="#FFD23F" />
                            <circle cx="25" cy="50" r="3" fill="#FFD23F" />
                        </svg>
                    </div>
                    {/* Labels */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 text-[10px] font-bold">创造力</div>
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-4 text-[10px] font-bold">协作</div>
                    <div className="absolute left-0 top-1/2 -translate-x-6 text-[10px] font-bold">逻辑</div>
                    <div className="absolute right-0 top-1/2 translate-x-6 text-[10px] font-bold">解决问题</div>
                 </div>
            </div>

            {/* SOLO Taxonomy */}
            <div className="lg:col-span-6 bg-white rounded-3xl p-8 shadow-soft border border-slate-100">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-text-main">认知深度</h3>
                        <p className="text-xs text-text-sub mt-1">SOLO 分类进阶</p>
                    </div>
                    <div className="px-2 py-1 bg-primary/10 rounded-md">
                        <span className="text-xs font-bold text-primary">关联结构</span>
                    </div>
                </div>
                <div className="flex flex-col gap-4 relative pl-8 border-l-2 border-slate-100 ml-4">
                    <div className="relative">
                        <div className="absolute -left-[39px] top-1/2 -translate-y-1/2 size-5 rounded-full bg-slate-100 border-2 border-slate-200"></div>
                        <div className="p-3 rounded-xl flex items-center justify-between opacity-50 bg-slate-50">
                            <span className="text-xs font-bold uppercase">拓展抽象</span>
                            <span className="text-[10px] font-mono">Lv.5</span>
                        </div>
                    </div>
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="relative"
                    >
                        <div className="absolute -left-[39px] top-1/2 -translate-y-1/2 size-5 rounded-full bg-primary border-4 border-white shadow-sm z-10"></div>
                        <div className="bg-primary text-white p-4 rounded-xl flex items-center justify-between shadow-lg shadow-primary/20">
                            <div className="flex flex-col">
                                <span className="text-sm font-bold uppercase">关联结构</span>
                                <span className="text-[10px] opacity-80 font-medium">概念关联</span>
                            </div>
                            <span className="material-symbols-outlined text-lg">check_circle</span>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    </div>
  );
};