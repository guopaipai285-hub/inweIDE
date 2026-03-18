import React from 'react';

export const Header: React.FC = () => {
  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b-4 border-steam-dark/10 py-3 px-4 md:px-8">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo Area */}
        <div className="flex items-center gap-3 cursor-pointer group ml-[10px]">
          <div className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center transform group-hover:scale-110 transition-transform">
             {/* Custom Robot Icon SVG */}
             <svg width="100%" height="100%" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-sm">
                {/* Ears/Antenna Connectors */}
                <rect x="6" y="23" width="6" height="8" rx="2" fill="#073B4C"/>
                <rect x="36" y="23" width="6" height="8" rx="2" fill="#073B4C"/>
                
                {/* Head */}
                <rect x="10" y="12" width="28" height="28" rx="6" fill="#118AB2" stroke="#073B4C" strokeWidth="3"/>
                
                {/* Antenna */}
                <path d="M24 12V6" stroke="#073B4C" strokeWidth="3" strokeLinecap="round"/>
                <circle cx="24" cy="5" r="3.5" fill="#EF476F" stroke="#073B4C" strokeWidth="2"/>
                
                {/* Eyes */}
                <circle cx="19" cy="24" r="3" fill="white"/>
                <circle cx="29" cy="24" r="3" fill="white"/>
                
                {/* Mouth */}
                <path d="M20 32H28" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
             </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-logo font-bold text-xl md:text-2xl text-steam-dark leading-tight">
              未来校园
              <span className="text-steam-red">设计师</span>
            </span>
            <span className="font-body text-xs font-bold text-gray-500 tracking-wider">STEAM 进阶实战</span>
          </div>
        </div>
      </div>
    </nav>
  );
};
