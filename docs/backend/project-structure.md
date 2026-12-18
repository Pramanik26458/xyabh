# Backend Project Structure & Design Patterns

The backend implements a **Modular Monolith** architecture pattern in TypeScript, balancing clean domain encapsulation with fast local development.

---

## 1. Directory Layout

```text
backend/src/
├── app.ts                  # Express application factory (createApp)
├── server.ts               # HTTP listener, port binding, and signal handling
│
├── config/                 # System configuration singletons
│   ├── cloudinary.ts       # Cloudinary SDK wrapper
│   ├── constants.ts        # System constants & platform limits
│   ├── database.ts         # PrismaClient singleton instance
│   ├── env.ts              # Zod environment schema & validator
│   └── logger.ts           # Pino logger configuration
│
├── middleware/             # Shared Express middleware
│   ├── auth.middleware.ts  # JWT bearer verification & payload attachment
│   ├── error.middleware.ts # Global exception handler
│   ├── rate-limit.middleware.ts # Rate limiting buckets
│   ├── rbac.middleware.ts  # Role authorization guards
│   └── validation.middleware.ts # Zod schema request validation
│
├── modules/                # Feature domain modules
│   ├── ai/                 # Groq & Tavily AI generation service
│   ├── auth/               # Registration, login, OTP, and token rotation
│   ├── content/            # Content CRUD, submission, and review
│   ├── email/              # SMTP OTP dispatch service
│   ├── media/              # Media upload & CDN streaming
│   ├── notifications/      # In-app notifications
│   ├── publishing/         # Buffer social publishing
│   └── users/              # User management & role administration
│
└── utils/                  # Common helpers
    ├── password.ts         # Bcrypt password hashing & comparison
    ├── response.ts         # AppError class & standardized JSON response helpers
    └── token.ts            # JWT signing & verification helpers
```

---

## 2. Layered Architecture Pattern

Each module under `backend/src/modules/` adheres strictly to a three-tier separation of concerns:

```
[HTTP Request]
       │
       ▼
[Module Route (*.routes.ts)]          <-- Express route definitions & middleware wiring
       │
       ▼
[Module Controller (*.controller.ts)] <-- Parses HTTP params/body, delegates to service, formats response
       │
       ▼
[Module Service (*.service.ts)]       <-- Core business logic, transactions, third-party calls
       │
       ▼
[Prisma ORM / External SDK]           <-- PostgreSQL queries / Cloudinary / Groq / Buffer
```

### Module File Conventions
- `*.routes.ts`: Defines endpoint paths, attaches middleware (`authenticateJWT`, `requireRole`, `validateRequest`), and binds to controller methods.
- `*.controller.ts`: Extracts `req.body`, `req.params`, `req.query`, and `req.user`, invokes the service, and calls `sendSuccess(res, data)`.
- `*.service.ts`: Implements business logic, performs data validation, queries Prisma, and throws typed `AppError` instances on business rule violations.
- `*.schema.ts`: Defines Zod validation schemas for input requests.
- `*.types.ts`: Defines domain interfaces and DTOs.
