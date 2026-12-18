# Integration Testing Guide

Integration tests verify multi-layer collaboration across routes, middleware, controllers, services, and database clients.

---

## 1. Test Harness Setup

Integration tests utilize **Jest 29**, **ts-jest**, and **Supertest 7**:
```typescript
import request from 'supertest';
import { createApp } from '../../src/app';

const app = createApp();

describe('Content Management Module Integration Tests', () => {
  it('should allow employee to create a draft with multiple platforms', async () => {
    const res = await request(app)
      .post('/api/v1/content')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        title: 'Zero-Trust Architecture',
        platforms: ['LINKEDIN'],
        platformContents: { LINKEDIN: { caption: 'Valid post copy...' } }
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });
});
```

---

## 2. Key Verified Integration Suites

1. **`ai.test.ts` (20 Tests Passed)**:
   - Request-size ceiling enforcement (100KB body limit).
   - Rate limiting enforcement (HTTP 429).
   - Strict Zod parsing on model outputs.
   - Partial failure reporting for multi-platform batches.
   - Prompt injection defense.
   - Administrative action refusal in AI chat.
2. **`content.test.ts` (14 Tests Passed)**:
   - Multi-platform draft creation.
   - Ownership isolation (preventing non-authors from viewing/editing private drafts).
   - Platform enum validation.
   - Soft-delete verification.
3. **`approval-and-reviews.test.ts` (22 Tests Passed)**:
   - Editorial review lifecycle.
   - Concurrency version verification (`expectedVersion`).
   - Rejection reason length constraints.
   - Author notification dispatch.
