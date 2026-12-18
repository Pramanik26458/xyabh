# Database Design Principles & Data Integrity

The **MHTECHIN** database architecture is designed for transactional consistency, auditability, multi-platform content flexibility, and enterprise security.

---

## 1. Core Design Tenets

1. **Transactional Integrity**: Critical domain transitions (e.g., submission, approval, role demotion with last-admin checks) run inside PostgreSQL transactions to prevent partial updates.
2. **Normalized Relations with Multi-Platform Specialization**:
   - `ContentItem` represents the master editorial entity.
   - `PlatformContent` normalizes per-platform copy (LinkedIn, Instagram, Facebook, YouTube, Email, Website) with a composite unique key `@@unique([contentItemId, platform])`.
3. **Immutable Audit History**:
   - `ContentReview` records every state transition with a JSON snapshot of the content at that exact timestamp.
   - `ActivityLog` tracks security actions (logins, role changes, activations).
4. **Soft Deletion with Tombstones**:
   - Content items support soft deletion (`deletedAt: DateTime?`).
   - Query filters explicitly include `where: { deletedAt: null }` for active content while preserving historical links in review logs and publishing jobs.
5. **Secrets Separation**:
   - Social account OAuth tokens are stored in `social_accounts` with AES-256 encryption (`encryptedAccessToken`).
   - User passwords and verification OTPs are stored strictly as cryptographically salted hashes.

---

## 2. Indexing Strategy

To support high-concurrency read queries without table scans:
- `users`: Indexed on `email` (unique) and `role`.
- `content_items`: Composite index on `[status, createdAt]` for fast admin review queue sorting; composite index on `[authorId, status]` for employee dashboard queries; indexed on `deletedAt`.
- `platform_contents`: Indexed on `contentItemId` and `platform`.
- `publishing_jobs`: Composite index on `[status, scheduledFor]` for the publishing scheduler; indexed on `contentItemId`.
- `notifications`: Composite index on `[userId, isRead]` for unread count badge queries.
- `refresh_tokens`: Indexed on `userId` and `tokenHash`.
- `email_verification_tokens`: Indexed on `userId` and `expiresAt`.
