import { apiClient } from './apiClient';

export const authApi = {
  login: async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    if (response.data?.data?.accessToken) {
      localStorage.setItem('mhtechin_access_token', response.data.data.accessToken);
    }
    return response.data;
  },

  verifyLoginOtp: async ({ email, otp }) => {
    const response = await apiClient.post('/auth/verify-otp', { email, otp });
    if (response.data?.data?.accessToken) {
      localStorage.setItem('mhtechin_access_token', response.data.data.accessToken);
    }
    return response.data;
  },

  resendLoginOtp: async ({ email }) => {
    const response = await apiClient.post('/auth/resend-otp', { email });
    return response.data;
  },

  register: async ({ name, email, password, confirmPassword }) => {
    const response = await apiClient.post('/auth/register', {
      name,
      email,
      password,
      confirmPassword,
    });
    return response.data;
  },

  verifyEmail: async ({ email, otp }) => {
    const response = await apiClient.post('/auth/verify-otp', { email, otp });
    if (response.data?.data?.accessToken) {
      localStorage.setItem('mhtechin_access_token', response.data.data.accessToken);
    }
    return response.data;
  },

  resendVerification: async ({ email }) => {
    const response = await apiClient.post('/auth/resend-otp', { email });
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  refreshToken: async () => {
    const response = await apiClient.post('/auth/refresh');
    if (response.data?.data?.accessToken) {
      localStorage.setItem('mhtechin_access_token', response.data.data.accessToken);
    }
    return response.data;
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      localStorage.removeItem('mhtechin_access_token');
    }
  },

  changePassword: async (currentPassword, newPassword) => {
    const response = await apiClient.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};
