# Testing & Quality Assurance Documentation

This directory details the automated testing pyramid, test suites, integration test patterns, and test execution commands for the MHTECHIN platform.

---

## Documents Directory

| Document | Key Topics |
|---|---|
| [Testing Strategy](testing-strategy.md) | Testing pyramid overview, mocked vs real PostgreSQL test suites, test isolation, and coverage benchmarks. |
| [Unit Testing](unit-testing.md) | Unit testing utilities, password hashing, token validation, prompt injection sanitization, and Zod schemas. |
| [Integration Testing](integration-testing.md) | Jest + Supertest integration suites for authentication, content lifecycle, editorial reviews, AI readiness, and Buffer. |
| [Database Testing](database-testing.md) | Mock Prisma client (`mockPrisma.ts`) versus live PostgreSQL integration tests (`real-postgres.test.ts`). |
| [API Testing](api-testing.md) | Supertest HTTP contract verification, status code checks, header inspection, and cookie validation. |
