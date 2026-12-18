# 05 — AI & Media Integration

**Project:** MHTECHIN AI Social Media Content Management & Automation Platform  
**Date:** November 2026  
**Status:** Implemented & Verified  

---

## 1. AI Integration Architecture

The platform integrates two AI providers to accelerate authoring while enforcing accuracy:

```
+-----------------------------------------------------------+
|                   Content Studio (React)                  |
+-----------------------------+-----------------------------+
                              |
                              v
+-----------------------------------------------------------+
|                   Express AI Controller                   |
+--------------+-----------------------------+--------------+
               |                             |
               v                             v
+-----------------------------+ +---------------------------+
|    Tavily Search API        | |    Groq Cloud API         |
|  - Real-time web citations  | |  - LLaMA 3.3 70B Versatile |
|  - Domain fact verification | |  - Strict Zod validation  |
+-----------------------------+ +---------------------------+
```

### Key Principles:
- **No Mock Fallback Hallucination:** Deterministic fallback text is never returned as genuine AI generation. If the AI provider is unavailable, clear error messages are surfaced.
- **Strict Zod Parsing:** All LLM outputs are validated against a strict Zod schema matching platform character limits and formatting requirements before reaching the client.
- **Prompt Injection Defense:** User briefs and retrieved research sources are sanitized and framed with clear boundary tags.

---

## 2. Cloudinary Media Pipeline

Media assets are managed through an authenticated pipeline:

1. Employee uploads an image or video in `<MediaUploader />`.
2. Frontend streams file directly to backend endpoint `POST /api/v1/media/upload`.
3. Backend validates MIME types (`image/jpeg`, `image/png`, `video/mp4`, etc.) and file size limits.
4. File is uploaded to Cloudinary CDN via upload stream.
5. Cloudinary returns `secure_url`, `public_id`, `bytes`, dimensions, and format.
6. Record is persisted in PostgreSQL (`media_assets` table) and associated with `content_items` via `content_media`.
7. Public `secure_url` is later passed to Buffer's `createPost` assets array for social posting.
