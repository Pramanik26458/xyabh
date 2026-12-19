import { create } from 'zustand';
import { authApi } from '../services/authApi';

export const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  // Initialize auth on page refresh
  initializeAuth: async () => {
    set({ isLoading: true, error: null });
    const storedToken = localStorage.getItem('postkaro_access_token');

    try {
      if (storedToken) {
        try {
          const response = await authApi.getCurrentUser();
          const user = response?.data?.user || response?.data;
          if (user?.id) {
            set({
              user,
              isAuthenticated: true,
              isLoading: false,
            });
            return;
          }
        } catch (meErr) {
          // Access token might be expired, proceed to refresh if available
        }
      }

      // If no token or me failed, attempt silent refresh via HTTP-only cookie
      try {
        const refreshRes = await authApi.refreshToken();
        if (refreshRes?.data?.accessToken) {
          const meRes = await authApi.getCurrentUser();
          const user = meRes?.data?.user || meRes?.data;
          if (user?.id) {
            set({
              user,
              isAuthenticated: true,
              isLoading: false,
            });
            return;
          }
        }
      } catch {
        // No active refresh session or invalid cookie
      }
    } catch (err) {
      console.warn('Session restoration failed:', err.message);
    }

    localStorage.removeItem('postkaro_access_token');
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  // Perform login (Step 1: credentials, Step 2: requires OTP)
  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.login(email, password);
      const data = response?.data || response;

      // When OTP is required
      if (data?.requiresOtp) {
        set({ isLoading: false, error: null });
        return {
          requiresOtp: true,
          email: data.email,
          message: response.message || 'Verification code sent to your company email',
        };
      }

      const user = data?.user;
      if (user) {
        set({
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        return user;
      }
      throw new Error('Invalid user payload received from server');
    } catch (err) {
      const errorCode = err.response?.data?.error?.code;
      const message =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Authentication failed. Please check your credentials.';
      set({ error: message, isLoading: false });
      const customErr = new Error(message);
      customErr.code = errorCode;
      throw customErr;
    }
  },

  // Step 2: Verify login OTP
  verifyLoginOtp: async ({ email, otp }) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.verifyLoginOtp({ email, otp });
      const user = response.data?.user || response?.user;
      if (user) {
        set({
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        return user;
      }
      throw new Error('Invalid user payload received from server');
    } catch (err) {
      const message =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'OTP verification failed.';
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  // Resend login OTP
  resendLoginOtp: async ({ email }) => {
    try {
      const res = await authApi.resendLoginOtp({ email });
      return res;
    } catch (err) {
      const message =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Failed to resend verification code.';
      throw new Error(message);
    }
  },

  // Register company employee
  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.register(payload);
      set({ isLoading: false });
      return res;
    } catch (err) {
      const message =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Registration failed.';
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  // Verify company email OTP (alias for verifyLoginOtp)
  verifyEmail: async (payload) => {
    return get().verifyLoginOtp(payload);
  },

  // Resend verification OTP (alias for resendLoginOtp)
  resendVerification: async (payload) => {
    return get().resendLoginOtp(payload);
  },

  // Perform logout
  logout: async () => {
    set({ isLoading: true });
    try {
      await authApi.logout();
    } catch (err) {
      console.warn('Error during logout:', err);
    } finally {
      localStorage.removeItem('postkaro_access_token');
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  clearError: () => set({ error: null }),
}));

// Listen for global session expiration events emitted by apiClient
if (typeof window !== 'undefined') {
  window.addEventListener('postkaro:session_expired', () => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: 'Your session has expired. Please log in again.',
    });
  });
}
