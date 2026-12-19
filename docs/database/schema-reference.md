# Prisma Schema & Database Reference

This document provides a field-by-field reference for every model and enum defined in `backend/prisma/schema.prisma`.

---

## 1. Enums

### `Role`
- `EMPLOYEE`: Standard creator with draft creation and submission rights.
- `ADMIN`: Administrator with review, approval, publishing, and user administration rights.

### `ContentStatus`
- `DRAFT`: Content is being actively drafted or revised by author.
- `PENDING_REVIEW`: Submitted by author; awaiting administrator review.
- `APPROVED`: Reviewed and approved by administrator; ready for publishing.
- `REJECTED`: Rejected by administrator with constructive feedback.
- `PUBLISHED`: Successfully published to at least one target social channel.

### `PlatformType`
- `LINKEDIN`: LinkedIn personal or company page.
- `INSTAGRAM`: Instagram Professional/Business account.
- `FACEBOOK`: Facebook Page.
- `YOUTUBE`: YouTube channel.
- `EMAIL_NEWSLETTER`: Email marketing distribution.
- `WEBSITE_NEWSLETTER`: Corporate website technical article.

### `PublishStatus`
- `NOT_CONNECTED`, `READY`, `QUEUED`, `SCHEDULED`, `PUBLISHING`, `PUBLISHED`, `FAILED`, `RETRYING`, `CANCELLED`.

---

## 2. Model Reference

### 2.1 `User` (`users`)
| Field | Type | Attributes | Description |
|---|---|---|---|
| `id` | String | `@id @default(uuid())` | Primary key UUID |
| `name` | String | | Full name of employee |
| `email` | String | `@unique` | Corporate email (`@postkaro.com`) |
| `passwordHash` | String | | Bcrypt password hash |
| `role` | Role | `@default(EMPLOYEE)` | System authorization role |
| `jobTitle` | String | `@default("...")` | Corporate job designation |
| `avatarUrl` | String? | | Profile photo CDN URL |
| `isActive` | Boolean | `@default(true)` | Account activation flag |
| `emailVerifiedAt` | DateTime? | | Timestamp of initial verification |
| `createdAt` | DateTime | `@default(now())` | Account creation timestamp |
| `updatedAt` | DateTime | `@updatedAt` | Last modification timestamp |

### 2.2 `ContentItem` (`content_items`)
| Field | Type | Attributes | Description |
|---|---|---|---|
| `id` | String | `@id @default(uuid())` | Primary key UUID |
| `title` | String | | Master content title / topic |
| `brief` | String? | `@db.Text` | Editorial guidelines or prompt |
| `status` | ContentStatus| `@default(DRAFT)` | Current review lifecycle state |
| `contentVersion` | Int | `@default(1)` | Optimistic concurrency counter |
| `submittedAt` | DateTime?| | Timestamp of submission to review |
| `authorId` | String | | Foreign key to `User` |
| `reviewerId` | String? | | Foreign key to `User` (Admin reviewer) |
| `rejectionReason`| String? | `@db.Text` | Editorial feedback on rejection |
| `approvedAt` | DateTime?| | Timestamp of admin approval |
| `rejectedAt` | DateTime?| | Timestamp of rejection |
| `publishedAt` | DateTime?| | Timestamp of first publication |
| `deletedAt` | DateTime?| | Soft deletion timestamp |

### 2.3 `PlatformContent` (`platform_contents`)
| Field | Type | Attributes | Description |
|---|---|---|---|
| `id` | String | `@id @default(uuid())` | Primary key UUID |
| `contentItemId` | String | | Foreign key to `ContentItem` |
| `platform` | PlatformType | | Target social platform |
| `caption` | String? | `@db.Text` | Platform-tailored post text |
| `description` | String? | `@db.Text` | Extended body / newsletter text |
| `subject` | String? | | Email subject or video headline |
| `hashtags` | String? | | Formatted hashtag string |
| `charLimit` | Int | `@default(3000)`| Maximum character allowance |
| `publishStatus` | PublishStatus| `@default(NOT_CONNECTED)`| Per-platform publishing status |

### 2.4 `MediaAsset` (`media_assets`) & `ContentMedia` (`content_media`)
- `MediaAsset`: Stores Cloudinary CDN asset identifiers (`cloudinaryPublicId`), secure URLs, MIME types, byte size, width, and height.
- `ContentMedia`: Junction table linking `ContentItem` to `MediaAsset` with an `orderIndex` for carousel ordering.

### 2.5 `PublishingJob` (`publishing_jobs`)
- Tracks per-platform Buffer publishing executions: `scheduledFor`, `publishedAt`, `externalPostId`, `externalPostUrl`, `errorMessage`, `retryCount`, and raw `responsePayload` JSON.

### 2.6 `ContentReview` (`content_reviews`)
- Captures immutable audit history of review events: `contentItemId`, `submittedById`, `reviewerId`, `action` (`SUBMITTED`, `APPROVED`, `REJECTED`, `RESUBMITTED`), `reason`, `contentVersion`, and `snapshot` JSON.
