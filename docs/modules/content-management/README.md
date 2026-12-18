# Content Management Module

The Content Management Module governs the creation, editing, platform-specific adaptations, and draft lifecycle for social media posts.

---

## 1. Module Overview
- **Name**: `content`
- **Location**: `backend/src/modules/content/`
- **Status**: **Fully Implemented**
- **Business Purpose**: Empowers content creators to maintain multi-platform social drafts with independent character limits and asset associations.

---

## 2. Architecture & File Structure

```text
backend/src/modules/content/
├── content.controller.ts   # Draft CRUD and query endpoints
├── content.routes.ts       # Route registrations with auth & role middleware
├── content.schema.ts       # Validation schemas for titles, platforms, limits
└── content.service.ts      # Multi-platform content formatting and persistence
```

---

## 3. Supported Social Platforms

| Platform Enum | Target Network | Max Length | Key Characteristics |
|---|---|---|---|
| `LINKEDIN` | LinkedIn | 3,000 chars | Professional insights, technical depth, formatting. |
| `INSTAGRAM` | Instagram | 2,200 chars | High-hook caption, call-to-action, hashtag sets. |
| `FACEBOOK` | Facebook | 5,000 chars | Community discussion, external link previews. |
| `YOUTUBE` | YouTube | 5,000 chars | Video title, description, resource links. |
| `EMAIL_NEWSLETTER` | Email Digest | 10,000 chars | Long-form technical newsletter with subject line. |
| `WEBSITE_NEWSLETTER`| Website Blog | 10,000 chars | Structured markdown for company website. |

---

## 4. Endpoints & API Reference

| Method | Path | Role | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/content` | `EMPLOYEE` / `ADMIN` | Creates new draft with platform-specific contents. |
| `GET` | `/api/v1/content` | `EMPLOYEE` / `ADMIN` | Lists content items (employees see own; admins see company-wide). |
| `GET` | `/api/v1/content/:id` | `EMPLOYEE` / `ADMIN` | Retrieves single content item with platform copy and media. |
| `PATCH` | `/api/v1/content/:id` | Author / `ADMIN` | Updates draft fields and platform contents. |
| `DELETE` | `/api/v1/content/:id` | Author / `ADMIN` | Soft deletes draft (`deletedAt = new Date()`). |

---

## 5. Security & Ownership Rules

- **Private Draft Isolation**: Non-admin employees cannot retrieve another user's draft by ID (HTTP 403 `FORBIDDEN`).
- **Review Lock**: Content in `PENDING_REVIEW` cannot be updated or deleted by authors until an admin review decision is reached.
