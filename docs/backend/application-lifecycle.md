# Backend Application Lifecycle & Server Bootstrap

This document details the startup sequence, middleware mounting order, and shutdown procedures of the Express server.

---

## 1. Startup Sequence

The backend startup sequence is divided between `app.ts` (application factory) and `server.ts` (HTTP listener).

```mermaid
sequenceDiagram
    autonumber
    participant Env as config/env.ts
    participant DB as config/database.ts
    participant App as app.ts (createApp)
    participant Server as server.ts

    Server->>Env: Load & Validate Environment Variables (Zod)
    alt Invalid Environment Variables
        Env-->>Server: Throw Exception & Halt Process
    end
    Server->>DB: Instantiate PrismaClient Singleton
    Server->>App: Invoke createApp()
    App->>App: Mount Helmet & CORS Middleware
    App->>App: Mount Body Parsers (express.json, urlencoded, cookieParser)
    App->>App: Mount Pino-HTTP Request Logger
    App->>App: Register Health Check (/healthz, /api/v1/health)
    App->>App: Mount Module Routes (/api/v1/auth, /content, /ai, etc.)
    App->>App: Mount 404 Handler & Global errorHandler
    Server->>Server: server.listen(PORT) -> Listening on Port 5000
```

---

## 2. Express Middleware Pipeline Order

Every incoming HTTP request traverses the middleware pipeline in a deterministic sequence:

1. **Security Headers**: `helmet()` sets standard secure HTTP headers.
2. **CORS**: Validates incoming origin against `allowedOrigins` (`localhost:3000`, `localhost:5173`, `env.FRONTEND_URL`) and enables credentials.
3. **Parsers**:
   - `express.json({ limit: '10mb' })`
   - `express.urlencoded({ extended: true, limit: '10mb' })`
   - `cookieParser()`
4. **Logging**: `pinoHttp({ logger })` automatically logs request latency, method, status code, and IP (silent during unit tests).
5. **Route Endpoints**: Module routes with route-specific authentication, role verification, and payload size checks.
6. **404 Route Not Found**: Catches unmapped paths and returns standardized `ROUTE_NOT_FOUND` JSON.
7. **Global Error Handler**: `errorHandler` formats all uncaught errors into clean JSON.

---

## 3. Graceful Shutdown

In `server.ts`, process signals (`SIGTERM`, `SIGINT`) trigger a graceful teardown:
1. Stops accepting new incoming connections.
2. Waits for active in-flight requests to complete.
3. Disconnects Prisma client pool (`await prisma.$disconnect()`).
4. Flushes Pino logger logs.
5. Exits process with code 0.
