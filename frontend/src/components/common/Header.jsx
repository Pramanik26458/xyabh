import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  Menu,
  Plus,
  Bell,
  Search,
  LogOut,
  Check,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { useAuthStore } from '../../store/authStore';
import { useContentStore } from '../../store/contentStore';
import { useNotificationStore } from '../../store/notificationStore';
import { Button } from '../ui/Button';

const getUserInitials = (name) => {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const Header = ({ onToggleMobileMenu }) => {
  const { theme, toggleTheme } = useThemeStore();
  const { user, logout } = useAuthStore();
  const clearEditingItem = useContentStore((state) => state.clearEditingItem);
  const items = useContentStore((state) => state.items);
  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    isLoading: isNotifLoading,
    isMarkingAll,
    error: notifError,
    successMessage: notifSuccess,
    fetchNotifications,
    markAllAsRead,
    markAsRead,
  } = useNotificationStore();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 45000);
      return () => clearInterval(interval);
    }
  }, [user, fetchNotifications]);

  const handleMarkAllRead = async () => {
    if ((unreadCount === 0 && notifications.length === 0) || isMarkingAll) return;
    try {
      await markAllAsRead();
    } catch (err) {
      console.warn('Failed to mark all as read:', err);
    }
  };

  const handleCreateNew = () => {
    clearEditingItem();
    navigate('/studio');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleGlobalSearchSubmit = (e) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      navigate('/my-content', { state: { initialSearch: globalSearch.trim() } });
    } else {
      navigate('/my-content');
    }
  };

  const pendingCount = items.filter((i) => i.status === 'pending_review').length;
  const isAdmin = user?.role === 'ADMIN';

  return (
    <header className="sticky top-0 z-20 h-14 bg-white/90 dark:bg-[#1E2430]/95 backdrop-blur-md border-b border-[#E5E8DE] dark:border-[#303A49] px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu & Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          onClick={onToggleMobileMenu}
          aria-label="Open navigation"
          className="p-1.5 -ml-1.5 rounded-md text-[#65736D] hover:bg-[#EFEDE4] dark:text-[#A6B0BE] dark:hover:bg-[#242B38] lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleGlobalSearchSubmit} className="relative hidden md:block w-full max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#65736D] dark:text-[#7D8999]" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search campaigns or content..."
            className="w-full h-8 pl-8 pr-3 text-xs bg-[#F6F5EF] dark:bg-[#202633] border border-[#E5E8DE] dark:border-[#303A49] rounded-lg text-[#202725] dark:text-[#F4F6F8] placeholder-[#65736D] dark:placeholder-[#7D8999] focus:outline-none focus:ring-2 focus:ring-[#397A67]/25 dark:focus:ring-[#D5F36A]/25 focus:border-[#397A67] dark:focus:border-[#D5F36A] transition-colors"
          />
        </form>
      </div>

      {/* Right: Actions, Notifications, Theme, User */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {isAdmin && pendingCount > 0 && (
          <button
            onClick={() => navigate('/admin-review')}
            className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium rounded-md bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/70 hover:bg-amber-100/80 dark:hover:bg-amber-950/60 transition-colors tabular-nums"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>{pendingCount} Pending</span>
          </button>
        )}

        <Button variant="primary" size="sm" onClick={handleCreateNew}>
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Content</span>
        </Button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setIsNotifOpen(!isNotifOpen);
              if (!isNotifOpen) fetchNotifications();
            }}
            title="Notifications"
            aria-label="Notifications"
            className="relative h-8 w-8 flex items-center justify-center rounded-lg text-[#65736D] hover:bg-[#EFEDE4] dark:text-[#A6B0BE] dark:hover:bg-[#242B38] transition-colors border border-[#E5E8DE] dark:border-[#303A49]"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-rose-600 text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#242B38] border border-[#E5E8DE] dark:border-[#303A49] rounded-xl shadow-modal z-50 overflow-hidden animate-surface-in">
              <div className="px-4 py-2.5 border-b border-[#E5E8DE] dark:border-[#303A49] flex items-center justify-between bg-[#F6F5EF]/60 dark:bg-[#202633]">
                <span className="text-xs font-semibold text-[#202725] dark:text-[#F4F6F8]">
                  Notifications {unreadCount > 0 && `(${unreadCount})`}
                </span>
                <button
                  onClick={handleMarkAllRead}
                  disabled={(unreadCount === 0 && notifications.length === 0) || isMarkingAll}
                  className={`text-[11px] font-medium flex items-center gap-1 transition-colors ${
                    unreadCount === 0 && notifications.length === 0
                      ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                      : 'text-brand-600 dark:text-brand-400 hover:underline cursor-pointer'
                  }`}
                >
                  {isMarkingAll ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Clearing...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Mark all read</span>
                    </>
                  )}
                </button>
              </div>

              {notifSuccess && (
                <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/50 border-b border-emerald-100 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-[11px] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="truncate">{notifSuccess}</span>
                </div>
              )}

              {notifError && (
                <div className="px-4 py-2 bg-rose-50 dark:bg-rose-950/50 border-b border-rose-100 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-[11px] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span className="truncate">{notifError}</span>
                </div>
              )}

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400 space-y-1.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" />
                    <p className="font-medium text-slate-700 dark:text-slate-300">
                      All caught up
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {isNotifLoading ? 'Checking notifications...' : 'No unread notifications.'}
                    </p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={async () => {
                        if (!n.isRead) {
                          await markAsRead(n.id);
                        }
                        if (n.linkUrl) {
                          setIsNotifOpen(false);
                          navigate(n.linkUrl);
                        }
                      }}
                      className={`p-3.5 text-left text-xs hover:bg-slate-50 dark:hover:bg-navy-850 cursor-pointer transition-colors ${
                        !n.isRead ? 'bg-brand-50/40 dark:bg-brand-900/15' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={
                            !n.isRead
                              ? 'font-semibold text-slate-900 dark:text-white'
                              : 'font-medium text-slate-700 dark:text-slate-300'
                          }
                        >
                          {n.title}
                        </span>
                        {!n.isRead && (
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />
                        )}
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {n.message}
                      </p>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 block tabular-nums">
                        {new Date(n.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
          className="h-8 w-8 flex items-center justify-center rounded-lg text-[#65736D] hover:bg-[#EFEDE4] dark:text-[#A6B0BE] dark:hover:bg-[#242B38] transition-colors border border-[#E5E8DE] dark:border-[#303A49]"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-[#D5F36A]" />
          ) : (
            <Moon className="w-4 h-4 text-[#102C2A]" />
          )}
        </button>

        {/* User Profile & Logout */}
        <div className="flex items-center gap-2 pl-2.5 ml-0.5 border-l border-[#E5E8DE] dark:border-[#303A49]">
          <div
            aria-label={user?.name || 'User Profile'}
            title={user?.name || 'User Profile'}
            className="w-7 h-7 rounded-full bg-postkaro-gradient text-[#F4F6F8] text-[11px] font-bold tracking-tight flex items-center justify-center shrink-0 select-none border border-white/20 dark:border-[#303A49]"
          >
            {getUserInitials(user?.name)}
          </div>
          <div className="hidden xl:flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
              {user?.name || 'Authorized User'}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                {user?.jobTitle || (isAdmin ? 'Platform Director' : 'Content Creator')}
              </span>
              <span
                className={`text-[9px] font-semibold px-1 py-0.2 rounded leading-tight ${
                  isAdmin
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                    : 'bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300'
                }`}
              >
                {user?.role || 'EMPLOYEE'}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="h-8 w-8 flex items-center justify-center rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
