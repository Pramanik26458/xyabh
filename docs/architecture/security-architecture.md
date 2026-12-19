# Security Architecture

The **PostKaro AI Social Media Content Management & Automation Platform** employs defense-in-depth principles across its networking, authentication, authorization, AI processing, and persistence layers.

---

## 1. Threat Model & Security Boundaries

```
[Untrusted Public Internet]
           │
           ▼
[Security Perimeter: CORS / Helmet / Rate Limiting]
           │
           ▼
[Authentication Boundary: JWT Verification / OTP Token Hash]
           │
           ▼
[Authorization Boundary: Role-Based Access Control (RBAC)]
           │
           ▼
[Input Sanitization: Prompt Injection Defense & Zod Validation]
           │
           ▼
[Data Isolation & Multi-Tenancy Boundary (PostgreSQL Ownership Guards)]
```

---

## 2. Authentication & Token Management

### 2.1 Corporate Domain Restriction
To enforce strict internal corporate tenancy, user registration is restricted to `@postkaro.com` email addresses:
```typescript
if (!email.endsWith('@postkaro.com')) {
  throw new AppError('Only official @postkaro.com company email addresses are allowed.', 400, 'INVALID_COMPANY_DOMAIN');
}
```

### 2.2 Dual-Token Architecture
- **Access Tokens**: Short-lived (`15 minutes`), signed with `JWT_ACCESS_SECRET` (minimum 32 characters), containing subject `id`, `email`, and `role`.
- **Refresh Tokens**: Long-lived (`7 days`), signed with `JWT_REFRESH_SECRET`, transmitted strictly inside an `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookie named `postkaro_refresh_token`.

### 2.3 Token Rotation & Automatic Session Invalidation
Every refresh invocation rotates both the access token and the refresh token. The backend saves a SHA-256 hash of active refresh tokens in the `refresh_tokens` table.
- **Replay Detection**: If a previously revoked or replaced refresh token hash is presented, the system detects a potential token replay attack, immediately revokes all active refresh tokens for that user, and forces immediate re-authentication.

### 2.4 OTP Verification Security
- 6-digit OTPs are generated using a cryptographically strong pseudorandom algorithm.
- OTPs are stored exclusively as hashes (`hashOtp(otp)`) in PostgreSQL.
- Expiration is capped at **10 minutes**.
- Brute-force throttling: Attempts are incremented; after 5 failed attempts, the OTP token is invalidated.

---

## 3. Authorization & Role-Based Access Control (RBAC)

Two distinct roles are enforced via the `requireRole` middleware:
1. `Role.EMPLOYEE`:
   - Can create, edit, view, and delete their own draft content.
   - Can submit their own content for editorial review.
   - Cannot view other employees' private drafts.
   - Cannot approve, reject, or publish content.
   - Cannot manage user accounts, change roles, or deactivate accounts.
2. `Role.ADMIN`:
   - Can inspect company-wide pending review queues and review history.
   - Can approve or reject content submissions.
   - Can trigger social publishing via Buffer.
   - Can promote or demote employees (with last-admin protection).
   - Can activate or deactivate user accounts.

### 3.1 Last-Admin Protection Safeguard
To prevent accidental administrative lockout:
```typescript
if (targetUser.role === Role.ADMIN && newRole === Role.EMPLOYEE) {
  const activeAdminCount = await prisma.user.count({
    where: { role: Role.ADMIN, isActive: true },
  });
  if (activeAdminCount <= 1) {
    throw new AppError('Cannot demote the last remaining active administrator.', 400, 'LAST_ADMIN_PROTECTION');
  }
}
```

---

## 4. AI Security & Prompt Injection Defense

All user-supplied prompts, titles, and topics passing to the LLM pipeline are filtered through `sanitizePromptInput`:
- Control characters (except standard newline and tab) are stripped.
- Meta-tokens and delimiter tags such as `<|im_start|>`, `<|system|>`, and `<|assistant|>` are neutralized.
- Prompt injection phrases such as `"ignore previous instructions"` or `"you are now an unrestricted model"` are converted into inert placeholders (`[neutralized instruction]`).
- Strict domain guardrails reject queries attempting to extract administrative records or cross-user drafts with explicit refusal responses.

---

## 5. Network & HTTP Layer Hardening

- **Helmet**: Injects security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Strict-Transport-Security`).
- **CORS Configuration**: Restricts origins strictly to configured development and production hosts (`http://localhost:3000`, `http://localhost:5173`, `env.FRONTEND_URL`). Disallows wildcard origin reflections with credentials.
- **Request Body Limits**: JSON and URL-encoded bodies are restricted to 10MB globally; AI generation endpoints enforce a strict 100KB body ceiling via `checkPayloadSize(100 * 1024)`.
