# Frontend Notifications Subsystem

The Notifications Subsystem alerts employees and administrators to content lifecycle events, review decisions, and system alerts.

---

## 1. Overview & Key Files

- **Component**: `frontend/src/components/common/Header.jsx` (Notification bell dropdown)
- **State Store**: `useNotificationStore` (`frontend/src/store/notificationStore.js`)
- **API Client**: `frontend/src/services/notificationApi.js`

---

## 2. Notification Workflow

### 2.1 Header Badge & Polling
The Header component subscribes to `unreadCount` from `useNotificationStore`:
- When `unreadCount > 0`, an animated indicator badge displays the count.
- Fetches unread notifications on page load via `fetchNotifications({ unreadOnly: true })`.

### 2.2 User Actions
- **Mark as Read**: Clicking a single notification marks it as read in PostgreSQL (`PATCH /api/v1/notifications/:id/read`) and decrements `unreadCount`.
- **Mark All as Read**: Clicking "Mark all as read" sends `PATCH /api/v1/notifications/read-all`, resetting the counter to 0.
- **Clear All**: Clicking "Clear all" permanently deletes dismissed notifications via `DELETE /api/v1/notifications/clear-all`.

### 2.3 Notification Triggers
Notifications are dispatched by the backend on specific domain events:
1. **Content Submission**: Delivered to all active administrators when an employee submits a draft.
2. **Approval Decision**: Delivered to the author when an admin approves their content.
3. **Rejection Feedback**: Delivered to the author with the admin's constructive feedback.
4. **Publishing Status**: Delivered when a Buffer post is successfully queued or fails.
