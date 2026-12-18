# AI Content Generation Module

The AI Content Generation Module integrates Groq Cloud LLMs and Tavily Search to research trends, draft multi-platform social posts, refine copy, and generate hashtags.

---

## 1. Module Overview
- **Name**: `ai`
- **Location**: `backend/src/modules/ai/`
- **Status**: **Fully Implemented**
- **Business Purpose**: Dramatically accelerates content creation by generating platform-optimized copy tailored to enterprise standards.

---

## 2. Architecture & File Structure

```text
backend/src/modules/ai/
├── ai.controller.ts       # AI HTTP endpoint handlers
├── ai.routes.ts           # Route registrations with rate limiting & payload size limits
├── ai.schema.ts           # Zod output schemas and prompt parameters
└── ai.service.ts          # LangChain Groq invocation, Tavily search, prompt sanitization
```

---

## 3. AI Capabilities & Models

- **LLM Engine**: Groq Cloud API powered by LangChain (`@langchain/groq`)
- **Default Model**: Configured in `GROQ_MODEL` (`openai/gpt-oss-120b` or Llama 3 models)
- **Web Research**: Tavily Search API for real-time live citations and source verification.
- **Prompt Injection Defense**: Sanitizes input through `sanitizePromptInput`, stripping control tokens, role overrides, and jailbreak phrases.

---

## 4. Endpoints & API Reference

| Method | Path | Role | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/ai/generate` | Authenticated | Generates tailored copy across requested platforms from a topic. |
| `POST` | `/api/v1/ai/rewrite` | Authenticated | Rewrites existing copy with targeted instructions. |
| `POST` | `/api/v1/ai/improve` | Authenticated | Enhances formatting, clarity, and hook strength. |
| `POST` | `/api/v1/ai/repurpose` | Authenticated | Adapts existing content from one platform to another. |
| `POST` | `/api/v1/ai/hashtags` | Authenticated | Suggests 5 to 15 relevant hashtags for a post. |
| `POST` | `/api/v1/ai/ideas` | Authenticated | Suggests content concepts and hooks from a broad theme. |
| `POST` | `/api/v1/ai/chat` | Authenticated | Conversational assistant with strict corporate scope guardrails. |

---

## 5. Security & Rate Limiting

- **Rate Limiting**: AI generation endpoints are throttled via `aiGeneralRateLimiter` (30 requests/minute per IP).
- **Body Size Limit**: Hard ceiling of 100KB enforced via `checkPayloadSize(100 * 1024)`.
- **Privilege Separation**: The assistant explicitly refuses queries requesting administrative actions or access to private drafts.
