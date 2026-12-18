# 05 — Authentication & Authorization Audit

**Project:** MHTECHIN AI Social Media Content Management & Automation Platform  
**Date:** November 2026  

---

## 1. Access Control Enforcement Matrix

| Endpoint | Method | Required Role | Employee Access | Admin Access | Backend Guard |
|---|---|---|---|---|---|
| `/api/v1/auth/login` | POST | Public | Granted (200) | Granted (200) | Rate limited |
| `/api/v1/content` | GET | Authenticated | Scoped to own items | View all | `authenticateJWT` |
| `/api/v1/content` | POST | Authenticated | Granted (201) | Granted (201) | `authenticateJWT` |
| `/api/v1/content/pending` | GET | ADMIN | Forbidden (403) | Granted (200) | `requireRole(Role.ADMIN)` |
| `/api/v1/content/:id/approve` | POST | ADMIN | Forbidden (403) | Granted (200) | `requireRole(Role.ADMIN)` |
| `/api/v1/content/:id/reject` | POST | ADMIN | Forbidden (403) | Granted (200) | `requireRole(Role.ADMIN)` |
| `/api/v1/publishing/buffer/verify` | GET | ADMIN | Forbidden (403) | Granted (200) | `requireRole(Role.ADMIN)` |
| `/api/v1/publishing/buffer/publish` | POST | ADMIN | Forbidden (403) | Granted (200) | `requireRole(Role.ADMIN)` |

---

## 2. Refresh Token Rotation & Session Protection

- **Cookie Security:** Refresh token cookie set with `HttpOnly`, `SameSite=Lax`, and 7-day expiration.
- **Race Condition Prevention:** Client-side token queue prevents multiple simultaneous refresh calls during page transitions.
- **Revocation:** Logout revokes the token record in PostgreSQL, preventing token reuse.
