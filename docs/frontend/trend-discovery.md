# Trend Discovery & Market Research

The Trend Discovery module (`frontend/src/pages/TrendDiscoveryPage.jsx`) provides content creators with real-time industry insights, search trend analysis, and automated topic ideation powered by Tavily Search and Groq AI.

---

## 1. Overview & Capabilities

Modern social media marketing requires data-driven, topical content. The Trend Discovery page allows team members to:
1. **Explore Curated Industry Trends**: Filter curated high-priority industry topics across Artificial Intelligence, Cybersecurity, Cloud Infrastructure, Software Engineering, and Data Analytics.
2. **Execute Live Tavily Web Research**: Query real-time search engines for breaking tech news, developer discussions, and algorithmic updates.
3. **Generate Actionable Post Ideas**: Invoke LLMs to synthesize search findings into concrete social media post angles.
4. **Seamless Studio Transition**: Convert any discovered trend or generated angle into a Content Studio post draft with a single click.

---

## 2. Component Implementation & Source

- **File Path**: `frontend/src/pages/TrendDiscoveryPage.jsx`
- **Route**: `/trends` (Protected by `ProtectedRoute.jsx`)
- **UI Components Utilized**:
  - `Card`, `CardHeader`, `CardTitle`, `CardContent` (`frontend/src/components/ui/Card.jsx`)
  - `Badge` (`frontend/src/components/ui/Badge.jsx`)
  - `Button` (`frontend/src/components/ui/Button.jsx`)
- **API Client**: `aiApi` (`frontend/src/services/aiApi.js`)

---

## 3. Core Functional Workflows

### 3.1 Live Web Research Workflow
When a creator enters a search topic in the Live Research bar:
```
[User Query Input]
        │
        ▼
[aiApi.conductResearch({ query, maxResults: 3 })]
[aiApi.generateIdeas({ topic: query, count: 3 })]
        │
        ├──> (Parallel Promise.allSettled)
        │
        ├──> Tavily Search Results (Sources, Titles, Snippets, URLs)
        └──> Groq AI Idea Synthesis (Post Concepts, Angles, Suggested Hooks)
```
1. Calls `POST /api/v1/ai/research` passing `{ query, maxResults: 3 }`.
2. Simultaneously calls `POST /api/v1/ai/ideas` passing `{ topic: query, count: 3 }`.
3. Displays live source citations with direct external hyperlinks.
4. Renders generated post concepts in structured cards with "Use in Studio" action buttons.

### 3.2 Industry & Priority Filtering
Creators can filter curated benchmark trends:
- **Industry Filters**: `All Industries`, `Artificial Intelligence`, `Cybersecurity`, `Cloud & Infrastructure`, `Software Engineering`, `Data & Analytics`.
- **Priority Filter**: `All Priorities`, `High Priority`, `Medium Priority`.
- **Search Query**: Real-time client-side substring matching across trend titles, summaries, and hashtag metadata.

### 3.3 Passing Data to Content Studio
When a user clicks "Draft in Studio" on any trend card or synthesized AI idea:
```javascript
navigate('/studio', {
  state: {
    topic: trend.title || idea.title,
    suggestedAngle: trend.summary || idea.description,
    hashtags: trend.hashtags || [],
    sources: liveResearchResult?.results || []
  }
});
```
The `ContentStudioPage.jsx` inspects `location.state` upon initialization and pre-populates the topic input, research notes, and initial drafting prompt.
