# MHTECHIN REST API Documentation

This directory provides comprehensive, endpoint-level API specifications for all modules in the MHTECHIN platform.

---

## 1. Global API Standards

- **Base URL**: `http://localhost:5000/api/v1` (or `https://<domain>/api/v1` in production)
- **Protocol**: HTTP/1.1 over TLS (HTTPS required in production)
- **Content-Type**: `application/json` (or `multipart/form-data` for media uploads)
- **Authentication**:
  - Access Token: Transmitted via HTTP `Authorization` header as `Bearer <token>`
  - Refresh Token: Transmitted via HttpOnly cookie `mhtechin_refresh_token` with `withCredentials: true`
- **Response Format**:
  - Success: `{ "success": true, "data": { ... }, "message": "..." }`
  - Error: `{ "success": false, "error": { "code": "...", "message": "...", "details": { ... } } }`

---

## 2. API Endpoints Directory

| API Reference | Module Path | Access Level | Description |
|---|---|---|---|
| [Authentication API](authentication-api.md) | `/api/v1/auth` | Public / Authenticated | Registration, login, OTP verification, token refresh, logout. |
| [User & Employee API](user-api.md) | `/api/v1/users` | `ADMIN` only | User listing, direct provisioning, profile inspection. |
| [Admin API](admin-api.md) | `/api/v1/users` & `/api/v1/admin` | `ADMIN` only | Role modification (promote/demote), account activation/deactivation. |
| [Content API](content-api.md) | `/api/v1/content` | Authenticated | Draft creation, listing, updating, soft deletion, and submission. |
| [Approval API](approval-api.md) | `/api/v1/content` | `ADMIN` / Author | Pending review queue, approval with concurrency locking, rejection, review history. |
| [Media API](media-api.md) | `/api/v1/media` | Authenticated | File upload to Cloudinary CDN, asset listing, deletion. |
| [AI Studio API](ai-api.md) | `/api/v1/ai` | Authenticated | Multi-platform generation, rewriting, hashtags, live search research, AI chat. |
| [Notification API](notification-api.md) | `/api/v1/notifications`| Authenticated | In-app alerts, unread counters, mark as read, bulk clear. |
| [Publishing API](publishing-api.md) | `/api/v1/buffer` | `ADMIN` only | Buffer connection verification, channel discovery, social publishing. |
