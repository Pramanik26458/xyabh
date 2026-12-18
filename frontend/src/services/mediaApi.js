import { apiClient } from './apiClient';

export const mediaApi = {
  /**
   * Upload an image or video file to Cloudinary CDN via backend
   * @param {File} file - Browser File object
   * @param {Function} onUploadProgress - Axios progress callback
   */
  uploadMedia: async (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 180000, // 3 minutes for large image/video uploads to Cloudinary
      onUploadProgress,
    });
    return response.data;
  },

  /**
   * List uploaded media assets
   * @param {Object} params - { mediaType, search, page, limit }
   */
  listMedia: async (params = {}) => {
    const response = await apiClient.get('/media', { params });
    return response.data;
  },

  /**
   * Delete media asset
   * @param {string} id - Media asset UUID
   */
  deleteMedia: async (id) => {
    const response = await apiClient.delete(`/media/${id}`);
    return response.data;
  },
};
