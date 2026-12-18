# 03 — Backend Defects & Fixes

**Project:** MHTECHIN AI Social Media Content Management & Automation Platform  
**Date:** November 2026  

---

## 1. Summary of Backend Repairs

| Module | Defect | Root Cause | Fix Applied | Status |
|---|---|---|---|---|
| `backend/src/app.ts` | CORS rejected requests from port 3001 | Hardcoded origin was port 3000 | Added multi-origin support matching `3000`, `3001`, `5173` | FIXED & VERIFIED |
| `src/config/env.ts` & `.env` | Groq LLM inference failed (502) | Model `llama-3.3-70b-versatile` removed by Groq | Updated to `openai/gpt-oss-120b` supported on Groq | FIXED & VERIFIED |
| `backend/.env` | Cloudinary uploads returned HTTP 401 | Cloud name set to key label `MACE` | Corrected to environment ID `f7pxnn5p` | FIXED & VERIFIED |
| `src/modules/publishing/buffer/` | Missing publishing execution endpoint | Only verify and channels GET routes existed | Implemented `POST /api/v1/publishing/buffer/publish` | FIXED & VERIFIED |
| `buffer.service.ts` | Activity log schema mismatch | Invalid property `userId` used instead of `actorId` | Updated schema attributes (`actorId`, `targetType`, `description`) | FIXED & VERIFIED |
