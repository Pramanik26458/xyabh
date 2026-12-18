# Social Media Publishing & Buffer Integration Module

The Publishing Module executes social media distribution of approved content to connected channels via the Buffer GraphQL API.

---

## 1. Module Overview
- **Name**: `publishing`
- **Location**: `backend/src/modules/publishing/buffer/`
- **Status**: **Fully Implemented**
- **Business Purpose**: Enables automated multi-channel scheduling and publishing to Facebook, Instagram, and social networks once editorial approval is completed.

---

## 2. Architecture & File Structure

```text
backend/src/modules/publishing/buffer/
├── buffer.client.ts      # Low-level Buffer GraphQL API client
├── buffer.controller.ts  # Endpoint handlers (verification, channel list, publish)
├── buffer.routes.ts      # Express route definitions (restricted to Role.ADMIN)
├── buffer.service.ts     # Business logic, approval gate, and job tracking
└── buffer.types.ts       # TypeScript interfaces for channels, posts, and results
```

---

## 3. Endpoints & API Reference

All publishing endpoints require `ADMIN` authorization:

| Method | Path | Role | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/buffer/verify` | `ADMIN` | Verifies Buffer API token, returns connected organizations and channel health. |
| `GET` | `/api/v1/buffer/channels` | `ADMIN` | Lists connected social channels for the default organization. |
| `POST` | `/api/v1/buffer/publish` | `ADMIN` | Publishes approved content to selected Buffer channels. |

---

## 4. Publishing Modes

1. **Immediate Publishing (`shareNow`)**:
   - Instructs Buffer to dispatch the post immediately to connected networks.
2. **Scheduled Publishing (`customScheduled`)**:
   - Accepts a `scheduledFor` ISO timestamp.
   - Instructs Buffer to queue the post for automated timed release.

---

## 5. Persistence & Publishing Jobs

Every publishing action creates a `PublishingJob` record in PostgreSQL:
- Tracks `contentItemId`, `platform`, `status` (`READY`, `QUEUED`, `SCHEDULED`, `PUBLISHED`, `FAILED`).
- Captures `externalPostId`, `externalPostUrl`, and `errorMessage` on failure.
- Updates `PlatformContent.publishStatus` to reflect per-platform publication states.
