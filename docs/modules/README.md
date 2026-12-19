# Domain Modules Overview

The PostKaro platform organizes its business logic into cohesive, decoupled domain modules.

---

## Domain Modules Index

| Module | Business Purpose | Implementation Status |
|---|---|---|
| [Authentication](authentication/README.md) | Corporate email registration (`@postkaro.com`), two-step OTP verification, JWT access & refresh token rotation, logout. | **Fully Implemented** |
| [User & Role Management](user-management/README.md) | Employee directory, role promotion/demotion (`EMPLOYEE` vs `ADMIN`), last-admin protection, account activation. | **Fully Implemented** |
| [Content Management](content-management/README.md) | Multi-platform draft creation, live character counter, draft updates, soft deletes, and revision history. | **Fully Implemented** |
| [Approval Workflow](approval-workflow/README.md) | Submission for review, admin review queue, approval with concurrency locking, rejection feedback, and audit snapshots. | **Fully Implemented** |
| [Media Management](media-management/README.md) | Cloudinary CDN media uploads (images and videos), MIME validation, size limits, and content association. | **Fully Implemented** |
| [AI Content Generation](ai-content-generation/README.md) | Multi-platform content generation, caption improvement, rewriting, hashtags, Tavily web search, and prompt injection defense. | **Fully Implemented** |
| [Notifications](notifications/README.md) | In-app user notifications, unread counters, mark-as-read, bulk clear, and admin review dispatchers. | **Fully Implemented** |
| [Publishing & Buffer](publishing/README.md) | Admin-gated social media publishing via Buffer GraphQL API (Facebook, Instagram), scheduling, and status tracking. | **Fully Implemented** |
| [Analytics & Reporting](analytics/README.md) | Content performance tracking, engagement analytics, post reach, and audience demographics. | **Planned / Scaffolded** |
