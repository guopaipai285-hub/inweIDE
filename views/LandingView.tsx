import React from 'react';
import { motion } from 'framer-motion';
import { IMAGES } from '../constants';
import { ViewState } from '../types';
import { Background3D } from '../components/Background3D';
import { ParticleCursor } from '../components/ParticleCursor';

export const LandingView: React.FC<{ setView: (view: ViewState) => void }> = ({ setView }) => {
    return (
        <div className="flex flex-col h-full overflow-hidden relative">
            <Background3D />
            <ParticleCursor />

            {/* Header - Compact padding */}
            <header className="relative z-50 flex items-center justify-between px-6 py-4 lg:px-12 max-w-[1600px] mx-auto w-full">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
                    <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                        <span className="material-symbols-outlined text-2xl">smart_toy</span>
                    </div>
                    <span className="text-2xl font-bold text-corporate-blue tracking-tight font-display">因未IDE</span>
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
                    {/* ADJUSTMENT VALUES: 
                - Vertical: pt-28 (Change this number to move Up/Down)
                - Horizontal: xl:pl-12 (Change this number to move Left/Right on large screens) 
            */}
                    <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left space-y-8 pr-0 lg:pr-12 pl-0 lg:pl-8 xl:pl-12 pt-28">

                        {/* Title Stack - Using w-fit and flex justify-between to force equal width */}
                        <h1 className="flex flex-col font-black font-display leading-none w-fit mx-auto lg:mx-0">
                            {/* First line: Flex justify to match width of second line */}
                            <div className="flex justify-between w-full text-corporate-blue font-bold text-[1.5rem] lg:text-[2rem] xl:text-[2.4rem] mb-2 lg:mb-4 opacity-80 select-none">
                                <span>未</span><span>来</span><span>工</span><span>程</span><span>师</span><span>的</span>
                            </div>
                            {/* Second line: Defines the width, larger font */}
                            {/* Reduced font size and added whitespace-nowrap to keep it on one line as requested */}
                            <span className="block text-[3.2rem] lg:text-[5rem] xl:text-[6rem] text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-dark tracking-tight pb-3 -ml-1 whitespace-nowrap">
                                造物工作台
                            </span>
                        </h1>

                        <p className="text-lg lg:text-xl text-slate-500 font-medium leading-relaxed max-w-xl">
                            一站式AI协作，专为青少年工程设计，<br />
                            让复杂的机器人开发变得简单直观，<br />
                            在创新实践中践行大思政。
                        </p>

                        <div className="pt-4 w-full flex justify-center lg:justify-start">
                            <button
                                onClick={() => setView('library')}
                                className="group flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-dark text-white text-base font-bold rounded-full shadow-lg shadow-primary/30 transition-all transform hover:-translate-y-1 active:scale-95"
                            >
                                免费试用 因未IDE
                                <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform text-xl">arrow_forward</span>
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
                    {/* Right Side - Empty for 3D Background Visibility */}
                    <div className="hidden lg:block w-1/2"></div>
                </div>
            </section>
        </div>
    );
};