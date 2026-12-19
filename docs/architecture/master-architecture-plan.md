# PostKaro Social Media Automation & Content Management Platform
## Phase 0: Master Architecture & Real Publishing Integration Plan

---

## 1. Repository Inspection Report

### 1.1 Existing Frontend Stack & Assets
- **Framework**: React 18.3.1 (Vite 5.4.11) with JavaScript (JSX), Tailwind CSS 3.4.15, React Router DOM 6.28.0.
- **State Management**: Zustand stores with `localStorage` persistence:
  - `contentStore.js`: Content items array, lifecycle statuses (`draft`, `pending_review`, `approved`, `rejected`, `published`), author identity, platform-specific content maps, local file metadata, recent activity logs.
  - `chatStore.js`: Conversational AI history, suggested prompt chips, message dispatch.
  - `themeStore.js`: Dual light/dark enterprise theme with `localStorage` persistence.
- **Form Handling & UI Primitives**: Reusable Button, Card, Badge, Modal, MediaUploader, PageHeader, Lucide React icons.
- **Current Data Models in Mock Layer**:
  - `ContentItem`:
    - `id`: string (`cnt-101`)
    - `title`: string
    - `status`: `'draft' | 'pending_review' | 'approved' | 'rejected' | 'published'`
    - `author`: `{ name: string, role: string, avatar: string }`
    - `platforms`: Array of string keys (`'linkedin' | 'instagram' | 'facebook' | 'youtube' | 'email_newsletter' | 'website_newsletter'`)
    - `media`: Array of `{ id, name, type: 'image' | 'video', size, url }`
    - `platformData`: Nested record keyed by platform ID containing `caption`, `description`, `subject`, `hashtags`
    - `rejectionReason`: string | null
    - `reviewedBy`: string | null
    - `approvedAt`, `rejectedAt`, `publishedAt`, `createdAt`, `updatedAt`
    - `metrics`: `{ views: number, likes: number, shares: number, comments: number }`
  - `Platform`: 6 configured channels (`linkedin`, `instagram`, `facebook`, `youtube`, `email_newsletter`, `website_newsletter`) with specific character limits (Instagram: 2200, LinkedIn: 3000, Facebook: 5000, YouTube: 5000, Email: 8000, Website: 10000).

### 1.2 Identification of Legacy/Deprecated Specs
- The initial handoff documents referenced MongoDB and Mongoose. **Per the user's master prompt, MongoDB is permanently deprecated.**
- **Confirmed Stack**: **Node.js + Express.js + TypeScript + PostgreSQL + Prisma ORM + Redis / BullMQ**.
- All entities, relations, constraints, foreign keys, and transactions are redesigned in PostgreSQL.

---

## 2. Final System Architecture

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│                                     CLIENT LAYER (BROWSER)                                   │
│  React 18 SPA (Vite) | Zustand Store | Axios HTTP Client | Tailwind Enterprise Theme         │
└──────────────────────────────────────────────┬───────────────────────────────────────────────┘
                                               │ HTTPS / JSON / Cookies
                                               ▼
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│                            CORE APPLICATION SERVER (EXPRESS + TS)                            │
│                                                                                              │
│  ┌────────────────────────┐  ┌────────────────────────┐  ┌────────────────────────────────┐  │
│  │ Auth & RBAC Middleware │  │ Content & Approval Svc │  │ Social Account OAuth & Tokens  │  │
│  └────────────────────────┘  └────────────────────────┘  └────────────────────────────────┘  │
│  ┌────────────────────────┐  ┌────────────────────────┐  ┌────────────────────────────────┐  │
│  │ Employee Mgmt & Admin  │  │ AI Orchestration (Groq)│  │ Real Publishing Engine (BullMQ)│  │
│  └────────────────────────┘  └────────────────────────┘  └────────────────────────────────┘  │
└──────────────────┬───────────────────────────┬───────────────────────────────┬───────────────┘
                   │ Prisma ORM                │ Job Queue                     │ HTTP / SDK
                   ▼                           ▼                               ▼
       ┌──────────────────────┐    ┌──────────────────────┐        ┌───────────────────────┐
       │      POSTGRESQL      │    │        REDIS         │        │  EXTERNAL INTEGRATIONS│
       │                      │    │                      │        │                       │
       │  - users             │    │  - publish_queue     │        │  - Cloudinary CDN     │
       │  - refresh_tokens    │    │  - schedule_queue    │        │  - Groq AI (LLaMA 3)  │
       │  - content_items     │    │  - retry_queue       │        │  - Tavily Search API  │
       │  - platform_contents │    │  - rate_limit_locks  │        │  - LinkedIn API       │
       │  - media_assets      │    └──────────────────────┘        │  - Instagram Graph API│
       │  - social_accounts   │                                    │  - Facebook Graph API │
       │  - publishing_jobs   │                                    │  - YouTube Data API   │
       │  - activity_logs     │                                    │  - SendGrid / Resend  │
       │  - notifications     │                                    │  - Headless CMS / API │
       └──────────────────────┘                                    └───────────────────────┘
