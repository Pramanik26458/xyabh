# Known Limitations & Operational Constraints

This document provides transparent, unambiguous documentation of the current platform boundaries and operational prerequisites.

---

## 1. External Third-Party Account Dependencies

1. **Buffer Account Setup**:
   - Publishing to social networks requires an active Buffer subscription with connected Instagram and Facebook accounts.
   - If `BUFFER_API_KEY` is not supplied, the Buffer service enters offline verification mode.
2. **Groq Cloud & Tavily API Keys**:
   - Real LLM generation and live search research require active API keys.
   - Without these keys, the system operates in deterministic offline fallback mode.

---

## 2. Platform-Specific Publishing Constraints

1. **Direct LinkedIn OAuth**:
   - LinkedIn direct publishing via native OAuth2 requires an approved LinkedIn Developer App with the `w_member_social` or `w_organization_social` scope.
   - In the interim, LinkedIn publishing is routed through Buffer channels.
2. **YouTube Video Direct Upload**:
   - The platform generates video titles and markdown descriptions, but direct binary upload to YouTube requires Google Cloud OAuth verification.

---

## 3. Background Job Queue

- **Current Implementation**: Scheduled releases are transmitted to Buffer's scheduling engine (`mode: 'customScheduled'`).
- **Internal Queue**: BullMQ background workers and Redis polling are scaffolded in code but rely on Buffer for production post delivery.
