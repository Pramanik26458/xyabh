# User & Role Management Module

The User Management Module provides directory listings, role administration, and account status controls for MHTECHIN employees.

---

## 1. Module Overview
- **Name**: `users`
- **Location**: `backend/src/modules/users/`
- **Status**: **Fully Implemented**
- **Business Purpose**: Allows administrators to inspect employees, assign roles (`EMPLOYEE` / `ADMIN`), and manage account active states.

---

## 2. Architecture & File Structure

```text
backend/src/modules/users/
├── users.controller.ts    # User listing, role modification, status updates
├── users.routes.ts        # Express routes (guarded by requireRole(Role.ADMIN))
├── users.schema.ts        # Zod validation schemas
└── users.service.ts       # Role updating with last-admin protection, status toggling
```

---

## 3. Endpoints & API Reference

All user management endpoints require `ADMIN` privileges:

| Method | Path | Role | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/users` (or `/admin/employees`) | `ADMIN` | Lists all users with pagination, search, and role filtering. |
| `POST` | `/api/v1/users` | `ADMIN` | Directly provisions a new employee account. |
| `GET` | `/api/v1/users/:id` | `ADMIN` | Retrieves detailed user profile by ID. |
| `PATCH` | `/api/v1/users/:id/role` | `ADMIN` | Promotes user to `ADMIN` or demotes to `EMPLOYEE`. |
| `PATCH` | `/api/v1/users/:id/status` | `ADMIN` | Activates or deactivates user account (`isActive`). |

---

## 4. Administrative Safeguards

1. **Last-Admin Protection**:
   - The system queries active admins: `prisma.user.count({ where: { role: Role.ADMIN, isActive: true } })`.
   - If `count <= 1`, any attempt to demote or deactivate the last admin throws HTTP 400 `LAST_ADMIN_PROTECTION`.
2. **One-Time CLI Bootstrap**:
   - Initial root admin is provisioned via `npm run admin:bootstrap` (`scripts/bootstrap-admin.ts`).
   - If an active admin already exists in PostgreSQL, the bootstrap script exits gracefully without overwriting credentials.
