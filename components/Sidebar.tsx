import React, { useMemo, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ViewState, UserRole } from '../types';
import { User } from '../types';
import { canManageCategories } from '../utils/permissions';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  user: User;
  onLogout?: () => void;
  onCreateProject?: () => void;
}

// 样式常量
const SIDEBAR_WIDTH = {
  EXPANDED: 288,
  COLLAPSED: 80,
} as const;

const TOOLTIP_OFFSET = 92; // COLLAPSED + 12px gap

// 菜单项配置（移到组件外部避免重复创建）
const MENU_ITEMS: { id: ViewState; icon: string; label: string; requiresPermission?: (user: User) => boolean }[] = [
  { id: 'landing', icon: 'home', label: 'Aike首页' },
  { id: 'library', icon: 'school', label: '课程' },
  { id: 'dashboard', icon: 'person', label: '仪表盘' },
  { id: 'ide', icon: 'terminal', label: 'IDE' },
  {
    id: 'course_creator',
    icon: 'smart_toy',
    label: 'Aike教研中心',
    requiresPermission: (user) => user.role === UserRole.TEACHER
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

export const Sidebar = React.memo<SidebarProps>(({ currentView, setView, user, onLogout, onCreateProject }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const activeView = currentView === 'published_course' ? 'library' : currentView;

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
      currentView === 'published_course' ||
      currentView === 'system_config',
    [currentView]
  );

  const isCollapsed = shouldAutoCollapse && !isHovered;

  // 使用 useCallback 缓存回调函数
  const openOfficialHome = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.location.assign('/official-site/index.html');
  }, []);

  const handleViewChange = useCallback(
    (view: ViewState) => () => {
      if (view === 'landing') {
        openOfficialHome();
        return;
      }
      setView(view);
    },
    [openOfficialHome, setView]
  );

  const closeAccountMenu = useCallback(() => {
    setIsAccountMenuOpen(false);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    if (!isAccountMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!accountMenuRef.current?.contains(event.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false);
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isAccountMenuOpen]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [currentView]);

  return (
    <>
      <div className="lg:hidden fixed left-3 top-24 z-[140]">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          className="flex size-12 items-center justify-center rounded-2xl border border-white/70 bg-white/95 text-primary shadow-lg shadow-slate-200/70 backdrop-blur"
          aria-label="打开导航菜单"
        >
          <span className="material-symbols-outlined text-[24px]">menu</span>
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMobileMenu}
              className="fixed inset-0 z-[150] bg-slate-950/38 lg:hidden"
              aria-label="关闭导航菜单遮罩"
            />
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ duration: 0.26, ease: 'easeOut' }}
              className="fixed inset-y-0 left-0 z-[160] flex w-[min(84vw,288px)] flex-col justify-between border-r border-slate-100 bg-surface-light px-5 py-5 shadow-2xl lg:hidden"
            >
              <div className="space-y-6 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="size-12 rounded-full border-2 border-white bg-cover bg-center shadow-sm"
                      style={{ backgroundImage: `url(${user.avatar})` }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-primary">{user.name}</div>
                      <div className="text-xs font-medium text-primary/70">{user.role}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeMobileMenu}
                    className="flex size-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    aria-label="关闭导航菜单"
                  >
                    <span className="material-symbols-outlined text-[22px]">close</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-100 overflow-hidden">
                  <div className="flex items-center justify-between bg-slate-50 px-3 py-2 text-xs">
                    <span className="text-slate-500">账号</span>
                    <span className="font-semibold text-slate-800">{user.studentId}</span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 text-xs">
                    <span className="text-slate-500">角色</span>
                    <span className="font-semibold text-slate-800">{user.role}</span>
                  </div>
                </div>

                <nav className="flex flex-col gap-2">
                  {MENU_ITEMS.filter(item => {
                    if (!item.requiresPermission) return true;
                    try {
                      return item.requiresPermission(user);
                    } catch (error) {
                      console.error('权限检查失败:', error);
                      return false;
                    }
                  }).map((item) => {
                    const isActive = activeView === item.id;
                    return (
                      <button
                        key={`mobile-${item.id}`}
                        onClick={() => {
                          if (item.id === 'landing') {
                            openOfficialHome();
                          } else {
                            setView(item.id);
                          }
                          closeMobileMenu();
                        }}
                        className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition-colors ${
                          isActive
                            ? 'bg-primary/10 text-primary font-bold'
                            : 'text-text-sub hover:bg-slate-50 hover:text-primary font-medium'
                        }`}
                      >
                        <span className={`material-symbols-outlined text-[22px] ${isActive ? 'filled-icon' : ''}`}>
                          {item.icon}
                        </span>
                        <span className={`${isActive ? 'text-primary' : 'text-primary/85'} text-sm`}>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-3">
                {user.role === UserRole.STUDENT && (
                  <button
                    onClick={() => {
                      (onCreateProject ?? handleViewChange('ide'))();
                      closeMobileMenu();
                    }}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-bold text-white shadow-lg shadow-primary/30"
                  >
                    <span className="material-symbols-outlined text-[20px]">add_circle</span>
                    <span>新建项目</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setView(user.role === UserRole.ADMIN ? 'system_config' : 'dashboard');
                    closeMobileMenu();
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-primary hover:bg-slate-50 transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {user.role === UserRole.ADMIN ? 'settings' : 'manage_accounts'}
                  </span>
                  <span>{user.role === UserRole.ADMIN ? '设置' : '个人设置'}</span>
                </button>

                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      closeMobileMenu();
                      onLogout();
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">logout</span>
                    <span>退出登录</span>
                  </button>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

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
            ref={accountMenuRef}
            className={`flex items-center rounded-2xl bg-background-light hover:bg-slate-100 transition-colors cursor-pointer group relative
              ${isCollapsed ? 'justify-center p-2 size-12 mx-auto' : 'gap-4 p-3'}
            `}
            onClick={() => setIsAccountMenuOpen((prev) => !prev)}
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

            {!isCollapsed && (
              <span className={`material-symbols-outlined ml-auto text-[20px] text-primary/70 transition-transform ${isAccountMenuOpen ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            )}

            {isAccountMenuOpen && (
              <div
                className={`absolute z-[120] top-[calc(100%+12px)] rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 p-3
                  ${isCollapsed ? 'left-full ml-3 w-64' : 'left-0 right-0'}
                `}
              >
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                  <div
                    className="size-10 rounded-full bg-center bg-cover border-2 border-white shadow-sm"
                    style={{ backgroundImage: `url(${user.avatar})` }}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{user.name}</div>
                    <div className="text-xs text-primary/80 font-medium">{user.role}</div>
                  </div>
                </div>

                <div className="mt-3 rounded-2xl border border-slate-100 overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 text-xs bg-slate-50">
                    <span className="text-slate-500">账号</span>
                    <span className="font-semibold text-slate-800">{user.studentId}</span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 text-xs">
                    <span className="text-slate-500">角色</span>
                    <span className="font-semibold text-slate-800">{user.role}</span>
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setView(user.role === UserRole.ADMIN ? 'system_config' : 'dashboard');
                      closeAccountMenu();
                    }}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-primary hover:bg-slate-50 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {user.role === UserRole.ADMIN ? 'settings' : 'manage_accounts'}
                    </span>
                    <span>{user.role === UserRole.ADMIN ? '设置' : '个人设置'}</span>
                  </button>

                  {onLogout && (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        closeAccountMenu();
                        onLogout();
                      }}
                      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[20px]">logout</span>
                      <span>退出登录</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Nav Links */}
          <nav className="flex flex-col gap-2">
            {MENU_ITEMS.filter(item => {
              if (!item.requiresPermission) return true;
              try {
                return item.requiresPermission(user);
              } catch (error) {
                console.error('权限检查失败:', error);
                return false;
              }
            }).map((item) => {
              const isActive = activeView === item.id;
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
          {user.role === UserRole.STUDENT && (
            <button
              onClick={onCreateProject ?? handleViewChange('ide')}
              className={`flex cursor-pointer items-center rounded-xl bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 group relative
                ${isCollapsed ? 'justify-center size-12 mx-auto' : 'w-full h-12 justify-center gap-2 overflow-hidden'}
              `}
            >
              <span className="material-symbols-outlined text-[20px]">add_circle</span>
              {!isCollapsed && <span className="text-sm font-bold tracking-wide text-white">新建项目</span>}
              {isCollapsed && <CollapsedTooltip text="新建项目" />}
            </button>
          )}

          <button
            type="button"
            className={`group relative flex items-center text-left text-primary/75 hover:text-primary transition-colors
              ${isCollapsed ? 'justify-center p-2 mx-auto' : 'px-1 py-1'}
            `}
          >
            {!isCollapsed && <span className="text-sm font-medium tracking-wide">订阅升级</span>}
            {isCollapsed && (
              <>
                <span className="material-symbols-outlined text-[20px]">workspace_premium</span>
                <CollapsedTooltip text="订阅升级" />
              </>
            )}
          </button>
        </div>
      </motion.aside>
    </>
  );
});

Sidebar.displayName = 'Sidebar';
