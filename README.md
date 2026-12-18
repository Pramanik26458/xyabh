# MHTECHIN AI Social Media Content Management & Automation Platform

Enterprise AI-powered Social Media Content Management, Multi-Platform Publishing, and Automated Review Dashboard for MHTECHIN.

---

## 1. Project Title & Overview

The **MHTECHIN AI Social Media Content Management & Automation Platform** is an enterprise-grade web application engineered to centralize, streamline, and scale social media content creation, multi-platform adaptation, editorial review, and automated publishing across 6 digital channels: LinkedIn, Instagram, Facebook, YouTube, Email Newsletters, and Website Technical Articles.

---

## 2. Business Problem

Enterprise engineering and marketing teams face significant hurdles when producing consistent, high-impact content:
- **Fragmentation**: Creating separate posts across LinkedIn, Instagram, Facebook, and Newsletters leads to disjointed messaging and duplicated effort.
- **Editorial Compliance**: Without strict review gates, draft content can be inadvertently published to public channels without administrative approval.
- **Context Loss**: Reviewers lack clear version history, revision diffs, and constructive feedback loops.
- **API Key Leakage**: Storing multiple third-party social credentials across team members poses severe security risks.

---

## 3. Project Objectives

- **Unified Authoring**: Enable creators to craft a single master topic and generate optimized copy for all target networks simultaneously.
- **AI-Accelerated Ideation**: Integrate Groq LLMs and Tavily live search to research industry trends and draft SEO-optimized copy in seconds.
- **Editorial Governance**: Enforce an approval gate where only designated administrators can approve and publish content.
- **Secure Buffer Distribution**: Centralize multi-channel publishing through the Buffer GraphQL API without distributing raw social tokens.
- **Enterprise Security**: Enforce corporate domain gating (`@mhtechin.com`), two-step OTP verification, and JWT session rotation.

---

## 4. Main Application Capabilities

- **AI Content Studio**: Real-time generation, tone selection, hashtag ideation, and live Tavily search citations.
- **Multi-Platform Adaptation**: Live character limit enforcement, tailored tone, and media attachment for 6 major platforms.
- **Media CDN Management**: Streaming image and video uploads directly to Cloudinary CDN with metadata persistence.
- **Editorial Review Queue**: Concurrency-protected approval, rejection with constructive feedback, and immutable audit history.
- **Buffer Social Publishing**: Immediate dispatch (`shareNow`) or timed release (`customScheduled`) to verified social channels.
- **User & Role Administration**: Employee directory, role promotion/demotion (`EMPLOYEE` vs `ADMIN`), and last-admin protection.
- **In-App Persistent Notifications**: Real-time event notifications for submissions, review decisions, and publishing status.

---

## 5. User Roles & Permissions

| Role | Permissions & Responsibilities |
|---|---|
| **`EMPLOYEE`** | Creates drafts in Content Studio, generates AI copy, uploads media, manages personal drafts, submits content for review, and revises rejected content. Cannot view other users' private drafts or execute approvals/publishing. |
| **`ADMIN`** | All employee capabilities plus: inspects company-wide review queue, approves or rejects submissions with feedback, executes Buffer publishing, manages employee roles, and activates/deactivates accounts. |

---

## 6. Complete Application Workflow

```mermaid
flowchart TD
    A["Employee Login (@mhtechin.com + OTP)"] --> B["Content Studio (/studio)"]
    B --> C["Generate AI Copy (Groq + Tavily)"]
    C --> D["Attach Media (Cloudinary CDN)"]
    D --> E["Save as DRAFT"]
    E --> F["Submit for Review (/content/:id/submit)"]
    F --> G["Admin Review Queue (/admin-review)"]
    G --> H{"Admin Decision"}
    H -- "Rejection + Feedback" --> I["Returned to Author (DRAFT)"]
    I --> B
    H -- "Approval (expectedVersion)" --> J["APPROVED Status"]
    J --> K["Buffer Social Publishing (/buffer/publish)"]
    K --> L["Published to Instagram / Facebook / Socials"]
```

---

## 7. Technology Stack

