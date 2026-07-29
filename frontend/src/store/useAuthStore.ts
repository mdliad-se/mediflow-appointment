/**
 * Auth Zustand Store managing user session & tokens.
 */
import { create } from 'zustand';
import { apiFetch } from '../services/api.js';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'hospital_admin' | 'staff';
  tenantId: string | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('mediflow_token'),
  isAuthenticated: false,
  isLoading: true,

  login: async (email, password) => {
    const res = await apiFetch<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (res.success && res.data) {
      localStorage.setItem('mediflow_token', res.data.token);
      set({
        token: res.data.token,
        user: res.data.user,
        isAuthenticated: true,
        isLoading: false,
      });
      return true;
    }
    return false;
  },

  logout: () => {
    localStorage.removeItem('mediflow_token');
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
  },

  restoreSession: async () => {
    const token = localStorage.getItem('mediflow_token');
    if (!token) {
      set({ isLoading: false, isAuthenticated: false });
      return;
    }

    const res = await apiFetch<User>('/api/auth/me');
    if (res.success && res.data) {
      set({ user: res.data, isAuthenticated: true, isLoading: false });
    } else {
      localStorage.removeItem('mediflow_token');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
