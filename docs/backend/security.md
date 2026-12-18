# Backend Security Implementation

This document details the concrete security controls implemented in the backend application code.

---

## 1. Network & Transport Security

- **Helmet Security Headers**: Injected globally via `helmet()` in `app.ts`. Disables MIME-type sniffing, mitigates clickjacking, and enforces strict transport security.
- **Strict CORS Policy**: Whitelists specific authorized origins (`http://localhost:3000`, `http://localhost:5173`, `env.FRONTEND_URL`). Wildcard reflection is explicitly disallowed when `credentials: true` is enabled.
- **Request Size Boundaries**:
  - Global payload ceiling: 10MB (`express.json({ limit: '10mb' })`).
  - Media upload ceiling: 15MB for images, 100MB for videos (`multer`).
  - AI prompt ceiling: 100KB enforced via `checkPayloadSize(100 * 1024)`.

---

## 2. Cryptographic Security

- **Password Hashing**: Bcrypt (`bcryptjs`) with a salt work factor of 12 rounds. Passwords are never stored in plaintext.
- **OTP Hashing**: 6-digit login verification OTPs are hashed using SHA-256 before storage in `email_verification_tokens`. The raw OTP is sent only via email and never retained in memory or logs.
- **Token Signature**: Access and refresh tokens are signed with HMAC SHA-256 (`HS256`) using independent, high-entropy secrets (`JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`).
- **Credential Encryption**: Connected social account access tokens are encrypted in PostgreSQL using AES-256 via `CREDENTIAL_ENCRYPTION_KEY`.

---

## 3. Authorization & Multi-Tenancy Defense

### 3.1 Content Ownership Verification
Employees can only access, edit, or delete their own drafts:
```typescript
if (user.role !== Role.ADMIN && contentItem.authorId !== user.id) {
  throw new AppError('Forbidden: You do not have permission to access this content draft.', 403, 'FORBIDDEN');
}
```

### 3.2 Immutability during Review
When content is in `PENDING_REVIEW` status, employee modification or deletion is blocked:
```typescript
if (contentItem.status === ContentStatus.PENDING_REVIEW) {
  throw new AppError('Cannot modify content while it is pending administrative review.', 400, 'CONTENT_LOCKED_PENDING_REVIEW');
}
```

### 3.3 Concurrency & Collision Protection
Admins approving content must submit `expectedVersion`. If an author resubmits revisions concurrently, `contentVersion` increments, causing the approval to fail with HTTP 409 `VERSION_CONFLICT` rather than approving outdated copy.
