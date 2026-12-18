# Approval Workflow API Reference

Base Path: `/api/v1/content`

---

## 1. Submit Draft for Review
Transitions draft from `DRAFT` to `PENDING_REVIEW`, increments version, and notifies admins.

- **Method**: `POST`
- **Path**: `/api/v1/content/:id/submit`
- **Authorization**: Author of the content draft
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Content submitted for review successfully.",
  "data": {
    "id": "cnt-101",
    "status": "PENDING_REVIEW",
    "contentVersion": 2,
    "submittedAt": "2026-11-25T11:15:00.000Z"
  }
}
```

---

## 2. Get Pending Review Queue
Retrieves all content items currently awaiting administrative review across the company.

- **Method**: `GET`
- **Path**: `/api/v1/content/pending`
- **Authorization**: `ADMIN` only
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "cnt-101",
        "title": "Architecting Zero-Trust Cloud Networks on Kubernetes",
        "status": "PENDING_REVIEW",
        "contentVersion": 2,
        "author": { "id": "usr-1", "name": "Alex Vance" },
        "submittedAt": "2026-11-25T11:15:00.000Z"
      }
    ]
  }
}
```

---

## 3. Approve Content
Approves a pending content item. Requires `expectedVersion` to prevent race conditions.

- **Method**: `POST`
- **Path**: `/api/v1/content/:id/approve`
- **Authorization**: `ADMIN` only
- **Request Body**:
```json
{
  "expectedVersion": 2
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Content item approved successfully.",
  "data": {
    "id": "cnt-101",
    "status": "APPROVED",
    "approvedAt": "2026-11-25T11:20:00.000Z",
    "reviewer": { "name": "Sarah Connor" }
  }
}
```

---

## 4. Reject Content
Rejects content with mandatory constructive editorial feedback.

- **Method**: `POST`
- **Path**: `/api/v1/content/:id/reject`
- **Authorization**: `ADMIN` only
- **Request Body**:
```json
{
  "reason": "Please add more concrete code examples in the technical newsletter section and re-verify Instagram hashtag density."
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Content item rejected with constructive feedback.",
  "data": {
    "id": "cnt-101",
    "status": "REJECTED",
    "rejectionReason": "Please add more concrete code examples..."
  }
}
```

---

## 5. Get Review History & Audit Trail
Returns the chronological audit trail of all review events for a content item.

- **Method**: `GET`
- **Path**: `/api/v1/content/:id/reviews`
- **Authorization**: Author or `ADMIN`
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "reviews": [
      {
        "id": "rev-1",
        "action": "SUBMITTED",
        "contentVersion": 2,
        "submittedBy": { "name": "Alex Vance" },
        "createdAt": "2026-11-25T11:15:00.000Z"
      },
      {
        "id": "rev-2",
        "action": "APPROVED",
        "contentVersion": 2,
        "reviewer": { "name": "Sarah Connor" },
        "createdAt": "2026-11-25T11:20:00.000Z"
      }
    ]
  }
}
```
