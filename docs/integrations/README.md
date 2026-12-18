# External Integrations Documentation

This directory details all third-party cloud services, APIs, SDKs, and social publishing integrations utilized by the MHTECHIN platform.

---

## Integration Status Matrix

| Integration | Provider / Technology | Primary Purpose | Current Status |
|---|---|---|---|
| [Groq Cloud](groq.md) | Groq Cloud API (`@langchain/groq`) | High-speed LLM generation, rewriting, hooks | **Fully Functional** |
| [LangChain](langchain.md) | `@langchain/core`, ChatGroq | Structured prompts, JSON outputs, message history | **Fully Functional** |
| [Tavily Search](tavily.md) | Tavily AI Search API | Live web search research, fact verification, URLs | **Fully Functional** |
| [Cloudinary](cloudinary.md) | Cloudinary v2 SDK | Image & video media CDN upload, streaming storage | **Fully Functional** |
| [Buffer](buffer.md) | Buffer GraphQL API | Multi-channel social post creation & scheduling | **Fully Functional** |
| [Email Provider](email-provider.md) | Nodemailer SMTP | 6-digit verification OTP delivery to `@mhtechin.com` | **Fully Functional** |
| [Instagram](instagram.md) | Via Buffer Channel Integration | Publishing posts, captions, hashtags | **Fully Functional via Buffer** |
| [Facebook](facebook.md) | Via Buffer Channel Integration | Publishing posts to Facebook Business Pages | **Fully Functional via Buffer** |
| [LinkedIn](linkedin.md) | Direct OAuth2 / Via Buffer | Publishing thought leadership articles | **Configured / Scaffolded** |
| [YouTube](youtube.md) | Google Data API v3 / Buffer | Video description & title publishing | **Configured / Scaffolded** |
| [Redis & BullMQ](redis-bullmq.md) | Redis Server & BullMQ Worker | Scheduled background job runner | **Scaffolded / In Roadmap** |
