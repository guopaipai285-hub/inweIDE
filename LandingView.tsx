import React from 'react';
import { motion } from 'framer-motion';
import { IMAGES } from '../constants';
import { ViewState } from '../types';

export const LandingView: React.FC<{ setView: (view: ViewState) => void }> = ({ setView }) => {
  return (
    <div className="flex flex-col h-full overflow-y-auto relative bg-[#fdfdfd]">
      
      {/* Background Decor - Theme Colors */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
         <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[100px]"></div>
         <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-corporate-blue/5 rounded-full blur-[100px]"></div>
      </div>

      {/* Header - Compact padding */}
      <header className="relative z-50 flex items-center justify-between px-6 py-4 lg:px-12 max-w-[1600px] mx-auto w-full">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
             <span className="material-symbols-outlined text-2xl">smart_toy</span>
          </div>
          <span className="text-2xl font-bold text-corporate-blue tracking-tight font-display">FutureIDE</span>
        </div>
        <div className="flex items-center gap-6">
            <button className="hidden md:block text-slate-500 font-bold hover:text-corporate-blue transition-colors text-sm">返回官网</button>
            <button 
                onClick={() => setView('dashboard')}
                className="px-5 py-2 rounded-full border-2 border-corporate-blue text-corporate-blue font-bold hover:bg-corporate-blue hover:text-white transition-all shadow-sm hover:shadow-md text-sm"
            >
                登录注册
            </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 flex-1 flex flex-col justify-center w-full max-w-[1600px] mx-auto px-6 lg:px-12 pb-6 lg:py-0">
        <div className="flex flex-col lg:flex-row items-center w-full">
            
            {/* Left Content - Explicit 50% width with extra left padding for the visual gap */}
            <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left space-y-8 pr-0 lg:pr-12 pl-0 lg:pl-16 xl:pl-32">
                
                {/* Title Stack - Using w-fit and flex justify-between to force equal width */}
                <h1 className="flex flex-col font-black font-display leading-none w-fit mx-auto lg:mx-0">
                    {/* First line: Flex justify to match width of second line */}
                    <div className="flex justify-between w-full text-corporate-blue font-bold text-[1.8rem] lg:text-[2.4rem] xl:text-[2.8rem] mb-2 lg:mb-4 opacity-80 select-none">
                        <span>未</span><span>来</span><span>工</span><span>程</span><span>师</span><span>的</span>
                    </div>
                    {/* Second line: Defines the width, larger font */}
                    <span className="block text-[4rem] lg:text-[6.2rem] xl:text-[7.2rem] text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-dark tracking-tight pb-3 -ml-1">
                        造物工作台
                    </span>
                </h1>
                
                <p className="text-lg lg:text-xl text-slate-500 font-medium leading-relaxed max-w-xl">
                    一站式 AI 环境：从概念 Sketch 到实体机器人。<br/>
                    无需切换工具，打造心流不中断的实战课堂。
                </p>
                
                <div className="pt-4 w-full flex justify-center lg:justify-start">
                    <button 
                        onClick={() => setView('library')}
                        className="group flex items-center gap-3 px-10 py-4 bg-primary hover:bg-primary-dark text-white text-lg font-bold rounded-full shadow-xl shadow-primary/30 transition-all transform hover:-translate-y-1 active:scale-95"
                    >
                        免费试用 FutureIDE
                        <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform text-2xl">arrow_forward</span>
                    </button>
                </div>

                <div className="pt-8 opacity-80 w-full flex flex-col items-center lg:items-start">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Powered By</p>
                    <div className="flex justify-center lg:justify-start gap-8 text-slate-400">
                         <div className="flex flex-col items-center gap-1 group cursor-default">
                            <span className="material-symbols-outlined text-4xl group-hover:text-primary transition-colors">smart_toy</span>
                            <span className="text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity text-primary">AI</span>
                         </div>
                         <div className="flex flex-col items-center gap-1 group cursor-default">
                            <span className="material-symbols-outlined text-4xl group-hover:text-corporate-blue transition-colors">code</span>
                            <span className="text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity text-corporate-blue">Code</span>
                         </div>
                         <div className="flex flex-col items-center gap-1 group cursor-default">
                             <span className="material-symbols-outlined text-4xl group-hover:text-primary-dark transition-colors">memory</span>
                             <span className="text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity text-primary-dark">Hardware</span>
                         </div>
                    </div>
                </div>
            </div>

            {/* Right Image - Explicit 50% width */}
            <motion.div 
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="w-full lg:w-1/2 relative mt-12 lg:mt-0 flex justify-center lg:justify-end"
            >
                <div className="relative w-full max-w-[600px] aspect-square flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-corporate-blue/5 rounded-[3rem] transform rotate-3 scale-90 -z-10"></div>
                     <img 
                        src={IMAGES.landingHero} 
                        className="w-full h-full object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-700 p-8"
                        alt="FutureIDE Workbench"
                    />
                    
                    {/* Floating Badge 1 */}
                    <motion.div 
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute top-[15%] left-[5%] bg-white p-3 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3 z-10"
                    >
                        <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent-dark">
                            <span className="material-symbols-outlined text-xl text-[#d4ac2b]">lightbulb</span>
                        </div>
                        <div>
                            <div className="text-sm font-bold text-corporate-blue">创意生成</div>
                            <div className="text-xs text-slate-400">AI 辅助构思</div>
                        </div>
                    </motion.div>

                    {/* Floating Badge 2 */}
                    <motion.div 
                        animate={{ y: [0, 10, 0] }}
                        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                        className="absolute bottom-[20%] right-[0%] bg-white p-3 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3 z-10"
                    >
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined text-xl">code</span>
                        </div>
                        <div>
                            <div className="text-sm font-bold text-corporate-blue">自动编程</div>
                            <div className="text-xs text-slate-400">Python/C++</div>
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
      </section>
    </div>
  );
};