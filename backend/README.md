# PostKaro Enterprise Content Management Backend

The backend for the **PostKaro AI Social Media Content Management & Automation Platform** is a high-performance REST API built with Node.js, Express, TypeScript, and Prisma ORM on PostgreSQL.

---

## 1. Technologies & Architecture

- **Runtime**: Node.js (v18+) with TypeScript 5.6
- **Web Framework**: Express 4.21
- **Database & ORM**: PostgreSQL 14+ managed through Prisma 5.22
- **Authentication**: JWT (jsonwebtoken), bcryptjs password hashing, crypto-secure OTP tokens
- **Validation**: Zod schema validation middleware
- **Security & Logging**: Helmet, CORS with credential validation, Pino structured logging
- **AI Integration**: LangChain Groq SDK (`@langchain/groq`), Tavily search client
- **Media CDN**: Cloudinary v2 SDK with streaming Multer memory storage
- **Publishing**: Buffer GraphQL API client
- **Testing**: Jest 29, ts-jest, Supertest

---

## 2. Directory Structure

```text
backend/
├── prisma/
│   ├── migrations/               # PostgreSQL schema migrations
│   └── schema.prisma             # Domain data models & enums
├── scripts/
│   └── bootstrap-admin.ts        # One-time root admin CLI provisioning
├── src/
│   ├── config/                   # System configurations
│   │   ├── cloudinary.ts         # Cloudinary CDN credentials & upload helpers
│   │   ├── constants.ts          # Enums, limits, platform configurations
│   │   ├── database.ts           # PrismaClient singleton instance
│   │   ├── env.ts                # Zod-validated environment configuration
│   │   └── logger.ts             # Pino logger setup
│   ├── middleware/               # Express middleware functions
│   │   ├── auth.middleware.ts    # JWT token verification
│   │   ├── error.middleware.ts   # Centralized error handler
│   │   ├── rate-limit.middleware.ts # In-memory rate limiting
│   │   ├── rbac.middleware.ts    # Role-based access guards (EMPLOYEE vs ADMIN)
│   │   └── validation.middleware.ts # Zod schema request validation
│   ├── modules/                  # Feature domain modules
│   │   ├── ai/                   # Groq & Tavily AI generation service
│   │   ├── auth/                 # Corporate registration, login, OTP, JWT refresh
│   │   ├── content/              # Content lifecycle, drafts, submission, review
│   │   ├── email/                # Nodemailer SMTP OTP delivery
│   │   ├── media/                # Asset upload & Cloudinary integration
│   │   ├── notifications/        # In-app notifications
│   │   ├── publishing/           # Buffer GraphQL publishing integration
│   │   └── users/                # Employee management, roles, and status
│   ├── utils/                    # Utility helpers (password, token, response)
│   ├── app.ts                    # Express app initialization (createApp)
│   └── server.ts                 # HTTP server bootstrap
├── tests/                        # Integration and unit test suites
│   ├── helpers/mockPrisma.ts     # In-memory mock Prisma client
│   └── integration/              # Real and mocked integration tests
├── .env                          # Server environment secrets (ignored by git)
├── .env.example                  # Environment variable template
├── jest.config.js                # Test runner configuration
├── package.json                  # Dependencies & scripts
└── tsconfig.json                 # TypeScript compiler configuration
```

---

## 3. Local Development & Setup

### Prerequisites
- Node.js `v18.0.0` or higher
- PostgreSQL running on `localhost:5432`

### Installation
```bash
cd backend
npm install
```

### Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Ensure `DATABASE_URL` is configured for your local PostgreSQL database:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/postkaro_cms?schema=public"
```

### Database Initialization
```bash
# Validate schema
npx prisma validate

# Apply migrations
npx prisma migrate status
npx prisma migrate deploy

# Generate client
npx prisma generate

# Provision Root Admin (Optional)
npm run admin:bootstrap
```

### Running the Server
```bash
# Development server with hot reload (tsx)
npm run dev

# Compile TypeScript
npm run build

# Start production server
npm run start
```
The server will start on `http://localhost:5000`. Health check endpoint: `GET /api/v1/health`.

### Running Tests
```bash
# Run all tests
npm test

# Run a specific test suite
npm test -- tests/integration/ai.test.ts
npm test -- tests/integration/content.test.ts
npm test -- tests/integration/company-auth-otp.test.ts
```

---

## 4. Key Documentation References

For detailed backend guides:
- [Backend Architecture & Structure](../docs/backend/README.md)
- [Application Lifecycle & Startup](../docs/backend/application-lifecycle.md)
- [Middleware & Security](../docs/backend/middleware.md)
- [Error Handling & API Formats](../docs/backend/error-handling.md)
- [Prisma & Database Schema](../docs/database/README.md)
- [REST API Reference](../docs/api/README.md)
