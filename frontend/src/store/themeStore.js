import { create } from 'zustand';

// Theme store supporting light / dark mode with localStorage persistence
// and respecting system preference when no explicit choice has been saved.

const THEME_STORAGE_KEY = 'postkaro-theme';
const LEGACY_THEME_STORAGE_KEY = 'postkaro-theme';
const SIDEBAR_STORAGE_KEY = 'postkaro-sidebar-collapsed';
const LEGACY_SIDEBAR_STORAGE_KEY = 'postkaro-sidebar-collapsed';

const applyThemeClass = (theme) => {
  if (typeof document === 'undefined') return;
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

const getSavedTheme = () => {
  if (typeof window === 'undefined') return null;
  const saved =
    localStorage.getItem(THEME_STORAGE_KEY) ||
    localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
  return saved === 'dark' || saved === 'light' ? saved : null;
};

const getSystemTheme = () => {
  if (typeof window === 'undefined') return 'light';
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
};

const getInitialTheme = () => getSavedTheme() || getSystemTheme();

const getInitialSidebarCollapsed = () => {
  if (typeof window === 'undefined') return false;
  const val =
    localStorage.getItem(SIDEBAR_STORAGE_KEY) ??
    localStorage.getItem(LEGACY_SIDEBAR_STORAGE_KEY);
  return val === 'true';
};

let mediaListenerBound = false;

export const useThemeStore = create((set) => ({
  theme: getInitialTheme(),
  isSidebarCollapsed: getInitialSidebarCollapsed(),
  toggleSidebar: () => {
    set((state) => {
      const next = !state.isSidebarCollapsed;
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      return { isSidebarCollapsed: next };
    });
  },
  setSidebarCollapsed: (collapsed) => {
    const next = Boolean(collapsed);
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    set({ isSidebarCollapsed: next });
  },
  toggleTheme: () => {
    set((state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
      applyThemeClass(newTheme);
      return { theme: newTheme };
    });
  },
  setTheme: (theme) => {
    const next = theme === 'dark' ? 'dark' : 'light';
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applyThemeClass(next);
    set({ theme: next });
  },
  initTheme: () => {
    const initial = getInitialTheme();
    applyThemeClass(initial);
    set({ theme: initial });

    if (!mediaListenerBound && typeof window !== 'undefined' && window.matchMedia) {
      mediaListenerBound = true;
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e) => {
        // Only follow system changes if user has not explicitly selected a theme
        if (!getSavedTheme()) {
          const next = e.matches ? 'dark' : 'light';
          applyThemeClass(next);
          set({ theme: next });
        }
      };
      if (mq.addEventListener) {
        mq.addEventListener('change', handleChange);
      } else if (mq.addListener) {
        mq.addListener(handleChange);
      }
    }
  },
}));
