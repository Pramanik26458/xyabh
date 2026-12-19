# 02 — Frontend Defects & Fixes

**Project:** PostKaro AI Social Media Content Management & Automation Platform  
**Date:** November 2026  

---

## 1. Summary of Frontend Repairs

| Component | Defect | Root Cause | Fix Applied | Status |
|---|---|---|---|---|
| `src/services/apiClient.js` | Simultaneous 401s caused duplicate refresh requests | Missing token refresh promise queue | Added mutex lock and `failedQueue` array | FIXED & VERIFIED |
| `src/store/chatStore.js` & `aiService.js` | AI assistant failed on every user prompt | Missing `getChatResponse` method in `aiService.js` | Implemented `getChatResponse` with Zod schema mapping | FIXED & VERIFIED |
| `src/pages/ContentStudioPage.jsx` | Submitting review generated 404 with `[object Object]` | Object passed directly into URL path string | Draft auto-saved to PostgreSQL to obtain UUID before submit | FIXED & VERIFIED |
| `src/store/contentStore.js` | Unsaved draft submission caused crash | Method only accepted ID strings | Added polymorphic handler to save draft if object passed | FIXED & VERIFIED |
| `src/pages/MyContentPage.jsx` | Approved items had no publishing modal | Used mock `publishContent` store function | Integrated `PublishModal` connecting to Buffer API | FIXED & VERIFIED |
| `src/pages/AdminReviewPage.jsx` | Version conflict handled as silent error | Missing optimistic concurrency feedback | Added conflict alert banner and re-fetch trigger | FIXED & VERIFIED |
| `src/components/common/Header.jsx` | User profile and unread count hardcoded | No backend polling integration | Connected to `authStore` and `notificationApi` | FIXED & VERIFIED |
