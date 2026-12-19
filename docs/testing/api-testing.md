# API Contract Testing (Supertest)

API contract testing verifies that HTTP responses conform to expected status codes, JSON envelopes, and security headers.

---

## 1. Testing Patterns

### 1.1 Status Code & Envelope Verification
```typescript
const res = await request(app)
  .get('/api/v1/content')
  .set('Authorization', `Bearer ${token}`);

expect(res.status).toBe(200);
expect(res.body).toHaveProperty('success', true);
expect(res.body).toHaveProperty('data');
expect(Array.isArray(res.body.data.items)).toBe(true);
```

### 1.2 Cookie Inspection (Refresh Token)
```typescript
const loginRes = await request(app)
  .post('/api/v1/auth/verify-otp')
  .send({ email, otp });

const cookies = loginRes.headers['set-cookie'];
expect(cookies).toBeDefined();
expect(cookies[0]).toContain('postkaro_refresh_token');
expect(cookies[0]).toContain('HttpOnly');
```

### 1.3 Validation Error Schema (422)
```typescript
const res = await request(app)
  .post('/api/v1/content')
  .set('Authorization', `Bearer ${token}`)
  .send({ title: '' }); // Invalid short title

expect(res.status).toBe(422);
expect(res.body.success).toBe(false);
expect(res.body.error.code).toBe('VALIDATION_ERROR');
expect(res.body.error.details).toHaveProperty('title');
```
