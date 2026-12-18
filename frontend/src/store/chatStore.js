import { create } from 'zustand';
import { aiService } from '../services/aiService';

const INITIAL_MESSAGES = [
  {
    id: 'msg-1',
    sender: 'ai',
    text: `Hello! I am your **PostKaro AI Assistant**. I can draft high-impact social posts, generate SEO-ready hashtags, improve your tone, or structure technical newsletter articles.\n\nWhat would you like to create today?`,
    timestamp: '10:00 AM',
    suggestedAction: null,
  },
];

const SUGGESTED_PROMPTS = [
  "Write an engaging LinkedIn post about our new Autonomous AI Agents service",
  "Generate a technical newsletter summary on Kubernetes cost optimization",
  "Suggest 5 viral tech hashtags for cloud architecture & DevOps",
  "Create an Instagram caption highlighting PostKaro's creator workflow",
  "Draft a YouTube video description for an enterprise API security tutorial",
];

export const useChatStore = create((set, get) => ({
  messages: INITIAL_MESSAGES,
  suggestedPrompts: SUGGESTED_PROMPTS,
  isLoading: false,

  sendMessage: async (text) => {
    if (!text || !text.trim()) return;

    const priorHistory = get().messages;
    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    set((state) => ({
      messages: [...state.messages, userMsg],
      isLoading: true,
    }));

    try {
      const response = await aiService.getChatResponse({
        message: text,
        history: priorHistory,
      });

      const aiMsg = {
        id: `msg-${Date.now() + 1}`,
        sender: 'ai',
        text: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedAction: response.suggestedAction,
        generatedContent: response.suggestedAction ? {
          title: response.title,
          platforms: response.platforms,
          content: response.reply,
        } : null,
      };

      set((state) => ({
        messages: [...state.messages, aiMsg],
        isLoading: false,
      }));
    } catch (err) {
      console.error('Chat Assistant Error:', err);
      const isAuthError = err.response?.status === 401;
      const errorMsg = {
        id: `msg-${Date.now() + 1}`,
        sender: 'ai',
        text: isAuthError
          ? 'Your session has expired or you are not signed in. Please sign in to chat with the AI Content Assistant.'
          : 'Sorry, I encountered an issue generating that response. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      set((state) => ({
        messages: [...state.messages, errorMsg],
        isLoading: false,
      }));
    }
  },

  clearChat: () => {
    set({ messages: INITIAL_MESSAGES });
  },
}));
