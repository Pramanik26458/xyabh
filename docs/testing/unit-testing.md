# Unit Testing Guide

Unit tests verify discrete, side-effect-free utility functions and validation schemas.

---

## 1. Key Unit Test Areas

### 1.1 Password Hashing & Verification (`src/utils/password.ts`)
- Verifies that `hashPassword` produces a salted bcrypt string with work factor 12.
- Verifies that `comparePassword` correctly validates matched credentials and rejects invalid passwords.

### 1.2 JWT Signing & Parsing (`src/utils/token.ts`)
- Verifies access token payload structure (`sub`, `email`, `role`).
- Verifies expiration and signature rejection when tampered secret keys are presented.

### 1.3 Prompt Injection Sanitization (`src/modules/ai/ai.service.ts`)
- Verifies that `sanitizePromptInput` strips control characters, `<|im_start|>` meta-tags, and injection instructions (`"ignore previous instructions"`).

### 1.4 Zod Schema Validation
- Tests `registerSchema`, `loginSchema`, `createContentSchema`, and `platformContentOutputSchema` against boundary values (empty strings, short passwords, invalid emails, negative numbers).
