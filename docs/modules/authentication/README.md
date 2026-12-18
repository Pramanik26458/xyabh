# Authentication & Identity Module

The Authentication Module provides identity verification, corporate email domain restriction, two-step OTP verification, and JWT session rotation.

---

## 1. Module Overview
- **Name**: `auth`
- **Location**: `backend/src/modules/auth/`
- **Status**: **Fully Implemented**
- **Business Purpose**: Ensures only verified employees with `@mhtechin.com` addresses access corporate content and enforces 2-step verification for all logins.

---

## 2. Architecture & File Structure

```text
backend/src/modules/auth/
├── auth.controller.ts    # HTTP endpoint handlers
├── auth.routes.ts        # Express route definitions
├── auth.schema.ts        # Zod validation schemas
└── auth.service.ts       # Business logic, OTP, password hashing, JWT generation
```

---

## 3. Endpoints & API Reference

| Method | Path | Role | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Registers employee account with `@mhtechin.com` email. |
| `POST` | `/api/v1/auth/login` | Public | Validates email/password and dispatches 6-digit OTP. |
| `POST` | `/api/v1/auth/verify-otp` | Public | Verifies 6-digit OTP and issues Access Token + Refresh Cookie. |
| `POST` | `/api/v1/auth/resend-otp` | Public | Resends 6-digit OTP code to employee email. |
| `POST` | `/api/v1/auth/refresh` | Public | Rotates refresh token cookie and issues new Access Token. |
| `POST` | `/api/v1/auth/logout` | Authenticated | Revokes refresh token in database and clears cookie. |
| `GET` | `/api/v1/auth/me` | Authenticated | Retrieves current authenticated employee profile. |

---

## 4. Database Models

- **`User`**: Account records, email, bcrypt password hash, role (`EMPLOYEE` / `ADMIN`), `isActive`, `emailVerifiedAt`.
- **`EmailVerificationToken`**: Stores hashed 6-digit OTP, expiration (`10m`), attempt counter.
- **`RefreshToken`**: Stores hashed refresh tokens, revocation timestamps, token replacement history.

---

## 5. Security & Safeguards

- **Domain Restriction**: Enforces `@mhtechin.com` email domain constraint.
- **Password Standards**: Minimum 8 chars with uppercase, lowercase, numeric, and special character requirements.
- **OTP Protection**: Max 5 verification attempts before token invalidation.
- **Token Reuse Detection**: Presentation of a previously rotated refresh token invalidates all sessions for that user.
