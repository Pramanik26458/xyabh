import { apiClient } from './apiClient';

export const aiApi = {
  /**
   * Generate multi-platform content from topic with optional Tavily research
   */
  generateContent: async (data) => {
    const response = await apiClient.post('/ai/generate', data);
    return response.data;
  },

  /**
   * Conduct real-time research via Tavily
   */
  conductResearch: async (data) => {
    const response = await apiClient.post('/ai/research', data);
    return response.data;
  },

  /**
   * Rewrite or polish existing content
   */
  rewriteContent: async (data) => {
    const response = await apiClient.post('/ai/rewrite', data);
    return response.data;
  },

  /**
   * Improve content hook, formatting, and call-to-action
   */
  improveContent: async (data) => {
    const response = await apiClient.post('/ai/improve', data);
    return response.data;
  },

  /**
   * Repurpose content from one platform to another
   */
  repurposeContent: async (data) => {
    const response = await apiClient.post('/ai/repurpose', data);
    return response.data;
  },

  /**
   * Generate platform-specific hashtags
   */
  generateHashtags: async (data) => {
    const response = await apiClient.post('/ai/hashtags', data);
    return response.data;
  },

  /**
   * Generate content and campaign ideas
   */
  generateIdeas: async (data) => {
    const response = await apiClient.post('/ai/ideas', data);
    return response.data;
  },

  /**
   * Conversational AI Assistant
   */
  chatAssistant: async (data) => {
    const response = await apiClient.post('/ai/chat', data);
    return response.data;
  },
};
