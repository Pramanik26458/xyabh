# Notifications Module

The Notifications Module provides in-app persistent notifications to alert employees and administrators of content workflow events.

---

## 1. Module Overview
- **Name**: `notifications`
- **Location**: `backend/src/modules/notifications/`
- **Status**: **Fully Implemented**
- **Business Purpose**: Keeps team members updated on editorial reviews, approvals, rejections, and publishing results.

---

## 2. Architecture & File Structure

```text
backend/src/modules/notifications/
├── notification.controller.ts    # Notification queries and mark-as-read endpoints
├── notification.routes.ts        # Route registrations with auth middleware
├── notification.schema.ts        # Query and ID validation schemas
└── notification.service.ts       # Creation, retrieval, and dispatch helpers
```

---

## 3. Endpoints & API Reference

| Method | Path | Role | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/notifications` | Authenticated | Lists notifications for current user with pagination and `unreadOnly` filter. |
| `GET` | `/api/v1/notifications/unread-count` | Authenticated | Returns integer count of unread notifications for badge display. |
| `PATCH` | `/api/v1/notifications/:id/read` | Authenticated | Marks a single notification as read (verifies user ownership). |
| `PATCH` | `/api/v1/notifications/read-all` | Authenticated | Marks all unread notifications as read for current user. |
| `DELETE` | `/api/v1/notifications/clear-all` | Authenticated | Permanently removes dismissed notifications. |

---

## 4. Automatic System Triggers

1. **Content Submission**: When an employee submits a draft, all active administrators receive a `CONTENT_SUBMISSION` notification.
2. **Approval**: When an admin approves content, the author receives an `APPROVAL` notification with a direct link to the content.
3. **Rejection**: When an admin rejects content, the author receives a `REJECTION` notification containing the admin's feedback.
