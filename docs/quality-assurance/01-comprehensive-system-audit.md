# 01 — Comprehensive System Audit Report

**Project:** PostKaro AI Social Media Content Management & Automation Platform  
**Date:** November 2026  
**Auditor:** Full-Stack Reliability & QA Engineering  

---

## 1. System Audit Scope

A deep-dive technical audit was conducted across the frontend, backend, database, and external integrations to identify and resolve every operational defect:

```
[React 18 / Zustand Client] ──► [REST / JWT Auth] ──► [Express Controller] ──► [Service Layer] ──► [Prisma ORM] ──► [PostgreSQL 18]
                                                                                      │                   │
                                                                                      ▼                   ▼
                                                                           [Groq / Tavily / Buffer]  [Cloudinary CDN]
```

---

## 2. Identified Root Causes & Applied Corrections

### Defect 1: Cloudinary Cloud Name Misconfiguration (HTTP 502 / 401)
- **Severity:** HIGH
- **Symptom:** Media uploads from the Content Studio failed with `Cloudinary upload failed: Invalid cloud_name MACE`.
- **Root Cause:** In Cloudinary, "MACE" was the user-assigned label for the API key, whereas the actual Product Environment ID was `f7pxnn5p`.
- **Fix:** Updated `CLOUDINARY_CLOUD_NAME=f7pxnn5p` in `backend/.env`. Verified via live Cloudinary API ping (`status: ok`).

### Defect 2: Decommissioned Groq LLM Model Identifier (HTTP 502)
- **Severity:** HIGH
- **Symptom:** Content Studio and AI assistant requests to `/api/v1/ai/generate` returned `502 Bad Gateway`.
- **Root Cause:** `GROQ_MODEL` was configured as `llama-3.3-70b-versatile`, which Groq returned `404 model_not_found` for.
- **Fix:** Queried the Groq Models API (`https://api.groq.com/openai/v1/models`). Identified supported model `openai/gpt-oss-120b`. Updated `backend/.env` and `src/config/env.ts`. Verified live generation and chat responses.

### Defect 3: Missing `getChatResponse` Frontend Adapter (Client Runtime Exception)
- **Severity:** MEDIUM
- **Symptom:** Sending messages in the AI Content Assistant (`/ai-assistant`) produced: *"Sorry, I encountered an issue generating that response. Please try again."*
- **Root Cause:** `src/store/chatStore.js` called `aiService.getChatResponse()`, but `aiService.js` had no implementation for this method.
- **Fix:** Implemented `aiService.getChatResponse({ message, history })` in `src/services/aiService.js`, mapping conversation turns into the Zod schema expected by `POST /api/v1/ai/chat`.

### Defect 4: Review Submission URL Serialization Bug (HTTP 404)
- **Severity:** CRITICAL
- **Symptom:** Clicking "Submit for Review" in Content Studio failed with: `POST /api/v1/content/[object%20Object]/submit 404 (Not Found)`.
- **Root Cause:** `ContentStudioPage.jsx` passed the complete form object `{ title, platforms, media, platformData }` into `submitForReview(item)` instead of passing its string `id`. JavaScript coerced the object to `"[object Object]"` in the URL string.
- **Fix:** 
  1. Updated `ContentStudioPage.jsx` to automatically persist unsaved drafts to PostgreSQL first to retrieve their real UUID, then submit using `submitForReview(targetId)`.
  2. Enhanced `contentStore.js` `submitForReview` to be polymorphic: if an object is passed, it extracts `.id` or auto-saves before submitting.
