# Database Testing & Mock Prisma Patterns

This document explains the database testing strategy, contrasting `mockPrisma.ts` with real PostgreSQL execution.

---

## 1. In-Memory Mock Prisma (`backend/tests/helpers/mockPrisma.ts`)

To enable fast CI test runs without requiring a live PostgreSQL instance, `mockPrisma.ts` provides an in-memory replica of Prisma models:
- Maintains arrays: `users`, `contentItems`, `platformContents`, `mediaAssets`, `notifications`, `contentReviews`.
- Emulates CRUD operations: `findMany`, `findUnique`, `create`, `update`, `delete`, `count`.
- Simulates foreign key resolution and includes.

---

## 2. Real PostgreSQL Integration Testing

For tests that explicitly verify relational constraints and database triggers:
```bash
# Requires local PostgreSQL on port 5432:
npm test -- tests/integration/company-auth-otp.test.ts
npm test -- tests/integration/real-postgres.test.ts
```

### Pre-Test Live Check
Real database tests execute a live check in `beforeAll`:
```typescript
beforeAll(async () => {
  await prisma.$queryRaw`SELECT 1 as live_check`;
});
```
If PostgreSQL is unreachable, the test fails immediately with an informative connection error rather than executing with stale assumptions.
