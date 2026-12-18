# 01 — Full-Stack Frontend & Backend Architecture

**Project:** MHTECHIN AI Social Media Content Management & Automation Platform  
**Date:** November 2026  
**Status:** Completed & Operational  

---

## 1. System Overview

The MHTECHIN platform is an integrated, enterprise-grade multi-platform social media publishing and workflow orchestration system. The frontend and backend communicate over HTTP/REST and Server-Sent Events, backed by PostgreSQL 18, Cloudinary media storage, Groq LLM inference, Tavily search research, and Buffer GraphQL publishing.

```
+-----------------------------------------------------------------------+
|                           CLIENT (BROWSER)                            |
|  React 18 + Vite + Tailwind CSS + Lucide Icons + Zustand Store        |
+-----------------------------------+-----------------------------------+
                                    |
                                    | HTTPS / REST (JSON + JWT)
                                    v
+-----------------------------------------------------------------------+
|                           NODE.JS / EXPRESS                           |
|  TypeScript 5 + Prisma ORM + Express Middleware (Auth, RBAC, Logs)   |
+---+-------------------+-------------------+-------------------+-------+
    |                   |                   |                   |
    v                   v                   v                   v
+------------+   +------------+      +------------+      +------------+
| PostgreSQL |   | Cloudinary |      |   Groq &   |      |   Buffer   |
|     18     |   |   Media    |      |   Tavily   |      |  GraphQL   |
|  Database  |   |    CDN     |      | AI Engines |      |   Engine   |
+------------+   +------------+      +------------+      +------------+
```

---

## 2. Directory Structure & Boundary Separation

```
Frontend/
├── backend/                         # Express / TypeScript Server
│   ├── prisma/                      # Schema, migrations & client
│   │   ├── schema.prisma            # Models: User, Content, Platform, Media, Buffer
│   │   └── migrations/              # PostgreSQL schema migrations
│   ├── src/
│   │   ├── config/                  # DB, env, logger, rate-limiters
│   │   ├── middleware/              # JWT auth, RBAC, error handlers
│   │   ├── modules/                 # Modular domain architecture
│   │   │   ├── auth/                # Login, refresh, password reset, bootstrap
│   │   │   ├── content/             # Draft, update, versioning, soft-delete
│   │   │   ├── review/              # Review queue, snapshots, approve/reject
│   │   │   ├── media/               # Cloudinary upload stream, asset catalog
│   │   │   ├── ai/                  # Groq & Tavily prompt orchestration
│   │   │   ├── publishing/          # Buffer GraphQL client & publishing service
│   │   │   └── notifications/       # User in-app notifications
│   │   └── routes.ts                # Consolidated /api/v1 router
│   └── tests/                       # Jest test suites (unit & integration)
│
├── src/                             # React Client Application
│   ├── components/                  # Reusable UI widgets & modals
│   │   ├── common/                  # ProtectedRoute, Header, Sidebar, MediaUploader, PublishModal
│   │   └── ui/                      # Button, Card, Badge, Modal, Input
│   ├── pages/                       # Route views
│   │   ├── LoginPage.jsx            # Authentication view with demo shortcuts
│   │   ├── DashboardPage.jsx        # Real DB metric KPI dashboard
│   │   ├── ContentStudioPage.jsx    # Authoring studio with Groq/Tavily AI assist
│   │   ├── MyContentPage.jsx        # Repository with publishing dialog
│   │   ├── AdminReviewPage.jsx      # Governance review gate
│   │   └── AnalyticsPage.jsx        # Performance analytics
│   ├── routes/                      # React Router v6 setup with RBAC guards
│   ├── services/                    # Centralized API adapters
│   │   ├── apiClient.js             # Axios client with auto-refresh queue
│   │   ├── authApi.js               # Auth endpoints
│   │   ├── contentApi.js            # Content & publishing endpoints
│   │   ├── mediaApi.js              # Media upload & list endpoints
│   │   ├── aiApi.js                 # AI generation & research endpoints
│   │   └── notificationApi.js       # In-app notifications
│   └── store/                       # Zustand reactive stores
│       ├── authStore.js             # User session, JWT tokens, RBAC state
│       └── contentStore.js          # Synchronized database content cache
```

---

## 3. Communication Patterns & Data Flow

1. **Authentication:** Bearer token transmitted in HTTP `Authorization: Bearer <accessToken>` header.
2. **Auto-Refresh Interceptor:** When an access token expires (401 response), `apiClient.js` queues concurrent requests, calls `/api/v1/auth/refresh` using the stored refresh token, updates state, and replays failed calls without user disruption.
3. **Session Expiry Broadcast:** If the refresh token is invalid or expired, a custom event `mhtechin:session_expired` triggers a global clean logout and redirects to `/login`.
4. **Publishing Execution:** The publishing workflow is executed synchronously from the Admin interface to Buffer's public GraphQL API, persisting `PublishingJob` and `PlatformContent` statuses in PostgreSQL.