```

---

## 3. PostgreSQL Database Design (Prisma Schema)

The database schema is strictly normalized and supports multi-platform publishing, audit histories, encrypted OAuth credentials, and per-platform job tracking:

### Key Enums:
- `Role`: `EMPLOYEE`, `ADMIN`
- `ContentStatus`: `DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `PUBLISHED`
- `PlatformType`: `LINKEDIN`, `INSTAGRAM`, `FACEBOOK`, `YOUTUBE`, `EMAIL_NEWSLETTER`, `WEBSITE_NEWSLETTER`
- `MediaType`: `IMAGE`, `VIDEO`
- `PublishStatus`: `NOT_CONNECTED`, `READY`, `QUEUED`, `SCHEDULED`, `PUBLISHING`, `PUBLISHED`, `FAILED`, `RETRYING`, `CANCELLED`
- `ActivityAction`: `USER_LOGIN`, `USER_REGISTER`, `ROLE_PROMOTED`, `ROLE_DEMOTED`, `USER_ACTIVATED`, `USER_DEACTIVATED`, `DRAFT_SAVED`, `CONTENT_SUBMITTED`, `CONTENT_APPROVED`, `CONTENT_REJECTED`, `CONTENT_PUBLISHED`, `CONTENT_DELETED`, `ACCOUNT_CONNECTED`, `ACCOUNT_DISCONNECTED`

### Normalized Relational Tables:
1. `User`: `id` (UUID), `name`, `email` (unique), `passwordHash`, `role` (Role), `jobTitle`, `avatarUrl`, `isActive`, `createdAt`, `updatedAt`.
2. `RefreshToken`: `id` (UUID), `userId` (FK), `tokenHash`, `expiresAt`, `revokedAt`, `replacedByTokenHash`, `createdAt`.
3. `PasswordResetToken`: `id`, `userId` (FK), `tokenHash`, `expiresAt`, `usedAt`.
4. `ContentItem`: `id` (UUID), `title`, `status` (ContentStatus), `authorId` (FK), `reviewerId` (FK, nullable), `rejectionReason`, `approvedAt`, `rejectedAt`, `publishedAt`, `createdAt`, `updatedAt`.
5. `PlatformContent`: `id` (UUID), `contentItemId` (FK), `platform` (PlatformType), `caption`, `description`, `subject`, `hashtags`, `charLimit`, `createdAt`, `updatedAt`. (Unique composite on `[contentItemId, platform]`).
6. `MediaAsset`: `id` (UUID), `originalFilename`, `mediaType` (MediaType), `url`, `secureUrl`, `cloudinaryPublicId`, `format`, `bytes`, `sizeFormatted`, `width`, `height`, `durationSeconds`, `uploadedById` (FK), `createdAt`.
7. `ContentMedia`: Junction table linking `ContentItem` and `MediaAsset` with an `orderIndex`.
8. `SocialAccount`: `id` (UUID), `platform` (PlatformType), `accountName`, `accountIdentifier`, `pageId`, `encryptedAccessToken`, `encryptedRefreshToken`, `tokenExpiresAt`, `scopes`, `isConnected`, `connectedById` (FK), `createdAt`, `updatedAt`.
9. `PublishingJob`: `id` (UUID), `contentItemId` (FK), `platform` (PlatformType), `socialAccountId` (FK, nullable), `status` (PublishStatus), `scheduledFor`, `publishedAt`, `externalPostId`, `externalPostUrl`, `errorMessage`, `retryCount`, `maxRetries`, `responsePayload`, `createdAt`, `updatedAt`.
10. `ActivityLog`: `id` (UUID), `actorId` (FK), `action` (ActivityAction), `targetType`, `targetId`, `description`, `metadata` (JSONB), `createdAt`.
11. `Notification`: `id` (UUID), `userId` (FK), `title`, `message`, `type`, `isRead`, `linkUrl`, `createdAt`.

---

## 4. Complete API Implementation Plan

