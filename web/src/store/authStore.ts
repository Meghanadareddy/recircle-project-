import { create } from 'zustand';
import type { User } from '../types';
import { setAuthTokens, clearAuthTokens, getAccessToken } from '../services/apiClient';
import { userApi, authApi } from '../api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  updateUser: (user: User) => void;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: !!getAccessToken(),
  isLoading: true,

  setAuth: (user, accessToken, refreshToken) => {
    setAuthTokens(accessToken, refreshToken);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  updateUser: (user) => {
    set({ user });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore API logout errors during local cleanup
    } finally {
      clearAuthTokens();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  fetchMe: async () => {
    const token = getAccessToken();
    if (!token) {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return;
    }

    try {
      set({ isLoading: true });
      const res = await userApi.getMe();
      if (res.success && res.data) {
        set({ user: res.data, isAuthenticated: true, isLoading: false });
      } else {
        clearAuthTokens();
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    } catch {
      clearAuthTokens();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
