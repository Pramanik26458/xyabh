# 04 — Content & Approval Workflow

**Project:** MHTECHIN AI Social Media Content Management & Automation Platform  
**Date:** November 2026  
**Status:** Implemented & Verified  

---

## 1. Governance Workflow State Machine

The platform enforces a mandatory compliance lifecycle for all social media content:

```
[ DRAFT ] <-------------------+
    |                         |
    | (Submit for Review)     | (Reject with feedback)
    v                         |
[ PENDING_REVIEW ] ----------->
    |
    | (Admin Approve)
    v
[ APPROVED ]
    |
    | (Admin Publish via Buffer)
    v
[ PUBLISHED ]
```

---

## 2. Optimistic Concurrency Control

To prevent race conditions and concurrent overwrite hazards (e.g., an employee editing a draft while an admin is reviewing it):

1. Every `ContentItem` tracks an integer `contentVersion` (default 1).
2. Updates and approval requests must provide an `expectedVersion`.
3. If the database `contentVersion` differs from `expectedVersion`, the backend returns HTTP 409 Conflict: `VERSION_CONFLICT`.
4. The client is notified to refresh the latest state before attempting subsequent actions.

---

## 3. Immutable Review Snapshots

Phase 3.1 established full data integrity for auditing:

- When an item is submitted, approved, or rejected, a `ContentReview` record is created.
- The record stores an immutable JSON snapshot of the full content item, platform copy, and associated media assets at that precise instant.
- Subsequent changes or soft deletions do not alter historical review snapshots.
- Soft-deletion preserves the audit trail in `activity_logs` and `content_reviews`.

---

## 4. Frontend Integration

1. **Content Studio (`/studio`):** Allows employees to author multi-platform copies (LinkedIn, Instagram, Facebook, YouTube), upload media to Cloudinary, and save drafts or submit for review.
2. **My Content (`/content`):** Displays content status badges (`Draft`, `In Review`, `Approved`, `Changes Needed`, `Published`), supports filtering by status and platform, and exposes Buffer publishing for approved posts.
3. **Admin Review (`/admin-review`):** Dedicated admin queue displaying pending submissions, version diffs, platform character counters, and one-click Approve / Reject with mandatory feedback.
