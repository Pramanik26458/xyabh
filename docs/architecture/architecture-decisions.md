# Architectural Decision Records (ADRs)

This document records the foundational architectural decisions made for the **PostKaro AI Social Media Content Management & Automation Platform**.

---

## ADR-001: Relational PostgreSQL with Prisma ORM over MongoDB/NoSQL

### Status: Accepted
### Context
The initial conceptual plan mentioned MongoDB. However, the production system requires strict transactional integrity, role-based relations, audit review histories, foreign key cascades, and complex status constraints across multi-platform contents and publishing jobs.

### Decision
Adopt **PostgreSQL 14+** managed through **Prisma ORM (5.22.0)**.

### Consequences
- **Positive**:
  - ACID guarantees ensure content submissions, approvals, rejections, and version increments execute safely.
  - Foreign key constraints prevent orphaned records when users or content items are deleted.
  - Fully typed TypeScript client generated directly from `schema.prisma`.
  - Immutable migration tracking through `prisma/migrations`.
- **Negative**:
  - Schema modifications require formal SQL migration files rather than ad-hoc document field additions.

---

## ADR-002: Modular Monolith Architecture over Microservices

### Status: Accepted
### Context
A distributed microservices architecture introduces network latency, distributed transaction complexity, complex CI/CD pipelines, and service mesh overhead that exceeds current operational needs.

### Decision
Structure the Express/TypeScript backend as a **Modular Monolith** under `backend/src/modules/`.

### Consequences
- **Positive**:
  - Single deployable unit with sub-second local startup.
  - Fast in-memory service communication with typed contracts.
  - Simplified end-to-end integration testing in Jest without service orchestration tools.
- **Negative**:
  - Code hygiene must be strictly maintained to prevent circular imports between modules.

---

## ADR-003: Zustand for Frontend Client State Management

### Status: Accepted
### Context
React applications requiring complex asynchronous flows (authentication, multi-platform editor tabs, real-time unread notification counters, AI streaming) typically choose between Redux Toolkit, Context API, and Zustand.

### Decision
Utilize **Zustand 5.0+** with dedicated slice stores:
- `authStore`: Authentication status, current user profile, token restoration.
- `contentStore`: Content list, filters, active editing draft, pagination metadata.
- `notificationStore`: Notification list, unread badge counter, optimistic mark-as-read.
- `chatStore`: Conversational AI message history and suggested prompts.
- `themeStore`: Light/dark mode theme persistence.

### Consequences
- **Positive**:
  - Minimal boilerplate compared to Redux (no reducers, dispatchers, or actions).
  - State can be queried or modified outside React components if necessary.
  - Clean selector subscriptions minimize re-rendering overhead.

---

## ADR-004: Dual-Token Authentication with HttpOnly Refresh Cookie

### Status: Accepted
### Context
Storing long-lived JWTs in browser `localStorage` exposes tokens to Cross-Site Scripting (XSS) extraction. Storing access tokens exclusively in memory leads to frequent session drops upon page reload.

### Decision
Implement a hybrid dual-token architecture:
1. **Short-lived Access Token** (`15m`): Stored in `localStorage` for fast Bearer header injection in Axios request interceptors.
2. **Long-lived Refresh Token** (`7d`): Stored in a cryptographically secured, `HttpOnly`, `SameSite=Lax` browser cookie.
3. **Database-backed Refresh Token Rotation**: Each rotation invalidates the prior token and saves a hash of the new token in PostgreSQL. Token reuse triggers instant revocation of all active sessions for that user.

---

## ADR-005: Decoupled Root-Level Directory Restructuring

### Status: Accepted
### Context
The repository previously had the backend nested inside the frontend folder, leading to overlapping `.env` variables, node_modules conflicts, and confusing CI build targets.

### Decision
Reorganize the repository into two independent top-level root folders: `frontend/` and `backend/`. Both maintain independent `package.json`, build scripts, environment files, and test runners.
