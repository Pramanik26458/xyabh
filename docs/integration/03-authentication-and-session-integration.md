# 03 — Authentication & Session Integration

**Project:** PostKaro AI Social Media Content Management & Automation Platform  
**Date:** November 2026  
**Status:** Implemented & Verified  

---

## 1. Authentication Architecture

The platform enforces strict JSON Web Token (JWT) stateless authentication with stateful, revocable refresh tokens persisted in PostgreSQL (`refresh_tokens` table).

- **Access Token:** Short-lived (15 minutes), signed using `JWT_ACCESS_SECRET` (HMAC SHA-256), contains `sub` (userId), `email`, and `role` (`ADMIN` | `EMPLOYEE`).
- **Refresh Token:** Long-lived (7 days), cryptographically secure random token, signed with `JWT_REFRESH_SECRET`, hashed with SHA-256 before storage in database.

---

## 2. Seeded Accounts & Credentials

For production and staging verification, two pre-configured accounts exist:

| Role | Email | Password | Access Capabilities |
|---|---|---|---|
| **Root Administrator** | `admin@postkaro.com` | `PostKaro_Admin_2026!Secure` | Full administrative access: Review gate, Buffer publishing, channel verification, user management. |
| **Default Employee** | `alex@postkaro.com` | `PostKaro_Employee_2026!Secure` | Authoring access: Content creation, draft saving, AI generation, review submission. |

*Quick login buttons are available on the `/login` screen in development/staging mode.*

---

## 3. Token Lifecycle & Queue Management

The frontend client in `src/services/apiClient.js` implements a bulletproof concurrent token refresh algorithm:

1. When any request receives an HTTP 401:
   - If a token refresh is already pending, subsequent requests are placed into a promise queue.
   - If no refresh is active, the refresh process starts using the stored `refreshToken`.
2. On successful refresh:
   - The new `accessToken` is stored in `localStorage` and the `authStore`.
   - All queued requests are replayed with the new token.
3. On refresh failure (e.g., token expired or revoked):
   - The queue is rejected.
   - All stored tokens and user objects are purged from `localStorage`.
   - A `postkaro:session_expired` window event is emitted.
   - The user is redirected to `/login` with an informative banner.

---

## 4. Frontend Route & RBAC Guards

Two core route guard components protect the frontend application:

1. `<ProtectedRoute>`:
   - Verifies whether `token` and `user` exist in `authStore`.
   - If not authenticated, redirects to `/login` preserving the current URL location for post-login return.
2. `<AdminRoute>`:
   - Extends `<ProtectedRoute>` by checking `user.role === 'ADMIN'`.
   - If an employee attempts to access admin routes (e.g., `/admin-review`), they are redirected to `/dashboard` with an access denied warning.
