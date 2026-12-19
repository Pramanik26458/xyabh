# 12 — Known Issues & Blockers

**Project:** PostKaro AI Social Media Content Management & Automation Platform  
**Date:** November 2026  

---

## 1. External Account Dependencies

1. **LinkedIn Channel Connection (External Dependency):**
   - **Status:** BLOCKED BY EXTERNAL DEPENDENCY.
   - **Reason:** The company's Buffer organization (`6b053ad2d04f860354b47e0b`) currently has only Facebook and Instagram connected. LinkedIn is not connected in Buffer.
   - **Resolution:** The company Buffer admin must connect the company LinkedIn Page in the Buffer dashboard, or direct OAuth 2.0 must be configured for direct LinkedIn publishing.
   - **UI Truthfulness:** Marked as "Not Configured" in the UI to prevent fake success.

2. **YouTube Video Publishing (External Dependency):**
   - **Status:** BLOCKED BY EXTERNAL DEPENDENCY.
   - **Reason:** Buffer does not support YouTube video uploads. Requires a direct Google Cloud project with YouTube Data API v3 enabled.
   - **UI Truthfulness:** Marked as "Unavailable" in the UI.

---

## 2. Infrastructure Roadmap

1. **Standalone Redis Worker:**
   - For high-volume scheduled queues, a Redis instance running BullMQ workers can poll `publishing_jobs`. The database schema is already prepared for this extension.
