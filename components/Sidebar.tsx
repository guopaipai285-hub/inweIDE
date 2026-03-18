import React, { useMemo, useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { ViewState, UserRole } from '../types';
import { User } from '../types';
import { canManageCategories } from '../utils/permissions';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  user: User;
  onLogout?: () => void;
}

// 样式常量
const SIDEBAR_WIDTH = {
  EXPANDED: 288,
  COLLAPSED: 80,
} as const;

const TOOLTIP_OFFSET = 92; // COLLAPSED + 12px gap

// 菜单项配置（移到组件外部避免重复创建）
const MENU_ITEMS: { id: ViewState; icon: string; label: string; requiresPermission?: (user: User) => boolean }[] = [
  { id: 'landing', icon: 'home', label: '首页' },
  { id: 'library', icon: 'school', label: '课程' },
  { id: 'dashboard', icon: 'person', label: '仪表盘' },
  { id: 'ide', icon: 'terminal', label: 'IDE' },
  {
    id: 'course_creator',
    icon: 'smart_toy',
    label: 'Aike教研中心',
    requiresPermission: (user) => user.role === UserRole.TEACHER || user.role === UserRole.ADMIN
  },
  {
    id: 'category_management',
    icon: 'category',
    label: '分类管理',
    requiresPermission: (user) => canManageCategories(user)
  },
  {
    id: 'system_config',
    icon: 'settings',
    label: '系统配置',
    requiresPermission: (user) => user.role === UserRole.ADMIN
  },
];

// 提取 Tooltip 组件消除重复
const CollapsedTooltip = React.memo<{ text: string }>(({ text }) => (
  <div
    className="fixed bg-gray-800 text-white text-xs px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-[9999] shadow-lg whitespace-nowrap"
    style={{ left: `${TOOLTIP_OFFSET}px` }}
  >
    {text}
  </div>
));

CollapsedTooltip.displayName = 'CollapsedTooltip';

export const Sidebar = React.memo<SidebarProps>(({ currentView, setView, user, onLogout }) => {
  const [isHovered, setIsHovered] = useState(false);

  // 使用 useMemo 缓存计算结果
  const shouldAutoCollapse = useMemo(
    () =>
      currentView === 'ide' ||
      currentView === 'library' ||
      currentView === 'dashboard' ||
      currentView === 'campus_course' ||
      currentView === 'solo_theory' ||
      currentView === 'project_detail' ||
      currentView === 'category_management' ||
      currentView === 'course_editor' ||
      currentView === 'course_creator' ||
      currentView === 'system_config',
    [currentView]
  );

  const isCollapsed = shouldAutoCollapse && !isHovered;

  // 使用 useCallback 缓存回调函数
  const handleViewChange = useCallback(
    (view: ViewState) => () => setView(view),
    [setView]
  );

  return (
    <motion.aside
      initial={{ width: SIDEBAR_WIDTH.EXPANDED }}
      animate={{ width: isCollapsed ? SIDEBAR_WIDTH.COLLAPSED : SIDEBAR_WIDTH.EXPANDED }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="hidden lg:flex flex-col bg-surface-light border-r border-slate-100 h-full py-6 justify-between flex-shrink-0 z-[100]"
    >
      <div className={`flex flex-col overflow-hidden ${isCollapsed ? 'px-2 gap-6' : 'px-6 gap-8'}`}>
        {/* Profile Card */}
        <div
          onClick={handleViewChange('dashboard')}
          className={`flex items-center rounded-2xl bg-background-light hover:bg-slate-100 transition-colors cursor-pointer group relative
            ${isCollapsed ? 'justify-center p-2 size-12 mx-auto' : 'gap-4 p-3'}
          `}
        >
          <div className="relative flex-shrink-0">
            <div
              className={`bg-center bg-no-repeat bg-cover rounded-full shadow-sm border-2 border-white
                ${isCollapsed ? 'size-8' : 'size-12'}
              `}
              style={{ backgroundImage: `url(${user.avatar})` }}
            />
            {!isCollapsed && (
              <div className="absolute bottom-0 right-0 size-3 bg-green-500 rounded-full border-2 border-white" />
            )}
          </div>

          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col whitespace-nowrap overflow-hidden"
            >
              <h1 className="text-primary text-base font-bold leading-tight transition-colors">
                {user.name}
              </h1>
              <p className="text-primary/70 text-xs font-medium">Lv.3 工程师</p>
            </motion.div>
          )}

          {isCollapsed && <CollapsedTooltip text={user.name} />}
        </div>

        {/* Nav Links */}
        <nav className="flex flex-col gap-2">
          {MENU_ITEMS.filter(item => {
            // 如果没有权限要求，直接显示
            if (!item.requiresPermission) return true;
            // 如果有权限要求，检查用户是否满足
            try {
              return item.requiresPermission(user);
            } catch (error) {
              console.error('权限检查失败:', error);
              return false;
            }
          }).map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={handleViewChange(item.id)}
                className={`flex items-center transition-all group whitespace-nowrap relative
                  ${isCollapsed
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
                    ${isCollapsed ? 'text-[28px]' : 'text-[24px]'}
                    ${isActive ? 'filled-icon' : ''}
                    group-hover:scale-110
                  `}
                >
                  {item.icon}
                </span>
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`text-sm ${
                      isActive ? 'text-primary' : 'text-primary/85'
                    }`}
                  >
                    {item.label}
                  </motion.span>
                )}
                {isCollapsed && <CollapsedTooltip text={item.label} />}
              </button>
            );
          })}
        </nav>
      </div>

      <div className={`flex flex-col gap-4 ${isCollapsed ? 'px-2' : 'px-6'}`}>
        <button
          onClick={handleViewChange('ide')}
          className={`flex cursor-pointer items-center rounded-xl bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 group relative
            ${isCollapsed ? 'justify-center size-12 mx-auto' : 'w-full h-12 justify-center gap-2 overflow-hidden'}
          `}
        >
          <span className="material-symbols-outlined text-[20px]">add_circle</span>
          {!isCollapsed && <span className="text-sm font-bold tracking-wide text-white">新建项目</span>}
          {isCollapsed && <CollapsedTooltip text="新建项目" />}
        </button>

        <button
          className={`flex items-center text-text-sub hover:text-text-main cursor-pointer transition-colors group relative
            ${isCollapsed ? 'justify-center p-2' : 'gap-3 px-4 py-2 w-full'}
          `}
        >
          <span className="material-symbols-outlined text-[20px]">settings</span>
          {!isCollapsed && <span className="text-sm font-medium text-primary/85">设置</span>}
          {isCollapsed && <CollapsedTooltip text="设置" />}
        </button>

        {onLogout && (
          <button
            onClick={onLogout}
            className={`flex items-center text-red-500 hover:text-red-600 cursor-pointer transition-colors group relative
              ${isCollapsed ? 'justify-center p-2' : 'gap-3 px-4 py-2 w-full'}
            `}
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            {!isCollapsed && <span className="text-sm font-medium">退出登录</span>}
            {isCollapsed && <CollapsedTooltip text="退出登录" />}
          </button>
        )}
      </div>
    </motion.aside>
  );
});

Sidebar.displayName = 'Sidebar';
