# Employee Management & Role Administration

The Employee Management interface (`frontend/src/pages/EmployeeManagementPage.jsx`) provides company administrators with administrative controls to manage organizational user accounts, configure role-based access, and oversee account activation.

---

## 1. Overview & Business Purpose

Enterprise multi-tenant platforms require granular controls to regulate who can author content vs. who can approve and publish it. The Employee Management page provides:
1. **User Roster Inspection**: View all registered employees within the administrator's company tenant.
2. **Role Elevation & Demotion**: Assign or revoke `ADMIN` and `EMPLOYEE` privileges.
3. **Account Lifecycle Controls**: Activate or deactivate employee accounts on demand.
4. **Safety Interlocks**: Protect against accidental account lockout or removal of the last remaining company admin.

---

## 2. Component Implementation & Source

- **File Path**: `frontend/src/pages/EmployeeManagementPage.jsx`
- **Route**: `/admin/employees` (Guarded by `AdminRoute.jsx`)
- **API Client**: `userApi` (`frontend/src/services/userApi.js`)
- **UI Components**:
  - `Card`, `CardHeader`, `CardTitle`, `CardContent` (`components/ui/Card.jsx`)
  - `Badge` (`components/ui/Badge.jsx`)
  - `Button` (`components/ui/Button.jsx`)

---

## 3. Key Administrative Capabilities

### 3.1 User Listing & Metrics
- Fetches organizational members using `GET /api/v1/users`.
- Displays real-time aggregate cards:
  - Total Employees
  - Active Admins
  - Inactive / Suspended Accounts

### 3.2 Role Toggle (`ADMIN` vs `EMPLOYEE`)
- Admins can promote employees to `ADMIN` via `PATCH /api/v1/users/:id/role` with `{ role: 'ADMIN' }`.
- Demoting an admin sends `{ role: 'EMPLOYEE' }`.

### 3.3 Account Status Toggle (`ACTIVE` vs `INACTIVE`)
- Accounts can be temporarily deactivated via `PATCH /api/v1/users/:id/status` with `{ isActive: false }`.
- Deactivated users are blocked from logging in or refreshing tokens by the backend authentication middleware.

---

## 4. Built-In Safeguards

1. **Last Active Admin Protection**:
   The frontend calculates `activeAdminCount = users.filter(u => u.role === 'ADMIN' && u.isActive).length`. If `activeAdminCount <= 1`, the demote and deactivate actions are disabled for that final administrator to prevent permanent company lockout.
2. **Self-Action Warnings**:
   When an administrator attempts to change their own role or status, a confirmation dialog appears detailing that they will immediately forfeit admin capabilities upon completion.