### 4.1 Authentication & User Management (Phase 1)
- `POST /api/v1/auth/login`: Authenticate email/password, issue 15-min access token + HTTP-only 7-day refresh cookie.
- `POST /api/v1/auth/refresh`: Rotate refresh token, issue fresh access token.
- `POST /api/v1/auth/logout`: Revoke active refresh token, clear cookie.
- `GET /api/v1/auth/me`: Get profile of authenticated user.
- `POST /api/v1/auth/change-password`: Update password for current user.
- `GET /api/v1/users`: [Admin only] List all employees with roles and status.
- `GET /api/v1/users/:id`: [Admin only] Fetch employee details.
- `PATCH /api/v1/users/:id/role`: [Admin only] WhatsApp group-style promotion/demotion (`role: 'ADMIN' | 'EMPLOYEE'`) with last-admin safeguards.
- `PATCH /api/v1/users/:id/status`: [Admin only] Activate or deactivate employee accounts.
- `CLI Script: npm run admin:bootstrap`: One-time secure creation of the primary admin.

### 4.2 Content & Media Management (Phase 2)
- `POST /api/v1/media/upload`: Stream multipart image/video to Cloudinary, record `MediaAsset`.
- `DELETE /api/v1/media/:id`: Cloudinary deletion and database record removal.
- `GET /api/v1/content`: Paginated content query with filters (`status`, `platform`, `search`).
- `GET /api/v1/content/:id`: Detailed content item with all `PlatformContent` records and media.
- `POST /api/v1/content`: Create draft or submit item for review.
- `PUT /api/v1/content/:id`: Update draft or rejected content.
- `DELETE /api/v1/content/:id`: Delete content item (author or admin).

### 4.3 AI Generation & Research (Phase 3)
- `POST /api/v1/ai/generate-caption`: Groq LLM platform-specific caption generator.
- `POST /api/v1/ai/rewrite-caption`: Groq LLM rewrite tool.
- `POST /api/v1/ai/improve-caption`: Hook, bullet point, and CTA optimizer.
- `POST /api/v1/ai/generate-hashtags`: Channel-specific hashtag recommendations.
- `POST /api/v1/ai/chat`: Multi-turn conversational assistant with structured post extraction.
- `GET /api/v1/trends`: Curated trends list with relevance and ideas.
- `POST /api/v1/trends/research`: Tavily Search API + Groq synthesis for live industry signals.

### 4.4 Admin Review & Governance (Phase 4)
- `GET /api/v1/admin/review-queue`: Content items with `status: PENDING_REVIEW`.
- `POST /api/v1/content/:id/approve`: Set `status: APPROVED`, log review event.
- `POST /api/v1/content/:id/reject`: Require minimum 10-char feedback, set `status: REJECTED`.
- `GET /api/v1/dashboard/stats`: Aggregated KPI counters, platform coverage, and activities.

### 4.5 Real Social Publishing Engine (Phase 5)
- `GET /api/v1/social/accounts`: Connected company accounts and OAuth connection states.
- `GET /api/v1/social/oauth/:platform`: Initiate OAuth 2.0 authorization URL.
- `GET /api/v1/social/oauth/:platform/callback`: Handle OAuth callback, encrypt and store tokens.
- `POST /api/v1/social/accounts/:id/disconnect`: Disconnect company account and purge tokens.
- `POST /api/v1/publishing/publish/:contentId`: Enqueue immediate publishing job across selected channels.
- `POST /api/v1/publishing/schedule/:contentId`: Schedule publishing job for target datetime.
- `GET /api/v1/publishing/status/:contentId`: Per-platform publishing execution results, error codes, and live post links.
- `POST /api/v1/publishing/retry/:jobId`: Retry a failed platform job independently.

---

## 5. Authentication & RBAC Plan (WhatsApp Group-Style Admin Management)

### Roles:
- **`EMPLOYEE`**: Can create content, upload media, run AI tools, save drafts, submit for review, edit rejected drafts, and view own items. Cannot approve, reject, or manage users.
- **`ADMIN`**: Full permissions plus review queue, approve/reject, promote employees to admin, demote fellow admins (with last-admin prevention), manage social accounts, and publish.

### Safeguards for Admin Management:
1. **Self-Promotion Block**: Employees cannot elevate their own role.
2. **Last-Admin Protection**: Demoting an admin or deactivating an admin requires verifying that at least one other active `ADMIN` exists in the database.
3. **Transaction Safety**: Role updates occur within a database transaction and log an immutable entry into `ActivityLog`.
4. **Token Invalidation on Demotion**: Demoted admins have their refresh tokens revoked immediately so their next token refresh will downgrade privileges.

