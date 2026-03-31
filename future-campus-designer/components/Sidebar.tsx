import React from 'react';

type SidebarView = 'landing' | 'library' | 'dashboard' | 'ide';

const MENU_ITEMS: { id: SidebarView; icon: string; label: string }[] = [
  { id: 'landing', icon: 'home', label: 'Aike首页' },
  { id: 'library', icon: 'school', label: '课程' },
  { id: 'dashboard', icon: 'person', label: '仪表盘' },
  { id: 'ide', icon: 'terminal', label: 'IDE' },
];

const USER = {
  name: '小狮子',
  level: 1,
  avatar:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDO3ZarqdWLVQowpOzSaxe8p_K0heCMgAxFvHZ3a-m856UFGx5z9jOv5rlbAX9JT4k3m-JmEQBuMVrSCMSxEA8iz2y4GuCdn1AMNLkhfpWofqNhubN-jj7F6NlIVeoJ457VRpunB8ep1YfWnHnQ8HFLCU8VOxhTgzx_RAehQUYk1oKlEEVKsakc2Zjnq2ibiF41lzyT76YrVA9rrDB-xq8a2LnplYf_KdztXBZEmaLvFETRdzwt692yV-caIwwpIA1I_IDdDUQ5RXg',
};

interface SidebarProps {
  activeView?: SidebarView;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView = 'library' }) => {
  return (
    <aside className="hidden lg:flex flex-col w-72 bg-surface-light border-r border-slate-100 min-h-screen py-6 justify-between flex-shrink-0 z-20 font-sidebar">
      <div className="flex flex-col px-6 gap-8">
        <div className="flex items-center rounded-2xl bg-background-light hover:bg-slate-100 transition-colors cursor-pointer group gap-4 p-3">
          <div className="relative flex-shrink-0">
            <div
              className="bg-center bg-no-repeat bg-cover rounded-full shadow-sm border-2 border-white size-12"
              style={{ backgroundImage: `url(${USER.avatar})` }}
            />
            <div className="absolute bottom-0 right-0 size-3 bg-green-500 rounded-full border-2 border-white" />
          </div>
          <div className="flex flex-col whitespace-nowrap overflow-hidden">
            <h1 className="text-text-main text-base font-bold leading-tight group-hover:text-primary transition-colors">
              {USER.name}
            </h1>
            <p className="text-text-sub text-xs font-medium">Lv.{USER.level} 工程师</p>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          {MENU_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`flex items-center transition-all group whitespace-nowrap relative gap-3 px-4 py-3 rounded-xl w-full text-left
                  ${isActive
                    ? 'bg-primary/10 text-primary font-bold'
                    : 'text-text-sub hover:bg-slate-50 hover:text-primary font-medium'
                  }`}
              >
                <span
                  className={`material-symbols-outlined transition-transform text-[24px] ${
                    isActive ? 'filled-icon' : ''
                  } group-hover:scale-110`}
                >
                  {item.icon}
                </span>
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-4 px-6">
        <button
          type="button"
          className="flex cursor-pointer items-center overflow-hidden rounded-xl bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 w-full h-12 justify-center gap-2"
        >
          <span className="material-symbols-outlined text-[20px]">add_circle</span>
          <span className="text-sm font-bold tracking-wide">新建项目</span>
        </button>
        <button
          type="button"
          className="flex items-center text-text-sub hover:text-text-main cursor-pointer transition-colors gap-3 px-4 py-2 w-full"
        >
          <span className="material-symbols-outlined text-[20px]">settings</span>
          <span className="text-sm font-medium">设置</span>
        </button>
      </div>
    </aside>
  );
};
