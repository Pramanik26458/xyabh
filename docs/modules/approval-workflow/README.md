# Approval Workflow Module

The Approval Workflow Module enforces an editorial gate ensuring that no content can be published without administrator review.

---

## 1. Module Overview
- **Name**: `approval-workflow`
- **Location**: Integrated across `backend/src/modules/content/`
- **Status**: **Fully Implemented**
- **Business Purpose**: Prevents unapproved content from reaching public social channels, coordinates editorial feedback, and maintains an immutable review audit trail.

---

## 2. Status Lifecycle Transitions

```
[DRAFT] ──────> [PENDING_REVIEW] ──────> [APPROVED] ──────> [PUBLISHED]
                       │
                       ▼
                   [REJECTED]
                       │
                       ▼ (Author Edits Draft)
                    [DRAFT]
```

---

## 3. Endpoints & API Reference

| Method | Path | Role | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/content/:id/submit` | Author | Submits draft for review, increments `contentVersion`, notifies admins. |
| `GET` | `/api/v1/content/pending` | `ADMIN` | Retrieves pending review queue across all employees. |
| `POST` | `/api/v1/content/:id/approve` | `ADMIN` | Approves pending content, verifies `expectedVersion`, creates snapshot. |
| `POST` | `/api/v1/content/:id/reject` | `ADMIN` | Rejects content with mandatory constructive feedback reason. |
| `GET` | `/api/v1/content/:id/reviews` | Author / `ADMIN` | Retrieves immutable chronological review audit history. |

---

## 4. Key Security & Integrity Features

### 4.1 Optimistic Concurrency & Version Integrity
When an administrator approves content:
- The request includes `{ expectedVersion: item.contentVersion }`.
- If an author has resubmitted the content in the interim, `contentVersion` has incremented.
- The approval transaction detects the version mismatch and rejects the action with HTTP 409 `VERSION_CONFLICT`, preventing stale approvals.

### 4.2 Review History & Snapshots
Every submission, approval, and rejection creates an immutable `ContentReview` record:
- Records `action` (`SUBMITTED`, `APPROVED`, `REJECTED`, `RESUBMITTED`).
- Captures `reviewerId` or `submittedById`.
- Saves a complete JSON snapshot of all platform copy at the time of review.