---

## 6. Real Publishing Integration Plan

### Architecture of Platform Providers:
A unified interface `SocialPlatformProvider`:
```typescript
export interface PublishPayload {
  caption: string;
  description?: string;
  subject?: string;
  hashtags?: string;
  mediaUrls: string[];
  mediaType?: 'IMAGE' | 'VIDEO';
}

export interface PublishResult {
  success: boolean;
  externalPostId?: string;
  externalPostUrl?: string;
  errorMessage?: string;
  rawResponse: Record<string, any>;
}

export interface SocialPlatformProvider {
  getAuthUrl(state: string): string;
  handleCallback(code: string): Promise<OAuthTokens>;
  publish(account: SocialAccount, payload: PublishPayload): Promise<PublishResult>;
}
```

### Platform Capabilities:
1. **LinkedIn**:
   - Official API: LinkedIn Community Management API / Share on LinkedIn.
   - OAuth: `openid profile email w_member_social r_organization_social w_organization_social`.
   - Payload: Register rich text or multi-image/video URN, post via `/rest/posts`.
2. **Instagram**:
   - Official API: Meta Graph API (Instagram Graph API for Business/Creator accounts).
   - Prerequisite: Instagram Professional Account linked to a Facebook Page.
   - Flow: Step 1: Create media container (`POST /{ig-user-id}/media`). Step 2: Publish container (`POST /{ig-user-id}/media_publish`).
3. **Facebook**:
   - Official API: Meta Graph API (Page Publishing).
   - OAuth: `pages_manage_posts`, `pages_read_engagement`.
   - Flow: `POST /{page-id}/feed` or `POST /{page-id}/photos` / `POST /{page-id}/videos`.
4. **YouTube**:
   - Official API: Google YouTube Data API v3.
   - OAuth: `https://www.googleapis.com/auth/youtube.upload`.
   - Flow: Resumable video upload with Title, Description, Tags, Category, and Public/Unlisted privacy setting.
5. **Email Newsletter**:
   - Standard transactional/campaign adapter (e.g. SendGrid / Resend / AWS SES).
   - Generates responsive HTML email template with PostKaro branding.
6. **Website Newsletter / Blog**:
   - Webhook or REST API adapter communicating with PostKaro's CMS / Web platform.

---

## 7. External Credentials & Permission Checklist

| Provider | Environment Variables Required | Scope / Permissions Required |
|---|---|---|
| **PostgreSQL** | `DATABASE_URL` | Full schema migrations, reads, writes |
| **Redis** | `REDIS_URL` | In-memory key-value and BullMQ streams |
| **Cloudinary** | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Media upload & deletion |
| **Groq AI** | `GROQ_API_KEY`, `GROQ_MODEL` | LLM inference (`llama-3.3-70b-versatile`) |
| **Tavily AI** | `TAVILY_API_KEY` | Live search API |
| **LinkedIn** | `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`, `LINKEDIN_CALLBACK_URL` | `w_member_social`, `w_organization_social` |
| **Meta (FB/IG)** | `META_APP_ID`, `META_APP_SECRET`, `META_CALLBACK_URL` | `pages_manage_posts`, `instagram_content_publish` |
| **Google/YouTube** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | `https://www.googleapis.com/auth/youtube.upload` |
| **Email Provider**| `EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM_ADDRESS` | Transactional/Marketing dispatch |
| **Encryption** | `CREDENTIAL_ENCRYPTION_KEY` | AES-256-GCM secret for encrypted tokens at rest |

---

## 8. Phase-Wise Development Plan

- **Phase 0**: Architecture, DB design, Prisma schema, and publishing plan. *(COMPLETED)*
- **Phase 1**: Core Express + TypeScript setup, Prisma schema & migrations, Auth & RBAC (JWT + Refresh rotation), User Management (promote/demote with safeguards), CLI first-admin bootstrap, and Jest/Supertest suite. *(NEXT TO IMPLEMENT)*
- **Phase 2**: Media streaming to Cloudinary and multi-platform Content CRUD.
- **Phase 3**: AI Microservice integration with Groq LLM and Tavily Search.
- **Phase 4**: Maker-checker review queue, approvals, rejections with feedback, and dashboard analytics.
- **Phase 5**: Real social publishing engine with OAuth, BullMQ background queues, per-platform execution, and live status feedback.
- **Phase 6**: Email and website newsletter delivery integration.
- **Phase 7**: End-to-end integration, security audits, and production hardening.
