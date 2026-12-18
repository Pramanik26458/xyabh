# MHTECHIN System Architecture Documentation

Welcome to the Architectural Documentation for the **MHTECHIN AI Social Media Content Management & Automation Platform**.

This directory documents the structural foundations, architectural decision records (ADRs), end-to-end data pipelines, and security mechanisms governing the system.

---

## Architecture Documents Index

| Document | Purpose & Key Topics |
|---|---|
| [System Overview](system-overview.md) | High-level distributed system topology, decoupled Frontend/Backend boundaries, microservices vs modular monolith rationale, third-party boundary mappings (Groq, Buffer, Cloudinary, Tavily, PostgreSQL). |
| [Architecture Decisions (ADRs)](architecture-decisions.md) | Architectural Decision Records explaining the technical rationale for selecting PostgreSQL over MongoDB, Prisma ORM, Zustand, Groq Llama/DeepSeek, HttpOnly cookie authentication, and decoupling root folders. |
| [Application Data Flow](application-data-flow.md) | Sequence diagrams and data pipelines detailing user authentication, AI-driven content generation, media CDN uploads, multi-stage approval workflows, and Buffer scheduling. |
| [Security Architecture](security-architecture.md) | In-depth threat modeling, CORS boundaries, JWT token rotation, cryptographic hashing (bcrypt/SHA-256), prompt injection sanitization, last-admin protection, and role-based access control (RBAC). |

---

## Architectural Principles

1. **Decoupled Root-Level Isolation**: The frontend client and backend API operate in separate root-level directories (`frontend/` and `backend/`), ensuring distinct dependency trees, separate Docker/CI configurations, and isolated runtime lifecycles.
2. **Modular Monolith Backend**: Domain modules (`auth`, `users`, `content`, `media`, `ai`, `publishing`, `notifications`, `email`) are packaged as autonomous modules under `backend/src/modules/` with strict controller-service-repository layered boundaries.
3. **Optimistic Concurrency & Auditability**: Content transitions maintain version counters (`contentVersion`), immutable review snapshots in JSON format, and append-only activity audit logging.
4. **Security by Design**: Principle of least privilege enforced through Express RBAC middleware, company email domain restriction (`@mhtechin.com`), and two-step verification for sensitive operations.
