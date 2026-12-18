# Tavily AI Web Search Integration

The platform integrates **Tavily Search API** to conduct real-time web research, fact-check technical subjects, and attach verified source citations to generated content.

---

## 1. Overview & Architecture

- **API Endpoint**: `https://api.tavily.com/search`
- **Protocol**: REST HTTP via Axios
- **Service Layer**: `backend/src/modules/ai/ai.service.ts`

---

## 2. Environment Configuration

```env
# Required in backend/.env:
TAVILY_API_KEY=your_tavily_api_key_here
```

---

## 3. Research Execution Pipeline

When the creator toggles "Include Research" in the Content Studio:
1. The backend constructs a research query based on the topic.
2. Dispatches a POST request to Tavily:
```typescript
const response = await axios.post('https://api.tavily.com/search', {
  api_key: env.TAVILY_API_KEY,
  query: sanitizedTopic,
  search_depth: 'advanced',
  include_answer: true,
  max_results: 5,
});
```
3. Tavily extracts live web articles, title headers, and verified HTTPS URLs.
4. The backend injects the research findings into the LLM system prompt as verified context.
5. In the final response, the research sources are returned under `data.research.sources` so authors can review the exact citations used.
