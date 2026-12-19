# Content Management API Reference

Base Path: `/api/v1/content`

---

## 1. Create Content Draft
Creates a new draft post with platform-specific content entries.

- **Method**: `POST`
- **Path**: `/api/v1/content`
- **Authorization**: Authenticated (`EMPLOYEE` or `ADMIN`)
- **Request Body**:
```json
{
  "title": "Architecting Zero-Trust Cloud Networks on Kubernetes",
  "brief": "Focus on mTLS service mesh, Cilium eBPF, and least-privilege RBAC.",
  "platforms": ["LINKEDIN", "INSTAGRAM"],
  "platformContents": {
    "LINKEDIN": {
      "caption": "Zero-trust network architecture is no longer optional for modern cloud native platforms...",
      "hashtags": "#Kubernetes #CloudSecurity #DevOps"
    },
    "INSTAGRAM": {
      "caption": "Securing microservices without sacrificing developer velocity? Here is how eBPF changes the game.",
      "hashtags": "#Tech #EngineeringCulture"
    }
  }
}
```
- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Content draft created successfully.",
  "data": {
    "id": "cnt-101",
    "title": "Architecting Zero-Trust Cloud Networks on Kubernetes",
    "status": "DRAFT",
    "contentVersion": 1,
    "platforms": ["LINKEDIN", "INSTAGRAM"],
    "createdAt": "2026-11-25T11:00:00.000Z"
  }
}
```

---

## 2. List Content
Lists content items. Non-admin employees see only their own drafts; admins see company-wide content.

- **Method**: `GET`
- **Path**: `/api/v1/content`
- **Authorization**: Authenticated
- **Query Parameters**:
  - `status`: Filter by `DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `PUBLISHED`
  - `platform`: Filter by `LINKEDIN`, `INSTAGRAM`, `FACEBOOK`, etc.
  - `page`: Integer (default: 1)
  - `limit`: Integer (default: 20)
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "cnt-101",
        "title": "Architecting Zero-Trust Cloud Networks on Kubernetes",
        "status": "DRAFT",
        "author": { "name": "Alex Vance", "email": "alex.vance@postkaro.com" },
        "platforms": ["LINKEDIN", "INSTAGRAM"]
      }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
  }
}
```

---

## 3. Get Content Item By ID
- **Method**: `GET`
- **Path**: `/api/v1/content/:id`
- **Authorization**: Author or `ADMIN`
- **Response (200 OK)**: Returns complete draft with platform copy and media assets.

---

## 4. Update Draft
- **Method**: `PATCH` (or `PUT`)
- **Path**: `/api/v1/content/:id`
- **Authorization**: Author or `ADMIN` (Blocked if status is `PENDING_REVIEW`)
- **Request Body**: Accepts updated `title`, `brief`, and `platformContents`.

---

## 5. Delete Draft
- **Method**: `DELETE`
- **Path**: `/api/v1/content/:id`
- **Authorization**: Author or `ADMIN`
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Content item deleted successfully."
}
```
