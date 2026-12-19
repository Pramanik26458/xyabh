# 04 — Database & Persistence Verification

**Project:** PostKaro AI Social Media Content Management & Automation Platform  
**Date:** November 2026  

---

## 1. PostgreSQL 18 Verification Evidence

Every core business operation was tested against the live PostgreSQL database (`postkaro_cms`):

### 1. User & Authentication Persistence
- **Table:** `users`
- **Verified Operations:**
  - `admin@postkaro.com` (Role: `ADMIN`, ID: `f41d7b9e-7ae4-40c0-afa3-d84f378d331d`)
  - `alex@postkaro.com` (Role: `EMPLOYEE`, ID: `f943758c-9c5c-49e1-bec0-c2ca301bf3d9`)
  - Password hashes verified via `bcryptjs`.
  - Refresh tokens stored in `refresh_tokens` table with SHA-256 hashes.

### 2. Content & Draft Persistence
- **Table:** `content_items` and `platform_contents`
- **Verified Record:** ID `1069f3af-291c-41b6-97b3-427ee59c23dd`
- **Attributes:** Title `"E2E Test: Autonomous AI Agents in Enterprise 2026"`, `authorId: f943758c-9c5c-49e1-bec0-c2ca301bf3d9`.
- **Platform Copies:** Persisted records in `platform_contents` for `LINKEDIN`, `FACEBOOK`, and `INSTAGRAM`.

### 3. Review History & Immutable Snapshots
- **Table:** `content_reviews`
- **Verified Actions:**
  1. `SUBMITTED`: Snapshot recorded on submission, status moved to `PENDING_REVIEW`.
  2. `APPROVED`: Snapshot linked on admin approval, status moved to `APPROVED`.
- **Retention:** Soft deletion retains all historical review and activity records.
