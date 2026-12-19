# User & Employee API Reference

Base Path: `/api/v1/users` (also mounted on `/api/v1/admin/employees`)

---

## 1. List Users
Retrieves a paginated list of employees with search and role filters.

- **Method**: `GET`
- **Path**: `/api/v1/users`
- **Authorization**: `ADMIN` only
- **Query Parameters**:
  - `page`: Integer (default: 1)
  - `limit`: Integer (default: 20)
  - `search`: String (matches name or email)
  - `role`: Filter by `EMPLOYEE` or `ADMIN`
  - `isActive`: Boolean flag
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "usr-1",
        "name": "Sarah Connor",
        "email": "sarah.connor@postkaro.com",
        "role": "ADMIN",
        "jobTitle": "VP of Engineering",
        "isActive": true,
        "createdAt": "2026-11-20T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 12,
      "totalPages": 1
    }
  }
}
```

---

## 2. Get User By ID
- **Method**: `GET`
- **Path**: `/api/v1/users/:id`
- **Authorization**: `ADMIN` only
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "usr-1",
    "name": "Sarah Connor",
    "email": "sarah.connor@postkaro.com",
    "role": "ADMIN",
    "jobTitle": "VP of Engineering",
    "isActive": true
  }
}
```

---

## 3. Create Employee Directly
- **Method**: `POST`
- **Path**: `/api/v1/users`
- **Authorization**: `ADMIN` only
- **Request Body**:
```json
{
  "name": "David Miller",
  "email": "david.miller@postkaro.com",
  "password": "PostKaro_David2026!",
  "role": "EMPLOYEE",
  "jobTitle": "Cloud Infrastructure Engineer"
}
```
- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "User provisioned successfully.",
  "data": {
    "id": "usr-2",
    "email": "david.miller@postkaro.com",
    "role": "EMPLOYEE"
  }
}
```
