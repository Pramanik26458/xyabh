# System Overview

The **PostKaro AI Social Media Content Management & Automation Platform** is an enterprise-grade platform engineered to streamline the creation, refinement, review, and publishing of social media content across 6 major digital platforms: LinkedIn, Instagram, Facebook, YouTube, Email Newsletters, and Website Newsletters.

---

## 1. High-Level System Architecture

The architecture consists of a client single-page application (SPA), a central modular backend API, a PostgreSQL relational database, and an ecosystem of external AI and social publishing providers.

```mermaid
graph TB
    subgraph ClientLayer ["Client Layer (Port 3000 / 5173)"]
        UI["React 18 SPA (Vite)"]
        Zustand["Zustand State Stores"]
        Axios["Axios Interceptor Client"]
        UI --> Zustand
        Zustand --> Axios
    end

    subgraph SecurityBoundary ["Network & Security Boundary"]
        CORS["CORS Middleware (Allowed Origins)"]
        Helmet["Helmet Security Headers"]
        RateLimiter["In-Memory Rate Limiting"]
    end

    subgraph APILayer ["Backend API Layer (Express + TypeScript - Port 5000)"]
        App["Express Application (createApp)"]
        AuthMid["JWT & RBAC Middleware"]
        ValMid["Zod Request Validation"]

        subgraph Modules ["Domain Modules"]
            AuthMod["Auth & OTP Module"]
            UserMod["User & RBAC Module"]
            ContentMod["Content Management Module"]
            MediaMod["Media CDN Module"]
            AIMod["AI Studio Module"]
            PublishMod["Buffer Publishing Module"]
            NotifMod["Notification Module"]
            EmailMod["Email & SMTP Module"]
        end
    end

    subgraph DataLayer ["Data & Storage Layer"]
        Prisma["Prisma ORM 5.22"]
        PG[("PostgreSQL 14+ (postkaro_cms)")]
        Prisma --> PG
    end

    subgraph ExternalProviders ["External Service Ecosystem"]
        Groq["Groq Cloud API (LLMs)"]
        Tavily["Tavily Search API (Research)"]
        Cloudinary["Cloudinary CDN (Media)"]
        Buffer["Buffer GraphQL API (Publishing)"]
        SMTP["SMTP Provider (OTP Emails)"]
    end

    Axios --> SecurityBoundary
    SecurityBoundary --> App
    App --> AuthMid
    AuthMid --> ValMid
    ValMid --> Modules

    Modules --> Prisma
    AIMod --> Groq
    AIMod --> Tavily
    MediaMod --> Cloudinary
    PublishMod --> Buffer
    EmailMod --> SMTP
```

---

## 2. Core Architecture Characteristics

### 2.1 Decoupled Frontend and Backend
- **Root-level segregation**: `frontend/` and `backend/` reside at the root level of the repository.
- **Independent builds**: The frontend compiles via `vite build` to static HTML/JS/CSS; the backend compiles via `tsc` to CommonJS Node.js scripts in `dist/src/`.
- **Zero cross-importation**: The frontend communicates strictly over HTTP/JSON (`/api/v1/*`) and transmits authentication credentials using Bearer tokens and HttpOnly cookies.

### 2.2 Modular Monolith Design Pattern
Rather than premature microservices, the backend employs a modular monolith pattern:
- **High cohesion**: Each module in `backend/src/modules/` owns its routes, controllers, services, schemas, and types.
- **Controlled coupling**: Modules interact through direct TypeScript service interfaces or database transactions via the singleton `prisma` client.
- **Migration pathway**: Any module (such as the AI generation or publishing queue) can be split into an independent microservice or serverless worker with minimal interface refactoring.

### 2.3 Resilient Integration Gateway
All third-party external integrations (Groq, Tavily, Cloudinary, Buffer, SMTP) are encapsulated behind custom client wrappers:
- **Timeout governance**: Buffer calls time out at 15s; AI generation calls time out at 30s.
- **Deterministic fallback mode**: When external API keys are omitted in development, graceful offline fallbacks activate without crashing the server.
- **Strict schema validation**: Incoming and outgoing payloads are validated with Zod schemas to ensure malformed responses from third-party APIs never corrupt database records.
