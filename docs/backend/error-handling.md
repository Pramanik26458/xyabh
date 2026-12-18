# Backend Error Handling & Response Standards

The backend implements centralized exception handling and consistent JSON response envelopes across all modules.

---

## 1. Response Envelopes

### 1.1 Success Response Envelope
All successful API responses return status HTTP 200/201 in the following format:
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional descriptive confirmation message"
}
```

### 1.2 Error Response Envelope
All application errors, validation failures, and uncaught exceptions return the following standard format:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE_STRING",
    "message": "Human-readable explanation of error",
    "details": { ... }
  }
}
```

---

## 2. The `AppError` Class (`backend/src/utils/response.ts`)

Custom error class extending standard JavaScript `Error`:
```typescript
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: any;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 500, code = 'INTERNAL_ERROR', details?: any) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
```

---

## 3. Standard HTTP Status Codes & Error Codes

| Status | Code | Typical Cause |
|---|---|---|
| **400** | `BAD_REQUEST` | Malformed parameters, invalid status transitions (e.g. attempting to approve a DRAFT). |
| **401** | `UNAUTHORIZED` | Missing, expired, or invalid JWT access token. |
| **401** | `INVALID_CREDENTIALS` | Incorrect login email or password. |
| **403** | `FORBIDDEN` | Insufficient role (employee accessing admin endpoints), or accessing another user's draft. |
| **403** | `ACCOUNT_DEACTIVATED` | User account has been deactivated by administrator. |
| **404** | `NOT_FOUND` | Content item, media asset, or user ID does not exist in database. |
| **409** | `VERSION_CONFLICT` | Admin approval attempted on an outdated draft version (`expectedVersion` mismatch). |
| **409** | `CONFLICT` | Email already registered or duplicate submission. |
| **413** | `PAYLOAD_TOO_LARGE` | Uploaded file or AI generation payload exceeds configured size ceiling. |
| **422** | `VALIDATION_ERROR` | Request body or query parameters failed Zod schema parsing. |
| **429** | `TOO_MANY_REQUESTS` | Rate limiter threshold exceeded. |
| **502** | `AI_PROVIDER_ERROR` | External Groq or Tavily API returned an unrecoverable upstream error. |
| **504** | `BUFFER_TIMEOUT` | External Buffer GraphQL API call exceeded 15s timeout. |
| **500** | `INTERNAL_SERVER_ERROR` | Unhandled database or system exception. Stack traces omitted in production. |
