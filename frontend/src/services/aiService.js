import { aiApi } from './aiApi';

export const aiService = {
  /**
   * Generate caption based on topic, keywords, tone, and platform via real Groq AI backend
   */
  async generateCaption({ title, tone = 'professional', platform = 'linkedin', keywords = '' }) {
    const platKey = platform.toUpperCase();
    const res = await aiApi.generateContent({
      topic: title,
      tone,
      platforms: [platKey],
      additionalInstructions: keywords,
      useResearch: false,
    });

    const platformKey = platform.toLowerCase();
    const caption =
      res.data?.platformData?.[platformKey]?.caption ||
      res.data?.platformData?.[platKey]?.caption ||
      res.data?.content;

    if (!caption) {
      throw new Error(`AI generated response did not include a valid caption for ${platform}.`);
    }

    return caption;
  },

  /**
   * Multi-platform content generation with optional Tavily research
   */
  async generateMultiPlatform({
    topic,
    campaignObjective,
    targetAudience,
    tone = 'professional',
    platforms = ['LINKEDIN', 'INSTAGRAM'],
    useResearch = false,
    additionalInstructions = '',
  }) {
    const uppercasePlatforms = platforms.map((p) => p.toUpperCase());

    const instructions = [
      campaignObjective ? `Campaign Objective: ${campaignObjective}` : '',
      targetAudience ? `Target Audience: ${targetAudience}` : '',
      additionalInstructions ? `Notes: ${additionalInstructions}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const res = await aiApi.generateContent({
      topic,
      tone,
      platforms: uppercasePlatforms,
      additionalInstructions: instructions,
      useResearch,
    });

    return res.data;
  },

  /**
   * Rewrite existing caption with specific instruction via real backend
   */
  async rewriteCaption({ caption, instruction = 'make it more engaging' }) {
    const res = await aiApi.rewriteContent({
      content: caption,
      instruction: 'custom',
      customInstruction: instruction,
    });

    if (!res.data?.rewrittenContent) {
      throw new Error('AI rewrite returned empty content.');
    }

    return res.data.rewrittenContent;
  },

  /**
   * Improve caption with hook, formatting and CTA via real backend
   */
  async improveCaption({ caption }) {
    const res = await aiApi.improveContent({
      content: caption,
      instruction: 'more_professional',
    });

    if (!res.data?.rewrittenContent) {
      throw new Error('AI improvement returned empty content.');
    }

    return res.data.rewrittenContent;
  },

  /**
   * Generate relevant hashtags via real backend
   */
  async generateHashtags({ topic, platform = 'linkedin' }) {
    const res = await aiApi.generateHashtags({
      topic,
      platform: platform.toUpperCase(),
      count: 6,
    });

    if (Array.isArray(res.data?.hashtags)) {
      return res.data.hashtags.join(' ');
    }
    return res.data?.hashtags || '';
  },

  /**
   * Conduct real-time research and trend analysis via Tavily through backend
   */
  async conductResearch({ topic }) {
    const res = await aiApi.conductResearch({
      topic,
      searchDepth: 'advanced',
    });

    return res.data;
  },

  /**
   * Conversational AI Assistant
   */
  async getChatResponse({ message, history = [] }) {
    // Format history for backend schema: array of { sender: 'user' | 'ai', text: string }
    const formattedHistory = history
      .filter((h) => h.sender === 'user' || h.sender === 'ai')
      .map((h) => ({
        sender: h.sender,
        text: h.text || '',
      }));

    const res = await aiApi.chatAssistant({
      message,
      history: formattedHistory,
    });

    return res.data || res;
  },
};
