import { apiClient } from './apiClient';

export const contentApi = {
  /**
   * Create a new draft with platform-specific content
   */
  createDraft: async (contentData) => {
    const response = await apiClient.post('/content', contentData);
    return response.data;
  },

  /**
   * List content items with optional filtering and pagination
   * @param {Object} params - { status, platform, search, page, limit }
   */
  listContent: async (params = {}) => {
    const response = await apiClient.get('/content', { params });
    return response.data;
  },

  /**
   * Get single content item by ID with platform contents and media assets
   */
  getContent: async (id) => {
    const response = await apiClient.get(`/content/${id}`);
    return response.data;
  },

  /**
   * Update an existing draft
   */
  updateDraft: async (id, updateData) => {
    const response = await apiClient.patch(`/content/${id}`, updateData);
    return response.data;
  },

  /**
   * Delete content item
   */
  deleteContent: async (id) => {
    const response = await apiClient.delete(`/content/${id}`);
    return response.data;
  },

  /**
   * Submit content item for admin review
   */
  submitForReview: async (id) => {
    const response = await apiClient.post(`/content/${id}/submit`);
    return response.data;
  },

  /**
   * Admin approves content item
   */
  approveContent: async (id, expectedVersion) => {
    const payload = expectedVersion !== undefined ? { expectedVersion } : {};
    const response = await apiClient.post(`/content/${id}/approve`, payload);
    return response.data;
  },

  /**
   * Admin rejects content item with mandatory reason
   */
  rejectContent: async (id, reason, expectedVersion) => {
    const payload = { reason };
    if (expectedVersion !== undefined) {
      payload.expectedVersion = expectedVersion;
    }
    const response = await apiClient.post(`/content/${id}/reject`, payload);
    return response.data;
  },

  /**
   * Retrieve immutable review history for a content item
   */
  getReviews: async (id) => {
    const response = await apiClient.get(`/content/${id}/reviews`);
    return response.data;
  },

  /**
   * Admin retrieves pending review queue
   */
  getPendingQueue: async (params = {}) => {
    const response = await apiClient.get('/content/pending', { params });
    return response.data;
  },

  /**
   * Buffer Publishing Integration (ADMIN only)
   */
  getBufferVerification: async () => {
    const response = await apiClient.get('/publishing/buffer/verify');
    return response.data;
  },

  getBufferChannels: async () => {
    const response = await apiClient.get('/publishing/buffer/channels');
    return response.data;
  },

  publishViaBuffer: async ({ contentItemId, mode = 'shareNow', scheduledFor, selectedPlatforms }) => {
    const response = await apiClient.post('/publishing/buffer/publish', {
      contentItemId,
      mode,
      scheduledFor,
      selectedPlatforms,
    });
    return response.data;
  },
};
