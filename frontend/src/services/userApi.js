import { apiClient } from './apiClient';

export const userApi = {
  /**
   * List all employees/users with pagination, search, and filtering
   */
  listUsers: async (params = {}) => {
    const response = await apiClient.get('/users', { params });
    return response.data;
  },

  /**
   * Fetch single user by ID
   */
  getUserById: async (id) => {
    const response = await apiClient.get(`/users/${id}`);
    return response.data;
  },

  /**
   * Update user role (e.g., promote to ADMIN or demote to EMPLOYEE)
   */
  updateUserRole: async (id, role) => {
    const response = await apiClient.patch(`/users/${id}/role`, { role });
    return response.data;
  },

  /**
   * Activate or deactivate a user account
   */
  updateUserStatus: async (id, isActive) => {
    const response = await apiClient.patch(`/users/${id}/status`, { isActive });
    return response.data;
  },

  /**
   * Permanently remove an employee who has left the organization
   */
  deleteUser: async (id) => {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
  },
};
