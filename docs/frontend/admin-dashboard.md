# Admin Dashboard & Review Management

The Admin Dashboard comprises the editorial review interface (`AdminReviewPage.jsx`) and the employee role management interface (`EmployeeManagementPage.jsx`).

---

## 1. Editorial Review Queue (`AdminReviewPage.jsx`)

### 1.1 Overview
The editorial review page provides company administrators with a centralized queue to inspect, approve, reject, and publish content submitted by team members.

### 1.2 Key Components & Implementation
- **Source File**: `frontend/src/pages/AdminReviewPage.jsx`
- **Route**: `/admin-review` (Guarded by `AdminRoute.jsx`)
- **API Endpoints**:
  - `GET /api/v1/content/pending` (Admin-only pending review queue)
  - `POST /api/v1/content/:id/approve` (Approve submission)
  - `POST /api/v1/content/:id/reject` (Reject with feedback)
  - `GET /api/v1/content/:id/reviews` (Audit history)
  - `POST /api/v1/buffer/publish` (Trigger Buffer social publication)

### 1.3 Review Actions
1. **Approval**:
   - Submits `POST /api/v1/content/:id/approve` with `{ expectedVersion: item.contentVersion }`.
   - Protects against concurrent modifications (optimistic concurrency).
   - Upon approval, the item transitions to `APPROVED` and displays the "Publish to Buffer" action.
2. **Rejection**:
   - Opens the Rejection Feedback Modal.
   - Requires mandatory feedback text (minimum 3 characters).
   - Submits `POST /api/v1/content/:id/reject` with `{ reason }`.
   - Transitions content to `REJECTED` and delivers an in-app notification to the author.
3. **Buffer Publishing**:
   - Opens `PublishModal.jsx`.
   - Allows admin to select verified channels (Facebook, Instagram) and scheduling mode (`shareNow` vs `customScheduled`).

---

## 2. Employee & Role Management (`EmployeeManagementPage.jsx`)

### 2.1 Overview
Allows administrators to manage employee accounts, promote/demote administrators, and activate/deactivate accounts.

### 2.2 Key Components & Implementation
- **Source File**: `frontend/src/pages/EmployeeManagementPage.jsx`
- **Route**: `/admin/employees` (Guarded by `AdminRoute.jsx`)
- **API Endpoints**:
  - `GET /api/v1/users` (List all users with roles and status)
  - `PATCH /api/v1/users/:id/role` (Promote to `ADMIN` or demote to `EMPLOYEE`)
  - `PATCH /api/v1/users/:id/status` (Toggle `isActive`)

### 2.3 Safeguards Enforced in UI
- **Last Active Admin Protection**: If a user is the sole remaining active administrator, the demote and deactivate buttons are disabled with warning tooltips.
- **Self-Demotion Confirmation**: Admins attempting to alter their own role receive an explicit confirmation prompt.
