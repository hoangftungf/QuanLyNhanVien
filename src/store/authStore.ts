import { create } from 'zustand';
import { User } from '../types';
import {
  signIn as firebaseSignIn,
  signOut as firebaseSignOut,
  getUserData,
  onAuthStateChange,
} from '../services/authService';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,

  login: async (email: string, password: string) => {
    try {
      set({ isLoading: true, error: null });
      const user = await firebaseSignIn(email, password);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error: any) {
      let message = 'Đăng nhập thất bại';
      if (error.code === 'auth/invalid-email') {
        message = 'Email không hợp lệ';
      } else if (error.code === 'auth/user-not-found') {
        message = 'Tài khoản không tồn tại';
      } else if (error.code === 'auth/wrong-password') {
        message = 'Mật khẩu không đúng';
      } else if (error.code === 'auth/invalid-credential') {
        message = 'Thông tin đăng nhập không đúng';
      }
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  logout: async () => {
    try {
      set({ isLoading: true });
      await firebaseSignOut();
      set({ user: null, isAuthenticated: false, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  checkAuth: async () => {
    return new Promise<void>((resolve) => {
      set({ isLoading: true });

      const unsubscribe = onAuthStateChange(async (firebaseUser) => {
        if (firebaseUser) {
          try {
            const user = await getUserData(firebaseUser.uid);
            if (user) {
              set({ user, isAuthenticated: true, isLoading: false });
            } else {
              set({ user: null, isAuthenticated: false, isLoading: false });
            }
          } catch (error) {
            set({ user: null, isAuthenticated: false, isLoading: false });
          }
        } else {
          set({ user: null, isAuthenticated: false, isLoading: false });
        }
        resolve();
      });

      // Return unsubscribe function for cleanup
      return unsubscribe;
    });
  },

  clearError: () => set({ error: null }),

  setLoading: (loading: boolean) => set({ isLoading: loading }),
}));

// Selectors
export const selectUser = (state: AuthState) => state.user;
export const selectIsAdmin = (state: AuthState) => state.user?.role === 'admin';
export const selectIsEmployee = (state: AuthState) => state.user?.role === 'employee';
export const selectIsAuthenticated = (state: AuthState) => state.isAuthenticated;
export const selectIsLoading = (state: AuthState) => state.isLoading;
