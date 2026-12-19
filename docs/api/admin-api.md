# Administration API Reference

Base Path: `/api/v1/users` & `/api/v1/content`

This document details administrative operations reserved strictly for users with `Role.ADMIN`.

---

## 1. Modify User Role (Promote / Demote)
Promotes an employee to `ADMIN` or demotes an administrator to `EMPLOYEE`. Protected by the Last-Admin safeguard.

- **Method**: `PATCH`
- **Path**: `/api/v1/users/:id/role`
- **Authorization**: `ADMIN` only
- **Request Body**:
```json
{
  "role": "ADMIN"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "User role updated successfully.",
  "data": {
    "id": "usr-uuid-1234",
    "email": "alex.vance@postkaro.com",
    "role": "ADMIN"
  }
}
```

### Last-Admin Protection Error (400 Bad Request):
If an admin attempts to demote the sole remaining administrator:
```json
{
  "success": false,
  "error": {
    "code": "LAST_ADMIN_PROTECTION",
    "message": "Cannot demote the last remaining active administrator."
  }
}
```

---

## 2. Toggle User Status (Activate / Deactivate)
Activates or deactivates an employee account. Deactivated users cannot log in and their existing access tokens are rejected.

- **Method**: `PATCH`
- **Path**: `/api/v1/users/:id/status`
- **Authorization**: `ADMIN` only
- **Request Body**:
```json
{
  "isActive": false
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "User status updated successfully.",
  "data": {
    "id": "usr-uuid-1234",
    "isActive": false
  }
}
```

---

## 3. Administrative Review Queue
See [Approval API Reference](approval-api.md) for full details on:
- `GET /api/v1/content/pending`: Inspecting the pending review queue.
- `POST /api/v1/content/:id/approve`: Approving content with version locking.
- `POST /api/v1/content/:id/reject`: Rejecting content with mandatory feedback.
