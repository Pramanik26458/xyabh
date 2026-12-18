import { create } from 'zustand';
import { contentApi } from '../services/contentApi';

export const useContentStore = create((set, get) => ({
  items: [],
  activities: [],
  meta: { total: 0, page: 1, limit: 20, totalPages: 1 },
  currentEditingItem: null,
  isLoading: false,
  error: null,

  // Set item for editing in Content Studio
  setEditingItem: (item) => {
    set({ currentEditingItem: item });
  },

  clearEditingItem: () => {
    set({ currentEditingItem: null });
  },

  // Fetch content list from real backend with optional filters
  fetchItems: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await contentApi.listContent(params);
      if (response) {
        // Handle both response.data.items or direct array in response.data
        let items = [];
        if (Array.isArray(response.data)) {
          items = response.data;
        } else if (response.data?.items && Array.isArray(response.data.items)) {
          items = response.data.items;
        } else if (Array.isArray(response)) {
          items = response;
        }

        const meta = response.meta || response.data?.meta || { total: items.length, page: 1, limit: 20, totalPages: 1 };
        set({ items, meta, isLoading: false });
        return items;
      }
      set({ items: [], isLoading: false });
      return [];
    } catch (err) {
      const msg = err.userMessage || err.message || 'Failed to load content from server';
      set({ error: msg, isLoading: false });
      return [];
    }
  },

  // Load single content item by ID from real backend
  loadItemById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await contentApi.getContent(id);
      const item = response.data;
      set({ currentEditingItem: item, isLoading: false });
      return item;
    } catch (err) {
      const msg = err.userMessage || err.message || 'Failed to retrieve content item';
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  // Helper to format payload for backend validation
  _formatPayload: (contentData) => {
    const rawPlatforms = Array.isArray(contentData.platforms) ? contentData.platforms : ['linkedin'];
    const platforms = rawPlatforms.map((p) => p.toUpperCase());

    const platformData = {};
    rawPlatforms.forEach((p) => {
      const key = p.toUpperCase();
      const pData = contentData.platformData?.[p] || contentData.platformData?.[key] || {};
      platformData[key] = {
        caption: pData.caption || '',
        description: pData.description || '',
        subject: pData.subject || '',
        hashtags: pData.hashtags || '',
      };
    });

    // Extract media asset IDs
    const mediaAssetIds = (contentData.media || [])
      .map((m) => m.id || m.mediaAssetId)
      .filter((id) => id && !id.startsWith('med-local-'));

    return {
      title: contentData.title?.trim() || 'Untitled Content',
      brief: contentData.brief || '',
      platforms,
      platformData,
      mediaAssetIds,
    };
  },

  // Save content item as draft (creates new if no ID or temporary client ID, updates if existing PostgreSQL UUID)
  saveDraft: async (contentData) => {
    set({ isLoading: true, error: null });
    try {
      const payload = get()._formatPayload(contentData);

      // Check if id is a valid persisted UUID (PostgreSQL standard format)
      const isUUID = contentData.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(contentData.id);

      let savedItem;
      if (isUUID) {
        // Update existing item in backend
        const response = await contentApi.updateDraft(contentData.id, payload);
        savedItem = response.data;
      } else {
        // Create new draft in backend
        const response = await contentApi.createDraft(payload);
        savedItem = response.data;
      }

      // Update state
      const currentItems = get().items;
      const index = currentItems.findIndex((i) => i.id === savedItem.id);
      let updatedItems;
      if (index >= 0) {
        updatedItems = [...currentItems];
        updatedItems[index] = savedItem;
      } else {
        updatedItems = [savedItem, ...currentItems];
      }

      set({
        items: updatedItems,
        currentEditingItem: savedItem,
        isLoading: false,
      });

      return savedItem;
    } catch (err) {
      const msg = err.userMessage || err.message || 'Failed to save draft to database';
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  // Submit draft for admin review (accepts either ID string or full contentData object)
  submitForReview: async (idOrItem) => {
    set({ isLoading: true, error: null });
    try {
      let targetId = typeof idOrItem === 'string' ? idOrItem : idOrItem?.id;

      // If full object is passed and either has no ID or has not been saved yet, save draft first
      if (typeof idOrItem === 'object' && (!targetId || targetId.startsWith('cnt-'))) {
        const saved = await get().saveDraft(idOrItem);
        targetId = saved.id;
      }

      if (!targetId) {
        throw new Error('Content item must be saved before submitting for review.');
      }

      const response = await contentApi.submitForReview(targetId);
      const submittedItem = response.data;

      const currentItems = get().items;
      const updatedItems = currentItems.map((i) => (i.id === targetId ? submittedItem : i));

      set({
        items: updatedItems,
        currentEditingItem: null,
        isLoading: false,
      });

      return submittedItem;
    } catch (err) {
      const msg = err.userMessage || err.message || 'Failed to submit content for review';
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  // Delete content item
  deleteContent: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await contentApi.deleteContent(id);
      const updatedItems = get().items.filter((i) => i.id !== id);
      set({ items: updatedItems, isLoading: false });
      return true;
    } catch (err) {
      const msg = err.userMessage || err.message || 'Failed to delete content item';
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  // Admin: Approve content
  approveContent: async (id, expectedVersion) => {
    set({ isLoading: true, error: null });
    try {
      const response = await contentApi.approveContent(id, expectedVersion);
      const approvedItem = response.data;

      const updatedItems = get().items.map((i) => (i.id === id ? approvedItem : i));
      set({ items: updatedItems, isLoading: false });
      return approvedItem;
    } catch (err) {
      const msg = err.userMessage || err.message || 'Failed to approve content';
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  // Admin: Reject content with mandatory feedback
  rejectContent: async (id, reason, expectedVersion) => {
    set({ isLoading: true, error: null });
    try {
      const response = await contentApi.rejectContent(id, reason, expectedVersion);
      const rejectedItem = response.data;

      const updatedItems = get().items.map((i) => (i.id === id ? rejectedItem : i));
      set({ items: updatedItems, isLoading: false });
      return rejectedItem;
    } catch (err) {
      const msg = err.userMessage || err.message || 'Failed to reject content';
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },
}));
