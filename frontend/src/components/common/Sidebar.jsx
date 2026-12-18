import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PenTool,
  Bot,
  TrendingUp,
  FolderKanban,
  ShieldCheck,
  Info,
  Users,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useContentStore } from '../../store/contentStore';
import { useThemeStore } from '../../store/themeStore';
import { cn } from '../../utils/cn';
import { PostKaroLogo, PostKaroMark } from './PostKaroLogo';

export const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const { user } = useAuthStore();
  const items = useContentStore((state) => state.items);
  const isCollapsed = useThemeStore((state) => state.isSidebarCollapsed);
  const toggleSidebar = useThemeStore((state) => state.toggleSidebar);
  const pendingCount = items.filter((i) => i.status === 'pending_review').length;
  const isAdmin = user?.role === 'ADMIN';

  const workspaceNavItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/studio', label: 'Content Studio', icon: PenTool },
    { path: '/ai-assistant', label: 'AI Assistant', icon: Bot },
    { path: '/trends', label: 'Trend Discovery', icon: TrendingUp },
    { path: '/my-content', label: 'Content Calendar', icon: FolderKanban },
  ];

  const adminNavItems = [
    { path: '/admin-review', label: 'Approval Queue', icon: ShieldCheck, hasBadge: true },
    { path: '/admin/employees', label: 'Team & Roles', icon: Users },
  ];

  const renderNavLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={onCloseMobile}
        title={isCollapsed ? item.label : undefined}
        aria-label={item.label}
        className={({ isActive }) =>
          cn(
            'relative flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 group',
            isCollapsed && 'lg:justify-center lg:px-0 lg:h-9',
            isActive
              ? 'bg-[#F2F7F4] text-[#102C2A] dark:bg-[#242B38] dark:text-[#D5F36A] font-semibold'
              : 'text-[#65736D] dark:text-[#A6B0BE] hover:bg-[#F6F5EF] dark:hover:bg-[#202633] hover:text-[#202725] dark:hover:text-[#F4F6F8]'
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-postkaro-gradient dark:bg-none dark:bg-[#D5F36A]" />
            )}
            <div className={cn('flex items-center gap-2.5 min-w-0', isCollapsed && 'lg:justify-center')}>
              <Icon
                className={cn(
                  'w-4 h-4 shrink-0 transition-colors',
                  isActive
                    ? 'text-[#397A67] dark:text-[#D5F36A]'
                    : 'text-[#65736D] dark:text-[#7D8999] group-hover:text-[#202725] dark:group-hover:text-[#F4F6F8]'
                )}
              />
              <span className={cn('truncate', isCollapsed && 'lg:hidden')}>
                {item.label}
              </span>
            </div>

            {item.hasBadge && pendingCount > 0 && (
              <>
                <span
                  className={cn(
                    'px-1.5 py-0.5 text-[11px] font-semibold tabular-nums rounded bg-[#E9A66B]/20 text-[#8A4E1B] dark:bg-[#E9A66B]/20 dark:text-[#E9A66B] border border-[#E9A66B]/40',
                    isCollapsed && 'lg:hidden'
                  )}
                >
                  {pendingCount}
                </span>
                {isCollapsed && (
                  <span className="hidden lg:block absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-[#E9A66B] ring-2 ring-white dark:ring-[#1E2430]" />
                )}
              </>
            )}

            {/* Desktop collapsed hover tooltip */}
            {isCollapsed && (
              <span
                role="tooltip"
                className="hidden lg:group-hover:flex items-center gap-1.5 pointer-events-none absolute left-full ml-2.5 px-2.5 py-1 rounded-md bg-[#102C2A] dark:bg-[#242B38] text-[#F4F6F8] text-xs font-medium whitespace-nowrap shadow-surface-md border border-[#303A49] z-50"
              >
                <span>{item.label}</span>
                {item.hasBadge && pendingCount > 0 && (
                  <span className="px-1 py-0.2 text-[10px] font-semibold tabular-nums rounded bg-[#E9A66B]/20 text-[#E9A66B]">
                    {pendingCount}
                  </span>
                )}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-[#102C2A]/50 backdrop-blur-[1px] z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-40 w-64 bg-white dark:bg-[#1E2430] border-r border-[#E5E8DE] dark:border-[#303A49] flex flex-col transition-[width,transform] duration-200 ease-out lg:translate-x-0',
          isCollapsed ? 'lg:w-[72px]' : 'lg:w-64',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            'h-14 flex items-center justify-between px-4 border-b border-[#E5E8DE] dark:border-[#303A49] shrink-0',
            isCollapsed && 'lg:justify-center lg:px-0'
          )}
        >
          {isCollapsed ? (
            <div className="hidden lg:flex items-center justify-center">
              <PostKaroMark className="w-8 h-8" />
            </div>
          ) : null}
          <div className={cn('min-w-0', isCollapsed && 'lg:hidden')}>
            <PostKaroLogo showTagline size="md" />
          </div>

          {!isCollapsed && (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden lg:flex items-center justify-center w-7 h-7 rounded-md text-[#65736D] hover:text-[#202725] dark:text-[#A6B0BE] dark:hover:text-[#F4F6F8] hover:bg-[#F6F5EF] dark:hover:bg-[#242B38] transition-colors shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="p-1 rounded-md text-[#65736D] hover:text-[#202725] dark:text-[#A6B0BE] dark:hover:text-[#F4F6F8] lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Desktop Expand Toggle Strip (when collapsed) */}
        {isCollapsed && (
          <div className="hidden lg:flex items-center justify-center py-2 border-b border-[#E5E8DE] dark:border-[#303A49] shrink-0">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex items-center justify-center w-9 h-8 rounded-md text-[#65736D] hover:text-[#202725] dark:text-[#A6B0BE] dark:hover:text-[#F4F6F8] hover:bg-[#F6F5EF] dark:hover:bg-[#242B38] transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <nav
          className={cn(
            'flex-1 px-3 py-4 space-y-6',
            isCollapsed ? 'overflow-y-auto lg:overflow-visible lg:px-2.5' : 'overflow-y-auto'
          )}
        >
          <div>
            <div
              className={cn(
                'px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[#65736D] dark:text-[#7D8999]',
                isCollapsed && 'lg:hidden'
              )}
            >
              Workspace
            </div>
            <div className="space-y-0.5">
              {workspaceNavItems.map(renderNavLink)}
            </div>
          </div>

          {isAdmin && (
            <div className="pt-4 border-t border-[#E5E8DE] dark:border-[#303A49]">
              <div
                className={cn(
                  'px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[#65736D] dark:text-[#7D8999]',
                  isCollapsed && 'lg:hidden'
                )}
              >
                Governance &amp; Team
              </div>
              <div className="space-y-0.5">
                {adminNavItems.map(renderNavLink)}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#E5E8DE] dark:border-[#303A49]">
            <div
              className={cn(
                'px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[#65736D] dark:text-[#7D8999]',
                isCollapsed && 'lg:hidden'
              )}
            >
              Platform
            </div>
            <div className="space-y-0.5">
              {renderNavLink({ path: '/about', label: 'About PostKaro', icon: Info })}
            </div>
          </div>
        </nav>

        {/* System Footer */}
        <div
          className={cn(
            'p-3.5 border-t border-[#E5E8DE] dark:border-[#303A49] space-y-2.5 bg-[#F6F5EF]/70 dark:bg-[#171A22]/50',
            isCollapsed && 'lg:p-2.5 lg:flex lg:flex-col lg:items-center lg:space-y-2'
          )}
        >
          <div
            title={isCollapsed ? 'Platform Status: Operational' : undefined}
            className={cn(
              'px-2.5 py-2 rounded-lg bg-white dark:bg-[#242B38] border border-[#E5E8DE] dark:border-[#303A49] text-xs',
              isCollapsed && 'lg:w-9 lg:h-9 lg:p-0 lg:flex lg:items-center lg:justify-center'
            )}
          >
            <div className={cn('flex items-center justify-between', isCollapsed && 'lg:justify-center')}>
              <span className={cn('font-medium text-[11px] text-[#202725] dark:text-[#F4F6F8]', isCollapsed && 'lg:hidden')}>
                Platform Status
              </span>
              <span className="flex items-center gap-1.5 text-[#397A67] dark:text-[#75C69A] font-medium text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#397A67] dark:bg-[#75C69A]" />
                <span className={cn(isCollapsed && 'lg:hidden')}>Operational</span>
              </span>
            </div>
            <p className={cn('text-[10px] text-[#65736D] dark:text-[#7D8999] mt-1', isCollapsed && 'lg:hidden')}>
              Publishing &amp; AI Services Active
            </p>
          </div>

          <div className={cn('px-1 text-[10px] text-[#65736D] dark:text-[#7D8999] flex items-center justify-between', isCollapsed && 'lg:hidden')}>
            <span className="font-medium">Created by Basak Pramanik</span>
          </div>
        </div>
      </aside>
    </>
  );
};
