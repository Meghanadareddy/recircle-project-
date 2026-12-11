import { create } from 'zustand';

interface NavigationState {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  searchQuery: string;
  toggleCollapse: () => void;
  setCollapsed: (collapsed: boolean) => void;
  toggleMobile: () => void;
  setMobileOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
}

const LOCAL_STORAGE_KEY = 'recircle_sidebar_collapsed';

const getInitialCollapsed = (): boolean => {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    return saved !== null ? JSON.parse(saved) : false;
  } catch {
    return false;
  }
};

export const useNavigationStore = create<NavigationState>((set) => ({
  isCollapsed: getInitialCollapsed(),
  isMobileOpen: false,
  searchQuery: '',

  toggleCollapse: () =>
    set((state) => {
      const next = !state.isCollapsed;
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore localStorage errors
      }
      return { isCollapsed: next };
    }),

  setCollapsed: (collapsed: boolean) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(collapsed));
    } catch {
      // Ignore
    }
    set({ isCollapsed: collapsed });
  },

  toggleMobile: () => set((state) => ({ isMobileOpen: !state.isMobileOpen })),
  setMobileOpen: (open: boolean) => set({ isMobileOpen: open }),
  setSearchQuery: (query: string) => set({ searchQuery: query }),
}));
