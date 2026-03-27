import React, { useMemo, useState } from 'react';
import { TOOLBOX, BADGES } from '../data';
import { GLOSSARY_ENTRIES } from '../glossary';
import { HostLink } from './HostLink';

export const ToolsAndBadges: React.FC = () => {
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const glossaryGroups = useMemo(() => {
    const groups = new Map<string, typeof GLOSSARY_ENTRIES>();
    GLOSSARY_ENTRIES.forEach((entry) => {
      const current = groups.get(entry.category) ?? [];
      current.push(entry);
      groups.set(entry.category, current);
    });
    return Array.from(groups.entries());
  }, []);

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
      {/* Toolbox Section */}
      <div className="bg-white rounded-[2rem] border-4 border-steam-dark shadow-cartoon p-6 md:p-8 lg:col-span-2 lg:self-start">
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

          <div className="sm:col-span-2 rounded-[1.5rem] border-2 border-steam-dark/10 bg-paper-bg overflow-hidden">
            <button
              type="button"
              onClick={() => setGlossaryOpen((prev) => !prev)}
              className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-steam-blue/10"
              aria-expanded={glossaryOpen}
            >
              <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center shadow-sm text-steam-blue">
                <span className="material-icons-round text-[28px]">menu_book</span>
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-steam-dark">术语词汇表</h4>
                <p className="text-xs text-gray-500">把课程里常用的工程、建模、AI 设计词汇集中放在这里。</p>
              </div>
              <span className={`material-icons-round ml-auto text-gray-400 transition-transform ${glossaryOpen ? 'rotate-180 text-steam-blue' : ''}`}>
                expand_more
              </span>
            </button>

            {glossaryOpen && (
              <div className="border-t-2 border-steam-dark/10 bg-white px-4 py-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {glossaryGroups.map(([category, entries]) => (
                    <div key={category} className="rounded-2xl border-2 border-steam-dark/10 bg-paper-bg p-4">
                      <div className="mb-3 inline-flex rounded-full bg-white px-3 py-1 text-xs font-black text-steam-blue border border-steam-dark/10">
                        {category}
                      </div>
                      <div className="space-y-3">
                        {entries.map((entry) => (
                          <div key={entry.term} className="rounded-xl bg-white px-3 py-3 border border-steam-dark/5">
                            <div className="font-black text-steam-dark">{entry.term}</div>
                            <div className="mt-1 text-sm leading-6 text-gray-600">{entry.definition}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Badges Section */}
      <div className="rounded-[2rem] border-4 border-steam-dark bg-white p-6 text-steam-dark shadow-cartoon relative overflow-hidden lg:self-start md:p-8">
        <div className="absolute top-0 right-0 h-32 w-32 -mr-10 -mt-10 rounded-full bg-steam-blue/10 blur-3xl"></div>
        
        <div className="flex items-center gap-3 mb-6 relative z-10">
          <div className="w-10 h-10 bg-steam-yellow rounded-full flex items-center justify-center border-2 border-white text-steam-dark">
            <span className="material-icons-round">emoji_events</span>
          </div>
          <h2 className="font-display font-black text-2xl">我的勋章</h2>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4">
          {BADGES.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-[1.75rem] border p-3 ${
                badge.unlocked
                  ? 'border-steam-dark/12 bg-white shadow-[0_18px_36px_rgba(15,23,42,0.08)]'
                  : 'border-steam-dark/8 bg-white opacity-60'
              }`}
            >
              <div className="relative aspect-square overflow-hidden rounded-[1rem] border border-black/70 bg-black">
                {badge.image ? (
                  <div className="relative flex h-full w-full items-center justify-center p-3">
                    <img
                      src={badge.image}
                      alt={badge.name}
                      className={`h-full w-full object-contain ${badge.unlocked ? '' : 'grayscale brightness-75'}`}
                    />
                  </div>
                ) : (
                  <>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.24),transparent_55%)]" />
                    <div className={`relative flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-lg ${badge.unlocked ? '' : 'grayscale'}`}>
                      <span className={`material-icons-round text-[42px] ${badge.color}`}>{badge.icon}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
