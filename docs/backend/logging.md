# Structured Logging & Diagnostics

The backend utilizes **Pino (9.5)** and **Pino-HTTP (10.3)** to provide high-performance, structured JSON logging.

---

## 1. Logger Configuration (`backend/src/config/logger.ts`)

- **Transport**: Outputs structured JSON lines suitable for production log aggregation (Datadog, CloudWatch, Grafana Loki).
- **Log Levels**:
  - `fatal`: Catastrophic process failure requiring immediate restart.
  - `error`: Uncaught exceptions, failed external integrations, database connection drops.
  - `warn`: Rate limit hits, missing non-critical configuration, SMTP connection fallbacks.
  - `info`: Server startup, admin role promotions, content approvals, Buffer post dispatches.
  - `debug`: Detailed query tracing (disabled in production).

---

## 2. Request Logging & Correlation

The `pino-http` middleware automatically decorates incoming requests:
```json
{
  "level": 30,
  "time": 1732514400000,
  "pid": 1234,
  "hostname": "mhtechin-prod-01",
  "req": {
    "id": "req-1a2b3c",
    "method": "POST",
    "url": "/api/v1/content/101/submit",
    "headers": {
      "host": "api.mhtechin.com",
      "user-agent": "Mozilla/5.0..."
    },
    "remoteAddress": "127.0.0.1"
  },
  "res": {
    "statusCode": 200
  },
  "responseTime": 42,
  "msg": "request completed"
}
```

### Health Check Filtering
To prevent log noise and disk exhaustion from container orchestrator probes, requests to `/healthz` and `/api/v1/health` are excluded from auto-logging:
```typescript
autoLogging: {
  ignore: (req) => req.url === '/healthz' || req.url === '/api/v1/health',
}
```

---

## 3. Privacy & Secret Redaction

The logger strictly avoids outputting sensitive payload data:
- Passwords and OTP hashes are never logged.
- `Authorization` headers and `set-cookie` tokens are sanitized.
- Environment variable inspection in tests and scripts never prints raw credentials.
