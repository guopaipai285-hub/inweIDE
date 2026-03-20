import React from 'react';
import { Module } from '../types';

interface ModuleCardProps {
  module: Module;
  index: number;
  onClick: (module: Module) => void;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({ module, index, onClick }) => {
  return (
    <div 
      onClick={() => onClick(module)}
      className={`group relative bg-white rounded-3xl border-4 border-transparent hover:border-steam-dark hover:shadow-cartoon transition-all duration-300 p-6 flex flex-col h-full cursor-pointer ${index % 2 === 0 ? 'md:translate-y-8' : ''}`}
    >
      {/* Connector Line for visual flow (CSS pseudo-element substitute) */}
      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 -z-10 h-10 w-1 bg-gray-200 md:hidden"></div>

      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className={`w-14 h-14 rounded-2xl ${module.color} flex items-center justify-center border-2 border-steam-dark shadow-cartoon-sm group-hover:scale-110 transition-transform`}>
          <span className="material-icons-round text-white text-3xl">{module.icon}</span>
        </div>
        <span className="font-display font-black text-4xl text-gray-100 absolute top-4 right-4 -z-0">
          {module.id}
        </span>
      </div>

      {/* Content */}
      <div className="relative z-10 flex-grow">
        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{module.phase}</div>
        <h3 className="font-display font-bold text-xl text-steam-dark mb-3 leading-tight group-hover:text-steam-blue transition-colors">
          {module.title}
        </h3>
        
        {/* Lesson List Preview */}
        <ul className="space-y-2 mb-4">
          {module.lessons.slice(0, 3).map((lesson) => (
            <li key={lesson.id} className="flex items-start gap-2 text-sm text-gray-600">
              <span className="material-icons-round text-base text-steam-green mt-0.5">check_circle_outline</span>
              <span className="line-clamp-1">{lesson.title}</span>
            </li>
          ))}
          {module.lessons.length > 3 && (
             <li className="text-xs text-gray-400 pl-6">+ {module.lessons.length - 3} 更多课程</li>
          )}
        </ul>
      </div>

      {/* Footer Tags */}
      <div className="mt-auto pt-4 border-t border-gray-100 group-hover:border-gray-200 transition-colors">
        <div className="flex flex-wrap gap-2 items-center">
            {module.tools.slice(0, 2).map((tool, i) => (
                <span key={i} className="px-2 py-1 bg-gray-100 rounded-lg text-xs font-bold text-gray-600 border border-gray-200">
                    {tool}
                </span>
            ))}
            <span className="flex items-center gap-1 text-xs font-bold text-steam-blue ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
              查看详情 <span className="material-icons-round text-sm">arrow_forward</span>
            </span>
        </div>
      </div>
    </div>
  );
};