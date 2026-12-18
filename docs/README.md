# MHTECHIN Platform - Master Documentation Hub

Welcome to the comprehensive documentation hub for the **MHTECHIN AI Social Media Content Management & Automation Platform**.

This documentation is available in two complementary formats:
1. **Executive Microsoft Word Documents (`.docx`)**: Complete, enterprise-styled reports formatted with executive headers, styled tables, code callouts, and confidentiality markers.
2. **Modular Developer Markdown Guides (`.md`)**: Granular, cross-referenced Markdown files organized by architectural layers, frontend subsystems, backend services, domain modules, database schemas, and REST APIs.

---

## 1. Enterprise Microsoft Word (.docx) Documentation Suite

| Document | Title | File Path |
|---|---|---|
| **DOC-00** | Project Overview & Business Requirements | [docs/00-Project-Overview.docx](00-Project-Overview.docx) |
| **DOC-01** | System Architecture & Technical Specifications | [docs/01-System-Architecture.docx](01-System-Architecture.docx) |
| **DOC-02** | Frontend Subsystems & Client Architecture | [docs/02-Frontend-Documentation.docx](02-Frontend-Documentation.docx) |
| **DOC-03** | Backend Architecture & REST API Service Guide | [docs/03-Backend-Documentation.docx](03-Backend-Documentation.docx) |
| **DOC-04** | Authentication & User Role Administration | [docs/04-Authentication-and-User-Management.docx](04-Authentication-and-User-Management.docx) |
| **DOC-05** | Content Management & Multi-Platform Authoring | [docs/05-Content-Management.docx](05-Content-Management.docx) |
| **DOC-06** | AI Content Studio & Web Research Integration | [docs/06-AI-Content-Generation.docx](06-AI-Content-Generation.docx) |
| **DOC-07** | Editorial Review & Approval Workflow | [docs/07-Approval-Workflow.docx](07-Approval-Workflow.docx) |
| **DOC-08** | In-App Notification Subsystem | [docs/08-Notifications-Subsystem.docx](08-Notifications-Subsystem.docx) |
| **DOC-09** | Media Management & Cloudinary CDN Integration | [docs/09-Media-Management.docx](09-Media-Management.docx) |
| **DOC-10** | Social Media Publishing & Buffer Integration | [docs/10-Publishing-and-Buffer.docx](10-Publishing-and-Buffer.docx) |
| **DOC-11** | Analytics Engine & Performance Tracking | [docs/11-Analytics-and-Reporting.docx](11-Analytics-and-Reporting.docx) |
| **DOC-12** | PostgreSQL Database & Prisma Schema Reference | [docs/12-Database-Documentation.docx](12-Database-Documentation.docx) |
| **DOC-13** | Complete REST API Endpoint Reference | [docs/13-API-Reference.docx](13-API-Reference.docx) |
| **DOC-14** | External Cloud Integrations & SDKs | [docs/14-External-Integrations.docx](14-External-Integrations.docx) |
| **DOC-15** | Deployment, DevOps & Production Guide | [docs/15-Deployment-Guide.docx](15-Deployment-Guide.docx) |
| **DOC-16** | Testing Strategy & Quality Assurance Audit | [docs/16-Testing-and-QA.docx](16-Testing-and-QA.docx) |

---

## 2. Modular Developer Markdown Documentation

### 2.1 System Architecture
- [System Overview](architecture/system-overview.md)
- [Architecture Decisions (ADRs)](architecture/architecture-decisions.md)
- [Application Data Flow](architecture/application-data-flow.md)
- [Security Architecture](architecture/security-architecture.md)

### 2.2 Frontend Subsystems
- [Frontend Overview](frontend/README.md)
- [Authentication](frontend/authentication.md)
- [Employee Dashboard](frontend/employee-dashboard.md)
- [Content Studio](frontend/content-studio.md)
- [Trend Discovery](frontend/trend-discovery.md)
- [My Content Repository](frontend/my-content.md)
- [Admin Review Queue](frontend/admin-dashboard.md)
- [Employee Management](frontend/employee-management.md)
- [AI Assistant](frontend/ai-assistant.md)
- [In-App Notifications](frontend/notifications.md)
- [Publishing Interface](frontend/publishing-interface.md)
- [State Management (Zustand)](frontend/state-management.md)
- [API Services & Client](frontend/api-services.md)
- [Routing & Protected Guards](frontend/routing.md)
- [UI Components & Design System](frontend/ui-components.md)

### 2.3 Backend Architecture
- [Backend Overview](backend/README.md)
- [Project Structure & Patterns](backend/project-structure.md)
- [Application Lifecycle](backend/application-lifecycle.md)
- [Middleware](backend/middleware.md)
- [Request Validation (Zod)](backend/validation.md)
- [Error Handling](backend/error-handling.md)
- [Structured Logging (Pino)](backend/logging.md)
- [Security Hardening](backend/security.md)

### 2.4 Domain Modules
- [Modules Overview](modules/README.md)
- [Authentication](modules/authentication/README.md)
- [User & Role Management](modules/user-management/README.md)
- [Content Management](modules/content-management/README.md)
- [Approval Workflow](modules/approval-workflow/README.md)
- [Media Management](modules/media-management/README.md)
- [AI Content Generation](modules/ai-content-generation/README.md)
- [Notifications](modules/notifications/README.md)
- [Publishing & Buffer](modules/publishing/README.md)
- [Analytics (Planned)](modules/analytics/README.md)

### 2.5 Database & Prisma
- [Database Overview](database/README.md)
- [Database Design Principles](database/database-design.md)
- [Schema & Field Reference](database/schema-reference.md)
- [Entity-Relationship Diagrams (ERD)](database/entity-relationships.md)
- [Migrations History](database/migrations.md)
- [Database Operations](database/database-operations.md)

### 2.6 REST API Specifications
- [API Standards & Envelopes](api/README.md)
- [Authentication API](api/authentication-api.md)
- [User & Employee API](api/user-api.md)
- [Admin API](api/admin-api.md)
- [Content API](api/content-api.md)
- [Approval API](api/approval-api.md)
- [Media API](api/media-api.md)
- [AI Studio API](api/ai-api.md)
- [Notification API](api/notification-api.md)
- [Publishing API](api/publishing-api.md)

### 2.7 External Integrations
- [Integrations Overview](integrations/README.md)
- [Groq Cloud LLM](integrations/groq.md)
- [LangChain](integrations/langchain.md)
- [Tavily Search](integrations/tavily.md)
- [Cloudinary Media CDN](integrations/cloudinary.md)
- [Buffer Publishing](integrations/buffer.md)
- [LinkedIn](integrations/linkedin.md)
- [Instagram](integrations/instagram.md)
- [Facebook](integrations/facebook.md)
- [YouTube](integrations/youtube.md)
- [Email Provider (SMTP)](integrations/email-provider.md)
- [Redis & BullMQ](integrations/redis-bullmq.md)

### 2.8 Deployment & Operations
- [Deployment Overview](deployment/README.md)
- [Local Developer Setup](deployment/local-development.md)
- [Environment Variables](deployment/environment-variables.md)
- [Production Checklist](deployment/production-checklist.md)
- [Troubleshooting](deployment/troubleshooting.md)

### 2.9 Testing & Quality Assurance
- [Testing Strategy](testing/README.md)
- [Implementation Status](quality-assurance/implementation-status.md)
- [Verification Report](quality-assurance/verification-report.md)
- [Known Limitations](quality-assurance/known-limitations.md)
- [Future Roadmap](quality-assurance/future-roadmap.md)
- [Documentation Completion Report](quality-assurance/documentation-completion-report.md)
