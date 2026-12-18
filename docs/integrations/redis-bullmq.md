# Redis & BullMQ Background Queue Integration (Scaffolded)

This document describes the role of Redis and BullMQ in background scheduling and asynchronous task dispatch.

---

## 1. Integration Status
- **Environment Support**: `REDIS_URL` configured in `backend/.env`.
- **Status**: **Scaffolded / In Roadmap**
- **Current Operational Mode**: Immediate publishing and scheduled releases are currently dispatched directly through Buffer's scheduling engine (`mode: 'customScheduled'`), reducing local queue maintenance overhead.

---

## 2. Planned Capabilities

1. **Self-Hosted Periodic Publishing Poller**:
   - Polling PostgreSQL for `PublishingJob` records where `status = SCHEDULED` and `scheduledFor <= NOW()`.
2. **Exponential Backoff Retries**:
   - Retrying transient network failures up to `maxRetries` (3 attempts).
3. **Media Transcoding Pipeline**:
   - Asynchronous thumbnail extraction and video transcoding queues.
