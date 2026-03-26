import React, { useState } from 'react';
import { ViewState, User } from '../types';
import { RegistrationModal } from '../components/RegistrationModal';

interface WastelandLandingViewProps {
  setView: (view: ViewState) => void;
  user?: { name: string } | null;
  onRegister?: (user: User) => void;
}

export const WastelandLandingView: React.FC<WastelandLandingViewProps> = ({ setView, user, onRegister }) => {
  const [showRegister, setShowRegister] = useState(false);

  const handleEnter = () => {
    if (user) {
      setView('library');
    } else {
      setShowRegister(true);
    }
  };

  const handleRegisterClick = () => {
    if (user) {
      setView('library');
    } else {
      setShowRegister(true);
    }
  };

  const handleHomeClick = () => {
    window.location.assign('/official-site/index.html');
  };

  const handleRegistered = (u: User) => {
    setShowRegister(false);
    onRegister?.(u);
    setView('library');
  };

  return (
    <div className="flex flex-col h-screen bg-surface-light font-display text-text-main selection:bg-primary selection:text-white overflow-hidden">
      {/* Registration Modal Overlay */}
      {showRegister && !user && (
        <div className="fixed inset-0 z-[100]">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowRegister(false)}></div>
          <div className="relative z-10">
            <RegistrationModal onSubmit={handleRegistered} onClose={() => setShowRegister(false)} />
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white/95 backdrop-blur-sm px-8 py-4 sticky top-0 z-50 h-20 shadow-sm">
        {/* Logo Area */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center size-10 bg-gradient-to-tr from-primary to-accent-green rounded-xl shadow-lg text-white overflow-visible group">
            <span className="material-symbols-outlined absolute text-[28px] mt-1 text-white z-10">smart_toy</span>
            <span className="material-symbols-outlined absolute -top-2 -right-2 text-[20px] text-yellow-300 drop-shadow-[0_0_5px_rgba(253,224,71,0.8)] z-20 animate-pulse bg-white/10 rounded-full backdrop-blur-[1px]">lightbulb</span>
          </div>
          <div>
            <h2 className="text-text-dark text-2xl font-bold tracking-tight font-logo">
              Aike<span className="text-primary">IDE</span>
            </h2>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-6">
          <button
            onClick={handleHomeClick}
            className="relative w-auto py-2.5 px-6 bg-white text-black font-bold text-sm rounded-full shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:bg-primary hover:text-white hover:shadow-[0_0_30px_rgba(0,184,212,0.6)] transition-all duration-300 group"
          >
            <span className="flex items-center justify-center gap-2 font-sc">
              <span className="material-symbols-outlined text-[18px]">home</span>
              <span>官网首页</span>
            </span>
          </button>

          <button
            onClick={handleRegisterClick}
            className="relative w-auto py-2.5 px-6 bg-white text-black font-bold text-sm rounded-full shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:bg-primary hover:text-white hover:shadow-[0_0_30px_rgba(0,184,212,0.6)] transition-all duration-300 group"
          >
            <span className="flex items-center justify-center gap-2 font-sc">
              <span className="material-symbols-outlined text-[18px]">{user ? 'dashboard' : 'person'}</span>
              <span>{user ? `进入课程` : '登录 / 注册'}</span>
            </span>
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <main className="flex-1 relative shadow-xl z-10 p-2 h-[calc(100vh-80px)]">
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-black group selection:bg-punk-red selection:text-white rounded-2xl ring-1 ring-white/10 shadow-2xl">

          {/* Background Image: Wasteland Style */}
          <div className="absolute inset-0 z-0">
            <img
              alt="Wasteland industrial background"
              className="w-full h-full object-cover opacity-60 grayscale-[30%] contrast-125"
              src="https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070&auto=format&fit=crop"
            />
            {/* Deep Industrial Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,transparent_0%,#000000_100%)]"></div>

            {/* Decorative Hanging Wires (SVG) */}
            <svg className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40" preserveAspectRatio="none">
              <path d="M-50,0 Q100,200 300,0" fill="none" stroke="#374151" strokeWidth="2" />
              <path d="M100%,0 Q80%,300 50%,0" fill="none" stroke="#1f2937" strokeWidth="3" />
              <path d="M0,100 Q50%,400 100%,50" fill="none" stroke="#4b5563" strokeWidth="1" strokeDasharray="5,5" />
            </svg>
          </div>

          {/* Central Content */}
          <div className="relative z-20 flex flex-col items-center justify-center text-center w-full max-w-7xl mx-auto px-4 h-full pb-20">

            {/* Main Visual Block */}
            <div className="relative mb-2 sm:mb-4 flex flex-col items-center">

              {/* The Hanging Lightbulb Assembly */}
              <div
                className="relative flex flex-col items-center cursor-pointer group/bulb transform scale-75 sm:scale-100 origin-top"
                onClick={handleEnter}
              >
                {/* Wire */}
                <div className="w-1 h-8 sm:h-16 bg-gradient-to-b from-gray-800 via-gray-700 to-black -mb-1 relative z-0"></div>

                {/* Socket */}
                <div className="w-16 h-12 bg-gradient-to-b from-gray-800 to-black rounded-t-md border-b-4 border-gray-600 shadow-lg relative z-10 flex flex-col items-center justify-end pb-1">
                  <div className="w-14 h-1 bg-gray-700 mb-1 opacity-50"></div>
                  <div className="w-14 h-1 bg-gray-700 opacity-50"></div>
                </div>

                {/* Bulb */}
                <div className="relative -mt-2 z-20">
                  <div className="absolute inset-0 bg-amber-500/20 blur-[60px] rounded-full scale-[2.5] group-hover/bulb:bg-amber-400/30 transition-colors duration-300"></div>
                  <div className="absolute top-10 left-10 right-10 bottom-10 bg-white/10 blur-[30px] rounded-full animate-pulse"></div>

                  <span className="relative material-symbols-outlined filled-icon text-[160px] sm:text-[240px] text-amber-50 drop-shadow-[0_0_25px_rgba(245,158,11,0.8)] group-hover/bulb:drop-shadow-[0_0_40px_rgba(251,191,36,1)] transition-all duration-300">
                    lightbulb
                  </span>

                  <span className="absolute inset-0 material-symbols-outlined filled-icon text-[160px] sm:text-[240px] text-amber-200/50 pointer-events-none mix-blend-overlay">
                    lightbulb
                  </span>
                </div>

                {/* Sparks */}
                <div className="absolute top-40 -right-12 text-punk-red animate-pulse delay-75 z-30 opacity-80">
                  <span className="material-symbols-outlined filled-icon text-6xl rotate-12 drop-shadow-[0_0_10px_rgba(242,13,13,1)]">flash_on</span>
                </div>
                <div className="absolute top-48 -left-12 text-blue-400 animate-pulse delay-700 z-30 opacity-80">
                  <span className="material-symbols-outlined filled-icon text-5xl -rotate-12 drop-shadow-[0_0_10px_rgba(59,130,246,1)]">electric_bolt</span>
                </div>
              </div>

              {/* Title */}
              <div className="relative scale-125 sm:scale-150 origin-top mt-0 z-40">
                <h1 className="text-white text-6xl sm:text-8xl font-punk leading-none relative drop-shadow-[4px_4px_0px_#f20d0d] -rotate-2 transform skew-x-[-5deg]">
                  Aike~
                </h1>
              </div>
            </div>

            {/* Info Card */}
            <div className="w-full max-w-3xl mt-10 sm:mt-20 mx-auto">
              <div className="flex items-end justify-between mb-2 px-4 opacity-60">
                <span className="text-xs font-mono text-primary/80">SYS.VER.4.0.1</span>
                <div className="h-px bg-primary/30 flex-grow mx-4"></div>
                <span className="text-xs font-mono text-primary/80">READY_STATE</span>
              </div>

              <div className="relative bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] group/card hover:border-primary/30 transition-colors duration-500">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary/50 rounded-tl-lg"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary/50 rounded-br-lg"></div>

                <div className="flex flex-col md:flex-row items-stretch">
                  <div className="flex-1 p-6 md:p-8 text-left relative z-10">
                    <div className="inline-block px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-primary text-xs font-bold font-sc tracking-wide mb-3">
                      EDU-OS / KERNEL
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold font-sc text-white mb-2 tracking-wide">
                      <span className="font-logo">Aike</span> 爱客教学操作系统
                    </h2>
                    <p className="text-gray-400 text-base md:text-lg font-sc leading-relaxed border-l-2 border-gray-700 pl-4">
                      把<span className="text-gray-200">课程开发</span>、<span className="text-gray-200">学习引导</span>与<span className="text-gray-200">智能评估</span>合为一体。
                      <span className="text-sm mt-1 block opacity-80">Make learning traceable, interpretable, and self-paced.</span>
                    </p>
                  </div>

                  <div className="md:w-56 bg-white/5 border-l border-white/5 flex flex-col items-center justify-center p-4 gap-3 relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '10px 10px'}}></div>

                    <button
                      onClick={handleEnter}
                      className="relative w-full py-3 bg-white text-black font-bold text-base rounded-lg shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:bg-primary hover:text-white hover:shadow-[0_0_30px_rgba(0,184,212,0.6)] transition-all duration-300 group/btn"
                    >
                      <span className="flex items-center justify-center gap-2">
                        <span className="font-sc">立即体验</span>
                        <span className="material-symbols-outlined text-lg group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
                      </span>
                    </button>

                    <div className="flex gap-2 text-gray-500 text-xs font-mono">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> ONLINE</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};
