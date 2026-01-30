import React from 'react';
import { motion } from 'framer-motion';
import { ViewState } from '../types';
import { CURRENT_USER } from '../constants';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const isIdeMode = currentView === 'ide';

  const menuItems: { id: ViewState; icon: string; label: string }[] = [
    { id: 'landing', icon: 'home', label: '首页' },
    { id: 'library', icon: 'school', label: '课程' },
    { id: 'dashboard', icon: 'person', label: '仪表盘' },
    { id: 'ide', icon: 'terminal', label: 'IDE' },
  ];

  return (
    <motion.aside 
      layout
      initial={{ width: 288 }} // w-72 = 18rem = 288px
      animate={{ width: isIdeMode ? 80 : 288 }} // w-20 = 5rem = 80px
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="hidden lg:flex flex-col bg-surface-light border-r border-slate-100 h-full py-6 justify-between flex-shrink-0 z-20 overflow-hidden"
    >
      <div className={`flex flex-col ${isIdeMode ? 'px-2 gap-6' : 'px-6 gap-8'}`}>
        {/* Profile Card */}
        <div 
            onClick={() => setView('dashboard')}
            className={`flex items-center rounded-2xl bg-background-light hover:bg-slate-100 transition-colors cursor-pointer group
              ${isIdeMode ? 'justify-center p-2 size-12 mx-auto' : 'gap-4 p-3'}
            `}
        >
          <div className="relative flex-shrink-0">
            <div 
              className={`bg-center bg-no-repeat bg-cover rounded-full shadow-sm border-2 border-white
                ${isIdeMode ? 'size-8' : 'size-12'}
              `}
              style={{ backgroundImage: `url(${CURRENT_USER.avatar})` }}
            ></div>
            {!isIdeMode && <div className="absolute bottom-0 right-0 size-3 bg-green-500 rounded-full border-2 border-white"></div>}
          </div>
          
          {!isIdeMode && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col whitespace-nowrap overflow-hidden"
            >
              <h1 className="text-text-main text-base font-bold leading-tight group-hover:text-primary transition-colors">
                {CURRENT_USER.name}
              </h1>
              <p className="text-text-sub text-xs font-medium">Lv.{CURRENT_USER.level} 工程师</p>
            </motion.div>
          )}
        </div>

        {/* Nav Links */}
        <nav className="flex flex-col gap-2">
          {menuItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex items-center transition-all group whitespace-nowrap relative
                  ${isIdeMode 
                    ? 'justify-center p-3 rounded-xl mx-auto' 
                    : 'gap-3 px-4 py-3 rounded-xl w-full text-left'
                  }
                  ${isActive 
                    ? 'bg-primary/10 text-primary font-bold' 
                    : 'text-text-sub hover:bg-slate-50 hover:text-primary font-medium'
                  }`}
              >
                <span 
                    className={`material-symbols-outlined transition-transform
                        ${isIdeMode ? 'text-[28px]' : 'text-[24px]'} 
                        ${isActive ? 'filled-icon' : ''} 
                        group-hover:scale-110
                    `}
                >
                  {item.icon}
                </span>
                {!isIdeMode && <span className="text-sm">{item.label}</span>}
                
                {/* Tooltip for IDE mode */}
                {isIdeMode && (
                    <div className="absolute left-14 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                        {item.label}
                    </div>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className={`flex flex-col gap-4 ${isIdeMode ? 'px-2' : 'px-6'}`}>
        <button 
          onClick={() => setView('ide')}
          className={`flex cursor-pointer items-center overflow-hidden rounded-xl bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95
             ${isIdeMode ? 'justify-center size-12 mx-auto' : 'w-full h-12 justify-center gap-2'}
          `}
        >
          <span className="material-symbols-outlined text-[20px]">add_circle</span>
          {!isIdeMode && <span className="text-sm font-bold tracking-wide">新建项目</span>}
        </button>
        <button 
            className={`flex items-center text-text-sub hover:text-text-main cursor-pointer transition-colors
                ${isIdeMode ? 'justify-center p-2' : 'gap-3 px-4 py-2 w-full'}
            `}
        >
          <span className="material-symbols-outlined text-[20px]">settings</span>
          {!isIdeMode && <span className="text-sm font-medium">设置</span>}
        </button>
      </div>
    </motion.aside>
  );
};
