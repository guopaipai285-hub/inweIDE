import React from 'react';
import { TOOLBOX, BADGES } from '../data';
import { HostLink } from './HostLink';

export const ToolsAndBadges: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Toolbox Section */}
      <div className="lg:col-span-2 bg-white rounded-[2rem] border-4 border-steam-dark shadow-cartoon p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-steam-blue rounded-full flex items-center justify-center border-2 border-steam-dark text-white">
            <span className="material-icons-round">construction</span>
          </div>
          <h2 className="font-display font-black text-2xl text-steam-dark">工程师工具箱</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TOOLBOX.map((tool, idx) => {
            const isIdeLink = tool.name.includes('IDE') || tool.url.includes('127.0.0.1:3000');
            return (
            <HostLink
              key={idx}
              href={tool.url}
              kind={isIdeLink ? 'ide' : 'external'}
              titleForHost={tool.name}
              className="flex items-center gap-4 p-4 rounded-xl bg-paper-bg hover:bg-steam-blue/10 border-2 border-transparent hover:border-steam-blue transition-all group"
            >
              <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center shadow-sm text-2xl group-hover:scale-110 transition-transform">
                 {tool.category === 'AI' ? '✨' : tool.category === '3D' ? '🧊' : '📏'}
              </div>
              <div>
                <h4 className="font-bold text-steam-dark">{tool.name}</h4>
                <p className="text-xs text-gray-500 line-clamp-1">{tool.description}</p>
              </div>
              <span className="material-icons-round text-gray-300 ml-auto group-hover:text-steam-blue">open_in_new</span>
            </HostLink>
          )})}
        </div>
      </div>

      {/* Badges Section */}
      <div className="bg-steam-dark rounded-[2rem] p-6 md:p-8 text-white shadow-cartoon relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
        
        <div className="flex items-center gap-3 mb-6 relative z-10">
          <div className="w-10 h-10 bg-steam-yellow rounded-full flex items-center justify-center border-2 border-white text-steam-dark">
            <span className="material-icons-round">emoji_events</span>
          </div>
          <h2 className="font-display font-black text-2xl">我的勋章</h2>
        </div>

        <div className="grid grid-cols-2 gap-4 relative z-10">
          {BADGES.map((badge) => (
            <div key={badge.id} className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 ${badge.unlocked ? 'bg-white/10 border-white/20' : 'bg-black/20 border-white/5 opacity-50'} text-center`}>
              <div className={`w-12 h-12 rounded-full bg-white flex items-center justify-center mb-2 shadow-lg ${badge.unlocked ? '' : 'grayscale'}`}>
                <span className={`material-icons-round text-2xl ${badge.color}`}>{badge.icon}</span>
              </div>
              <span className="font-bold text-sm mb-1">{badge.name}</span>
              <span className="text-[10px] text-gray-300 leading-tight">{badge.description}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
