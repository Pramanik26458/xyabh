# 10 — Notifications & Background Jobs

**Project:** PostKaro AI Social Media Content Management & Automation Platform  
**Date:** November 2026  

---

## 1. In-App Notification System

- **Table:** `notifications`
- **Supported Events:**
  - `CONTENT_SUBMITTED` — Admin notified when employee submits draft.
  - `CONTENT_APPROVED` — Author notified when content is approved.
  - `CONTENT_REJECTED` — Author notified with mandatory constructive feedback.
  - `CONTENT_PUBLISHED` — Admin & author notified of social platform success.
- **Polling Endpoints:**
  - `GET /api/v1/notifications?limit=8`
  - `GET /api/v1/notifications/unread-count`
  - `PATCH /api/v1/notifications/:id/read`
  - `PATCH /api/v1/notifications/mark-all-read`

---

## 2. Background Jobs Architecture

- **Publishing Records:** Each publication action creates a `publishing_jobs` entry in PostgreSQL.
- **Execution Path:** Synchronous execution against Buffer GraphQL with persistent database job records.
- **Worker Scalability:** Database schema includes `retryCount`, `maxRetries`, and `scheduledFor` to support future standalone Redis/BullMQ worker daemons without schema changes.