### Frontend
- **Framework**: React 18 (Functional components with hooks)
- **Tooling**: Vite 5
- **Routing**: React Router DOM 6
- **State Management**: Zustand 5
- **Styling**: Tailwind CSS 3, PostCSS, Lucide React icons
- **HTTP Client**: Axios with request/response interceptors

### Backend
- **Runtime**: Node.js (v18+) with TypeScript 5.6
- **Web Framework**: Express 4.21
- **Database & ORM**: PostgreSQL 14+ with Prisma ORM 5.22
- **Validation**: Zod 3.23
- **Security & Logging**: Helmet, CORS with credential guards, Pino structured logging
- **AI & Search**: LangChain Groq SDK (`@langchain/groq`), Tavily Search API
- **Media**: Cloudinary v2 SDK, Multer
- **Publishing**: Buffer GraphQL API

---

## 8. High-Level Architecture Diagram

```mermaid
graph LR
    subgraph Client ["Client (React 18 + Vite)"]
        SPA["Single Page Application"]
        Store["Zustand Stores"]
        SPA --> Store
    end

    subgraph Server ["API Server (Express + TypeScript)"]
        API["REST API (/api/v1)"]
        Auth["JWT / RBAC Middleware"]
        Val["Zod Validation"]
        API --> Auth --> Val
    end

    subgraph Storage ["Database & Storage"]
        Prisma["Prisma ORM"]
        PG[("PostgreSQL")]
        Prisma --> PG
    end

    subgraph Cloud ["External Cloud Services"]
        Groq["Groq Cloud LLM"]
        Tavily["Tavily Web Search"]
        Cloudinary["Cloudinary CDN"]
        Buffer["Buffer GraphQL"]
    end

    Store --> API
    Val --> Prisma
    Val --> Groq
    Val --> Tavily
    Val --> Cloudinary
    Val --> Buffer
```

---

## 9. Project Directory Structure

```text
MHTECHIN/
├── frontend/                     # React 18 + Vite SPA client
│   ├── public/                   # Static assets
│   ├── src/                      # Components, layouts, pages, routes, store, services
│   ├── .env.example              # Frontend environment template
│   ├── package.json              # Frontend dependencies & scripts
│   └── vite.config.js            # Vite build configuration
│
├── backend/                      # Express + TypeScript REST API
│   ├── prisma/                   # PostgreSQL schema and migration scripts
│   ├── scripts/                  # Operations & admin provisioning scripts
│   ├── src/                      # Config, middleware, domain modules, server bootstrap
│   ├── tests/                    # Integration and unit test suites
│   ├── .env.example              # Backend environment template
│   ├── package.json              # Backend dependencies & scripts
│   └── tsconfig.json             # TypeScript compiler settings
│
├── docs/                         # Comprehensive modular documentation
│   ├── architecture/             # System overview, ADRs, data flow, security
│   ├── frontend/                 # Frontend subsystems, auth, studio, state, routing
│   ├── backend/                  # Backend lifecycle, middleware, error handling, logging
│   ├── modules/                  # Detailed documentation for all 9 domain modules
│   ├── database/                 # Relational design, schema reference, ERDs, operations
│   ├── integrations/             # External service guides (Groq, Buffer, Cloudinary, etc.)
│   ├── api/                      # REST API endpoint reference by domain
│   ├── deployment/               # Local setup, environment reference, Docker, production checklist
│   ├── testing/                  # Testing strategy, unit, integration, database tests
│   └── quality-assurance/        # Feature audits, verification reports, roadmaps
│
├── .gitignore                    # Root gitignore protecting all secrets and artifacts
└── README.md                     # Master documentation index
```

---

## 10. Documentation Directory Index

### 10.1 Microsoft Word (.docx) Enterprise Documentation Suite

Complete, professionally formatted enterprise Word documents with executive headers, styled tables, code shading, and callouts:

| Doc ID | Document Title | File Location |
|---|---|---|
| **DOC-00** | Project Overview & Business Requirements | [docs/00-Project-Overview.docx](docs/00-Project-Overview.docx) |
| **DOC-01** | System Architecture & Technical Specifications | [docs/01-System-Architecture.docx](docs/01-System-Architecture.docx) |
| **DOC-02** | Frontend Subsystems & Client Architecture | [docs/02-Frontend-Documentation.docx](docs/02-Frontend-Documentation.docx) |
| **DOC-03** | Backend Architecture & REST API Service Guide | [docs/03-Backend-Documentation.docx](docs/03-Backend-Documentation.docx) |
| **DOC-04** | Authentication & User Role Administration | [docs/04-Authentication-and-User-Management.docx](docs/04-Authentication-and-User-Management.docx) |
| **DOC-05** | Content Management & Multi-Platform Authoring | [docs/05-Content-Management.docx](docs/05-Content-Management.docx) |
| **DOC-06** | AI Content Studio & Web Research Integration | [docs/06-AI-Content-Generation.docx](docs/06-AI-Content-Generation.docx) |
| **DOC-07** | Editorial Review & Approval Workflow | [docs/07-Approval-Workflow.docx](docs/07-Approval-Workflow.docx) |
| **DOC-08** | In-App Notification Subsystem | [docs/08-Notifications-Subsystem.docx](docs/08-Notifications-Subsystem.docx) |
| **DOC-09** | Media Management & Cloudinary CDN Integration | [docs/09-Media-Management.docx](docs/09-Media-Management.docx) |
| **DOC-10** | Social Media Publishing & Buffer Integration | [docs/10-Publishing-and-Buffer.docx](docs/10-Publishing-and-Buffer.docx) |
| **DOC-11** | Analytics Engine & Performance Tracking | [docs/11-Analytics-and-Reporting.docx](docs/11-Analytics-and-Reporting.docx) |
| **DOC-12** | PostgreSQL Database & Prisma Schema Reference | [docs/12-Database-Documentation.docx](docs/12-Database-Documentation.docx) |
| **DOC-13** | Complete REST API Endpoint Reference | [docs/13-API-Reference.docx](docs/13-API-Reference.docx) |
| **DOC-14** | External Cloud Integrations & SDKs | [docs/14-External-Integrations.docx](docs/14-External-Integrations.docx) |
| **DOC-15** | Deployment, DevOps & Production Guide | [docs/15-Deployment-Guide.docx](docs/15-Deployment-Guide.docx) |
| **DOC-16** | Testing Strategy & Quality Assurance Audit | [docs/16-Testing-and-QA.docx](docs/16-Testing-and-QA.docx) |

---

### 10.2 Modular Developer Markdown Guides

Explore the comprehensive modular documentation:

### System & Architecture
- [System Overview](docs/architecture/system-overview.md)
- [Architecture Decisions (ADRs)](docs/architecture/architecture-decisions.md)
- [Application Data Flow](docs/architecture/application-data-flow.md)
- [Security Architecture](docs/architecture/security-architecture.md)

### Frontend Documentation
- [Frontend Overview](docs/frontend/README.md)
- [Authentication & Session Flow](docs/frontend/authentication.md)
- [Content Studio](docs/frontend/content-studio.md)
- [Admin Review & Publishing](docs/frontend/admin-dashboard.md)
- [State Management (Zustand)](docs/frontend/state-management.md)
- [Routing & Protected Guards](docs/frontend/routing.md)
- [UI Components & Design Tokens](docs/frontend/ui-components.md)

### Backend Documentation
- [Backend Overview](docs/backend/README.md)
- [Project Structure & Patterns](docs/backend/project-structure.md)
- [Application Lifecycle & Startup](docs/backend/application-lifecycle.md)
- [Middleware Architecture](docs/backend/middleware.md)
- [Request Validation (Zod)](docs/backend/validation.md)
- [Error Handling & API Envelopes](docs/backend/error-handling.md)
- [Structured Logging (Pino)](docs/backend/logging.md)
- [Security Hardening](docs/backend/security.md)

