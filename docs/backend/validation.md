# Request Validation & Schemas (Zod)

All incoming HTTP requests to the backend are validated using **Zod (3.23)** schemas before reaching controller logic.

---

## 1. Validation Middleware Pattern

The `validateRequest` middleware validates request segments (`body`, `query`, `params`) against schemas:

```typescript
export const validateRequest = (schema: AnyZodObject | ZodEffects<AnyZodObject>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      // Replace with sanitized/transformed output
      req.body = parsed.body ?? req.body;
      req.query = parsed.query ?? req.query;
      req.params = parsed.params ?? req.params;
      return next();
    } catch (err: any) {
      if (err instanceof ZodError) {
        return res.status(422).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request payload or parameters.',
            details: err.flatten().fieldErrors,
          },
        });
      }
      return next(err);
    }
  };
};
```

---

## 2. Core Validation Schemas by Module

### 2.1 Auth Module (`auth.schema.ts`)
- **`registerSchema`**:
  - `email`: Must be a valid email ending with `@postkaro.com`.
  - `password`: Minimum 8 characters, at least 1 uppercase, 1 lowercase, 1 number, 1 special character.
  - `name`: String, minimum 2 characters.
- **`loginSchema`**:
  - `email`: Non-empty valid email.
  - `password`: Non-empty string.
- **`verifyEmailSchema`**:
  - `email`: Valid email.
  - `otp`: Exactly 6 numeric digits (`/^\d{6}$/`).

### 2.2 Content Module (`content.schema.ts`)
- **`createContentSchema`**:
  - `title`: String, 3 to 200 characters.
  - `platforms`: Array of `PlatformType` enums (at least 1 platform required).
  - `platformContents`: Dictionary of platform copy conforming to per-platform character limits.
- **`submitContentSchema`**:
  - Requires non-empty title and valid platform content before submission is accepted.
- **`approveContentSchema`**:
  - `expectedVersion`: Positive integer matching the current `contentVersion` to prevent version collision.
- **`rejectContentSchema`**:
  - `reason`: String, 3 to 1,000 characters (mandatory constructive feedback).

### 2.3 AI Module (`ai.schema.ts`)
- **`generateContentSchema`**:
  - `topic`: String, 3 to 500 characters.
  - `tone`: Enum (`professional`, `casual`, `technical`, `promotional`, `thought_leadership`).
  - `platforms`: Array of target platforms.
  - `includeResearch`: Boolean flag.
