# Notifications API Reference

Base Path: `/api/v1/notifications`

---

## 1. List Notifications
Retrieves persistent in-app notifications for the authenticated user.

- **Method**: `GET`
- **Path**: `/api/v1/notifications`
- **Authorization**: Authenticated
- **Query Parameters**:
  - `page`: Integer (default: 1)
  - `limit`: Integer (default: 20)
  - `unreadOnly`: Boolean (default: false)
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "notif-1",
        "title": "Content Approved",
        "message": "Your content 'Architecting Zero-Trust Networks' has been approved by Sarah Connor.",
        "type": "APPROVAL",
        "isRead": false,
        "linkUrl": "/my-content",
        "createdAt": "2026-11-25T11:20:00.000Z"
      }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
  }
}
```

---

## 2. Get Unread Count
Returns the count of unread notifications for the user's header badge.

- **Method**: `GET`
- **Path**: `/api/v1/notifications/unread-count`
- **Authorization**: Authenticated
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "unreadCount": 3
  }
}
```

---

## 3. Mark Single Notification as Read
- **Method**: `PATCH` (or `POST`)
- **Path**: `/api/v1/notifications/:id/read`
- **Authorization**: Authenticated (User ownership strictly verified)
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Notification marked as read."
}
```

---

## 4. Mark All Notifications as Read
- **Method**: `PATCH` (or `POST`, `PUT`)
- **Path**: `/api/v1/notifications/read-all`
- **Authorization**: Authenticated
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "All notifications marked as read."
}
```

---

## 5. Clear All Notifications
Permanently deletes dismissed notifications for the user.

- **Method**: `DELETE`
- **Path**: `/api/v1/notifications/clear-all`
- **Authorization**: Authenticated
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Notifications cleared."
}
```
