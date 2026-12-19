# 02 — API Integration Contracts

**Project:** PostKaro AI Social Media Content Management & Automation Platform  
**Base URL:** `/api/v1`  
**Standard Response Shape:**
```json
{
  "success": true,
  "data": {},
  "message": "Human readable message"
}
```
**Standard Error Shape:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error description",
    "details": []
  }
}
```

---

## 1. Authentication Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/login` | Public | Authenticates with `email` and `password`. Returns `{ user, tokens: { accessToken, refreshToken } }`. |
| `POST` | `/auth/refresh` | Public | Exchanges `refreshToken` for fresh access/refresh token pair. |
| `POST` | `/auth/logout` | Authenticated | Revokes current refresh token session. |
| `GET` | `/auth/me` | Authenticated | Retrieves current authenticated user profile and permissions. |

---

## 2. Content Management Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/content` | Authenticated | Lists content items with optional `status`, `page`, `limit` pagination. |
| `POST` | `/content/draft` | Authenticated | Creates a new content item in `DRAFT` status with platform specifications. |
| `GET` | `/content/:id` | Authenticated | Fetches complete content item including platform copies, media, and review history. |
| `PUT` | `/content/:id` | Authenticated | Updates draft or rejected content item. Enforces optimistic concurrency (`contentVersion`). |
| `DELETE` | `/content/:id` | Authenticated | Soft-deletes a content item (marks `deletedAt`). Preserves historical audit records. |
| `POST` | `/content/:id/submit` | Authenticated | Transitions content from `DRAFT` / `REJECTED` to `PENDING_REVIEW`. |

---

## 3. Governance & Review Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/content/pending` | ADMIN | Retrieves list of items awaiting admin review. |
| `POST` | `/content/:id/approve` | ADMIN | Approves content. Requires `expectedVersion`. Takes immutable snapshot. |
| `POST` | `/content/:id/reject` | ADMIN | Rejects content. Requires mandatory `reason`. Takes immutable snapshot. |
| `GET` | `/content/:id/reviews` | Authenticated | Retrieves immutable audit log of reviews and version snapshots. |

---

## 4. Media Management Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/media/upload` | Authenticated | Multi-part form data upload. Streams directly to Cloudinary and saves metadata to PostgreSQL. |
| `GET` | `/media` | Authenticated | Lists user uploaded media assets with pagination and format filters. |
| `DELETE` | `/media/:id` | Authenticated | Deletes media asset from Cloudinary and marks reference. |

---

## 5. AI Content Generation Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/ai/generate-multiplatform` | Authenticated | Generates tailored multi-platform posts via Groq LLM with Zod validation. |
| `POST` | `/ai/research-and-generate` | Authenticated | Augments generation with Tavily live web research citations and verified facts. |
| `POST` | `/ai/refine` | Authenticated | Polishes existing text for tone, brevity, or hook enhancement. |
| `POST` | `/ai/chat` | Authenticated | Contextual AI chat assistant for creative ideation. |

---

## 6. Buffer Publishing Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/publishing/buffer/verify` | ADMIN | Queries Buffer GraphQL to test connection and report channel mapping. |
| `GET` | `/publishing/buffer/channels` | ADMIN | Lists connected social channels (Facebook, Instagram) for organization. |
| `POST` | `/publishing/buffer/publish` | ADMIN | Executes Buffer `createPost` mutation for approved content, updating `PublishingJob`. |
