# 09 — Known Limitations & Pending Work

**Project:** MHTECHIN AI Social Media Content Management & Automation Platform  
**Date:** November 2026  

---

## 1. Buffer Account Limitations

1. **LinkedIn Channel:** The company's Buffer account currently has no connected LinkedIn profile or company page. Buffer publishing for LinkedIn is disabled, displaying "Not Configured". To enable LinkedIn publishing, the company administrator must connect LinkedIn in the Buffer dashboard or implement direct LinkedIn OAuth 2.0.
2. **YouTube Channel:** Buffer does not support YouTube publishing via standard channels. YouTube video publishing requires implementing a dedicated Google OAuth 2.0 and YouTube Data API v3 integration module.

---

## 2. Background Queue & Worker Daemon

1. **Synchronous Buffer Publishing:** In this phase, publishing requests are executed directly against Buffer's GraphQL API during the admin request lifecycle. This provides immediate, truthful status feedback.
2. **Future Redis/BullMQ Worker:** For large enterprise volume (e.g., thousands of simultaneous posts or complex scheduled retries), deploying a standalone Redis instance with BullMQ workers will decouple the HTTP request from the external API call. The `publishing_jobs` table in PostgreSQL is already fully structured to support worker polling or queue processing.

---

## 3. Webhook Ingestion

1. Buffer currently does not emit webhooks for external post status updates on free/standard plans.
2. Platform-level analytics (impressions, clicks, likes) can be periodically polled via Buffer GraphQL metrics queries in future reporting sprints.
