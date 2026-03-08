import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ViewState } from '../types';

// GenState enum
enum GenState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  PLAYING = 'PLAYING',
  FINISHED = 'FINISHED',
  ERROR = 'ERROR'
}

interface WastelandLandingViewProps {
  setView: (view: ViewState) => void;
}

const VEO_PROMPT = "Cinematic, dark cartoon wasteland industrial style. Close up of a child's hand flipping a rusty switch. Electric current zaps, sparks fly, zizi sound visual representation. Camera follows electricity through red and blue wires, transformers, gauges, steam, and small colored light beads. Final destination: a huge lightbulb. It flashes bright white. Text overlay 'Aike~' in jagged red and white punk font.";

export const WastelandLandingView: React.FC<WastelandLandingViewProps> = ({ setView }) => {
  const [genState, setGenState] = useState<GenState>(GenState.IDLE);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showOverlay, setShowOverlay] = useState(true);

  useEffect(() => {
    if (genState === GenState.PLAYING && videoRef.current) {
      videoRef.current.play().catch(e => console.error("Autoplay failed:", e));
      setShowOverlay(false);
    } else if (genState === GenState.FINISHED || genState === GenState.IDLE) {
      setShowOverlay(true);
    }
  }, [genState]);

  const handleStartGeneration = useCallback(async () => {
    if (genState === GenState.GENERATING) return;

    // 如果已有视频，直接播放
    if (videoUrl) {
      setGenState(GenState.PLAYING);
      return;
    }

    // 模拟视频生成（实际应该调用 Gemini API）
    setGenState(GenState.GENERATING);

    // 这里应该调用真实的 Gemini Veo API
    // 暂时使用占位逻辑
    setTimeout(() => {
      alert("视频生成功能需要配置 Gemini API Key。点击确定后将进入主站。");
      setGenState(GenState.IDLE);
      setView('library');
    }, 2000);
  }, [genState, videoUrl, setView]);

  const handleVideoEnded = useCallback(() => {
    setGenState(GenState.FINISHED);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-display text-gray-800 selection:bg-red-600 selection:text-white overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white/95 backdrop-blur-sm px-8 py-4 sticky top-0 z-50 h-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center size-10 bg-gradient-to-tr from-cyan-500 to-green-500 rounded-xl shadow-lg text-white overflow-visible group">
            <span className="material-symbols-outlined absolute text-[28px] mt-1 text-white z-10">smart_toy</span>
            <span className="material-symbols-outlined absolute -top-2 -right-2 text-[20px] text-yellow-300 drop-shadow-[0_0_5px_rgba(253,224,71,0.8)] z-20 animate-pulse bg-white/10 rounded-full backdrop-blur-[1px]">lightbulb</span>
          </div>
          <div>
            <h2 className="text-gray-900 text-2xl font-bold tracking-tight font-display">
              Aike<span className="text-cyan-500">IDE</span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button
            onClick={() => setView('library')}
            className="text-sm font-medium text-gray-500 hover:text-cyan-500 transition-colors"
          >
            返回首页
          </button>
          <button
            onClick={() => setView('dashboard')}
            className="text-sm font-medium text-gray-500 hover:text-cyan-500 transition-colors"
          >
            注册登陆
          </button>

          <button
            onClick={() => setView('library')}
            className="relative group overflow-hidden rounded-full bg-gray-900 px-6 py-2.5 transition-all hover:bg-cyan-500 hover:shadow-[0_0_20px_rgba(0,184,212,0.4)]"
          >
            <span className="relative z-10 flex items-center gap-2 text-sm font-bold text-white">
              <span>开始创造</span>
              <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">rocket_launch</span>
            </span>
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <main className="flex-1 relative shadow-xl z-10 p-2 h-[calc(100vh-80px)]">
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-black group selection:bg-red-600 selection:text-white rounded-2xl ring-1 ring-white/10 shadow-2xl">

          {/* Background Image */}
          <div className={`absolute inset-0 z-0 transition-opacity duration-1000 ${genState === GenState.PLAYING ? 'opacity-0' : 'opacity-100'}`}>
            <img
              alt="Wasteland industrial background"
              className="w-full h-full object-cover opacity-60 grayscale-[30%] contrast-125"
              src="https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070&auto=format&fit=crop"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/40"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,transparent_0%,#000000_100%)]"></div>

            {/* Decorative Wires */}
            <svg className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40" preserveAspectRatio="none">
              <path d="M-50,0 Q100,200 300,0" fill="none" stroke="#374151" strokeWidth="2" />
              <path d="M100%,0 Q80%,300 50%,0" fill="none" stroke="#1f2937" strokeWidth="3" />
              <path d="M0,100 Q50%,400 100%,50" fill="none" stroke="#4b5563" strokeWidth="1" strokeDasharray="5,5" />
            </svg>
          </div>

          {/* Video Player */}
          {videoUrl && (
            <video
              ref={videoRef}
              src={videoUrl}
              className={`absolute inset-0 w-full h-full object-contain z-10 transition-opacity duration-500 ${genState === GenState.PLAYING ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
              onEnded={handleVideoEnded}
              controls={false}
            />
          )}

          {/* Loading Overlay */}
          {genState === GenState.GENERATING && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md">
              <div className="relative mb-8">
                <div className="absolute inset-0 border-4 border-transparent border-t-cyan-500/60 border-b-cyan-500/60 rounded-full animate-spin"></div>
                <div className="absolute inset-2 border-4 border-transparent border-l-red-600/60 border-r-red-600/60 rounded-full animate-spin [animation-direction:reverse]"></div>
                <span className="material-symbols-outlined text-6xl text-white animate-pulse">memory</span>
              </div>
              <p className="text-xl font-bold text-cyan-500 tracking-[0.2em] animate-pulse">
                &lt; 正在编译创意回路... /&gt;
              </p>
            </div>
          )}

          {/* Central Content - Lightbulb */}
          <div
            className={`
              relative z-20 flex flex-col items-center justify-center text-center w-full max-w-7xl mx-auto transition-all duration-700 px-4 h-full pb-20
              ${showOverlay && genState !== GenState.GENERATING ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}
            `}
          >
            <div className="relative mb-2 sm:mb-4 flex flex-col items-center">
              <div
                className="relative flex flex-col items-center cursor-pointer group/bulb transform scale-75 sm:scale-100 origin-top"
                onClick={handleStartGeneration}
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
                  <div className="w-24 h-32 bg-gradient-to-b from-yellow-200/90 via-yellow-100/80 to-yellow-50/70 rounded-[50%] shadow-[0_0_40px_rgba(253,224,71,0.6)] group-hover/bulb:shadow-[0_0_80px_rgba(253,224,71,0.9)] transition-all duration-300 border-2 border-yellow-300/30"></div>

                  {/* Filament */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-16 border-2 border-orange-400/60 rounded-full"></div>
                  </div>

                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-yellow-300/20 rounded-[50%] blur-xl group-hover/bulb:bg-yellow-300/40 transition-all"></div>
                </div>

                {/* Base */}
                <div className="w-12 h-8 bg-gradient-to-b from-gray-700 to-gray-900 -mt-1 relative z-10 shadow-md">
                  <div className="w-full h-1 bg-gray-600 mb-0.5"></div>
                  <div className="w-full h-1 bg-gray-600 mb-0.5"></div>
                  <div className="w-full h-1 bg-gray-600"></div>
                </div>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white mb-4 sm:mb-6 tracking-tight leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
              点亮创意的<span className="text-cyan-400">火花</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg md:text-xl text-gray-300 max-w-2xl mb-6 sm:mb-8 leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              在废土般的现实中，用代码与想象力重建未来。<br className="hidden sm:inline" />
              每一次点击，都是一次创造的开始。
            </p>

            {/* CTA Button */}
            <button
              onClick={handleStartGeneration}
              className="group relative overflow-hidden rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-4 text-lg font-bold text-white shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-all hover:shadow-[0_0_50px_rgba(6,182,212,0.8)] hover:scale-105 active:scale-95"
            >
              <span className="relative z-10 flex items-center gap-3">
                <span className="material-symbols-outlined text-2xl">bolt</span>
                <span>启动创意引擎</span>
                <span className="material-symbols-outlined text-2xl group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </button>

            {/* Hint Text */}
            <p className="mt-6 text-xs sm:text-sm text-gray-400 animate-pulse">
              点击灯泡或按钮开始你的创造之旅
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
