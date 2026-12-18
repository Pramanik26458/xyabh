# Testing Strategy & Verification Standards

The MHTECHIN testing architecture balances fast feedback cycles with rigorous regression protection.

---

## 1. The Testing Pyramid

```
       /\
      /  \     End-to-End & Live Integration Tests (Real PostgreSQL & Buffer GraphQL)
     /----\    
    /      \   Fast Integration Tests (Jest + Supertest with In-Memory Mock Prisma)
   /--------\  
  /          \ Unit Tests (Zod Schemas, Prompt Sanitizer, Password Utilities)
 /------------\
```

---

## 2. Differentiating Mocked vs Real Integration Tests

The test suite in `backend/tests/integration/` is deliberately divided into two categories:

### 2.1 Fast Mocked Integration Tests (CI-Ready)
Use `backend/tests/helpers/mockPrisma.ts` to mock database reads and writes in memory. These tests execute in sub-second time without requiring an external PostgreSQL instance:
- `ai.test.ts` (20 tests - AI production readiness, prompt injection, failure handling)
- `content.test.ts` (14 tests - Draft CRUD, ownership guards, platform copy)
- `approval-and-reviews.test.ts` (23 tests - Review queue, version locking, rejection feedback)
- `media.test.ts` (MIME validation, size limits)
- `buffer.test.ts` (GraphQL payload formatting, channel mapping)

### 2.2 Real PostgreSQL Integration Tests
Connect to a live PostgreSQL instance defined in `DATABASE_URL` to test real foreign keys, constraints, transactions, and migration status:
- `company-auth-otp.test.ts` (Company email domain verification, real OTP hashing, live activity logs)
- `real-postgres.test.ts` (Database transaction rollback and cascade behavior)
- `notifications-read-all.test.ts` (Live count queries and batch updates)

---

## 3. Test Execution Commands

```bash
cd backend

# Run all test suites
npm test

# Run specific suite
npm test -- tests/integration/ai.test.ts
npm test -- tests/integration/content.test.ts

# Run with coverage report
npm run test:coverage
```
