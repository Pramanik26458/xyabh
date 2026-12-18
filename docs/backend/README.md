# Backend Subsystem Documentation

This directory provides developer guides for the Node.js, Express, and TypeScript backend architecture.

---

## Documents Directory

| Document | Key Topics |
|---|---|
| [Project Structure](project-structure.md) | Modular monolith organization, file conventions, controller-service-repository patterns, and folder boundaries. |
| [Application Lifecycle](application-lifecycle.md) | Express initialization (`createApp`), environment validation, database connection, middleware pipelines, and graceful shutdown. |
| [Middleware](middleware.md) | JWT authentication, RBAC authorization, rate limiting, request size limits, and cookie parsing. |
| [Validation](validation.md) | Zod schema validation middleware, request sanitization, and structured validation error responses (HTTP 422). |
| [Error Handling](error-handling.md) | Custom `AppError` class, centralized error handling middleware, status code conventions, and production safety. |
| [Logging](logging.md) | Pino structured JSON logging, Pino-HTTP request tracing, log level configurations, and privacy filtering. |
| [Security Hardening](security.md) | CORS policy, Helmet security headers, cookie encryption, token revocation, and prompt injection defense. |
