import { create } from 'zustand';
import { CONFIG } from '../config';

type Theme = 'emerald' | 'dark';

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const getInitialTheme = (): Theme => {
  const saved = localStorage.getItem(CONFIG.THEME_KEY) as Theme;
  if (saved && (saved === 'emerald' || saved === 'dark')) {
    return saved;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'emerald';
};

const applyThemeToDocument = (theme: Theme) => {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

// Immediately apply theme on initial module load
const initialTheme = getInitialTheme();
applyThemeToDocument(initialTheme);

export const useThemeStore = create<ThemeState>((set) => ({
  theme: initialTheme,

  toggleTheme: () => {
    set((state) => {
      const nextTheme = state.theme === 'emerald' ? 'dark' : 'emerald';
      localStorage.setItem(CONFIG.THEME_KEY, nextTheme);
      applyThemeToDocument(nextTheme);
      return { theme: nextTheme };
    });
  },

  setTheme: (theme) => {
    localStorage.setItem(CONFIG.THEME_KEY, theme);
    applyThemeToDocument(theme);
    set({ theme });
  },
}));