### Domain Modules
- [Modules Overview](docs/modules/README.md)
- [Authentication Module](docs/modules/authentication/README.md)
- [User & Role Management](docs/modules/user-management/README.md)
- [Content Management](docs/modules/content-management/README.md)
- [Approval Workflow](docs/modules/approval-workflow/README.md)
- [Media Management](docs/modules/media-management/README.md)
- [AI Content Generation](docs/modules/ai-content-generation/README.md)
- [Notifications Subsystem](docs/modules/notifications/README.md)
- [Publishing & Buffer](docs/modules/publishing/README.md)
- [Analytics & Reporting (Planned)](docs/modules/analytics/README.md)

### Database Documentation
- [Database Overview](docs/database/README.md)
- [Database Design Principles](docs/database/database-design.md)
- [Schema & Field Reference](docs/database/schema-reference.md)
- [Entity-Relationship Diagrams (ERD)](docs/database/entity-relationships.md)
- [Migrations History](docs/database/migrations.md)
- [Database Operations & Maintenance](docs/database/database-operations.md)

### API References
- [API Index](docs/api/README.md)
- [Authentication API](docs/api/authentication-api.md)
- [User & Employee API](docs/api/user-api.md)
- [Content API](docs/api/content-api.md)
- [Approval API](docs/api/approval-api.md)
- [Media API](docs/api/media-api.md)
- [AI Studio API](docs/api/ai-api.md)
- [Notification API](docs/api/notification-api.md)
- [Publishing API](docs/api/publishing-api.md)
- [Administration API](docs/api/admin-api.md)

### External Integrations
- [Integrations Index](docs/integrations/README.md)
- [Groq Cloud LLM](docs/integrations/groq.md)
- [LangChain](docs/integrations/langchain.md)
- [Tavily AI Search](docs/integrations/tavily.md)
- [Cloudinary Media CDN](docs/integrations/cloudinary.md)
- [Buffer Publishing](docs/integrations/buffer.md)
- [LinkedIn Integration](docs/integrations/linkedin.md)
- [Instagram Integration](docs/integrations/instagram.md)
- [Facebook Integration](docs/integrations/facebook.md)
- [YouTube Integration](docs/integrations/youtube.md)
- [Email Provider (SMTP)](docs/integrations/email-provider.md)
- [Redis & BullMQ (Scaffolded)](docs/integrations/redis-bullmq.md)

### Deployment & Testing
- [Deployment Guide](docs/deployment/README.md)
- [Local Developer Setup](docs/deployment/local-development.md)
- [Environment Variables Reference](docs/deployment/environment-variables.md)
- [Production Checklist](docs/deployment/production-checklist.md)
- [Troubleshooting Guide](docs/deployment/troubleshooting.md)
- [Testing Strategy & Test Suites](docs/testing/README.md)
- [Quality Assurance & Audits](docs/quality-assurance/README.md)

---

## 11. Quick Start Guide

### Prerequisites
- Node.js `v18.0.0+`
- PostgreSQL running locally on `localhost:5432`

### Terminal 1: Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Configure DATABASE_URL in .env
npx prisma migrate deploy
npx prisma generate
npm run admin:bootstrap
npm run dev
```

### Terminal 2: Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000` and sign in with `admin@mhtechin.com` / `MHTECHIN_Admin_2026!Secure`.

---

## 12. Verification & Build Commands

```bash
# Verify Frontend Production Build
cd frontend && npm run build

# Verify Backend TypeScript Compilation
cd backend && npm run build

# Verify Prisma Database Schema
cd backend && npx prisma validate

# Run Backend Integration Tests
cd backend && npm test -- tests/integration/ai.test.ts
cd backend && npm test -- tests/integration/content.test.ts
```

---

## 13. Security Overview

- **Corporate Email Enforced**: Only `@mhtechin.com` email addresses are permitted.
- **Two-Step OTP Verification**: 6-digit cryptographic verification code sent on every login.
- **Dual-Token System**: Short-lived 15m access token in memory/localStorage + 7d refresh token in `HttpOnly` cookie.
- **Role-Based Guards**: Express RBAC middleware preventing unauthorized privilege escalation.
- **Last-Admin Safeguard**: System prevents demoting or deactivating the last active administrator.
- **Prompt Injection Defense**: Sanitizer strips jailbreak attempts and role override tokens.

---

## 14. License & Proprietary Notice

Proprietary and confidential software property of **MHTECHIN**. All rights reserved.
