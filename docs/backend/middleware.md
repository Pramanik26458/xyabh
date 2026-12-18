# Backend Middleware Architecture

The backend utilizes modular middleware functions to enforce authentication, authorization, rate limiting, request validation, and payload restrictions.

---

## 1. Middleware Inventory

| Middleware | File | Purpose |
|---|---|---|
| `authenticateJWT` | `middleware/auth.middleware.ts` | Extracts Bearer token from `Authorization` header, verifies JWT signature, queries user active status, attaches `req.user`. |
| `requireRole` | `middleware/rbac.middleware.ts` | Role guard ensuring authenticated user possesses required `Role` (`EMPLOYEE` or `ADMIN`). |
| `validateRequest` | `middleware/validation.middleware.ts` | Validates `req.body`, `req.query`, and `req.params` against a Zod schema. |
| `checkPayloadSize` | `middleware/validation.middleware.ts` | Rejects oversized payloads exceeding specified byte limits (e.g., 100KB on AI generation routes). |
| `aiGeneralRateLimiter` | `middleware/rate-limit.middleware.ts` | Restricts AI generation calls per IP/user to prevent provider quota exhaustion. |
| `errorHandler` | `middleware/error.middleware.ts` | Global exception catch-all returning standardized error responses. |

---

## 2. Authentication Middleware (`authenticateJWT`)

- **Token Extraction**: Inspects `req.headers.authorization` for `Bearer <token>`.
- **Validation**: Verifies signature with `JWT_ACCESS_SECRET`.
- **Account Verification**: Checks whether `req.user.isActive === true`. Deactivated accounts immediately receive HTTP 403 `ACCOUNT_DEACTIVATED`.
- **Context Injection**: Sets `req.user = { id, email, role, name }` for downstream controllers.

---

## 3. Role-Based Access Control (`requireRole`)

Factory function that restricts access to specified roles:
```typescript
export const requireRole = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError('Forbidden: Insufficient privileges to access this resource.', 403, 'FORBIDDEN'));
    }
    next();
  };
};
```
Used on:
- Admin Review Queue: `router.get('/pending', requireRole(Role.ADMIN), ...)`
- User Role Management: `router.patch('/:id/role', requireRole(Role.ADMIN), ...)`
- Social Publishing: `router.post('/publish', requireRole(Role.ADMIN), ...)`

---

## 4. Rate Limiting Middleware (`rate-limit.middleware.ts`)

In-memory sliding-window rate limiter protecting external AI APIs:
- Default threshold: 30 requests per minute per IP.
- Headers returned on limit breach: `Retry-After: 60`, status 429 `TOO_MANY_REQUESTS`.
