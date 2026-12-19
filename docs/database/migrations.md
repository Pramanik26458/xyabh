# Database Migrations History & Management

All database schema evolutions in the PostKaro platform are managed through immutable SQL migration scripts in `backend/prisma/migrations/`.

---

## 1. Migration Inventory

The repository maintains an unbroken migration history:

| Migration Directory | Applied Features | Key Tables Altered/Created |
|---|---|---|
| `20261124082201_initial_schema` | Initial database design | `users`, `refresh_tokens`, `password_reset_tokens`, `content_items`, `platform_contents`, `media_assets`, `content_media`, `social_accounts`, `publishing_jobs`, `activity_logs`, `notifications`, `content_reviews`. |
| `20261124200123_add_email_verification_tokens` | Two-step OTP verification system | Created `email_verification_tokens`, added `emailVerifiedAt` to `users`. |
| `migration_lock.toml` | Prisma engine provider lock | Locks provider to `postgresql`. |

---

## 2. Migration Execution Commands

All migration commands must be executed from the `backend/` directory:

### Inspect Migration Status
```bash
cd backend
npx prisma migrate status
```
Verifies whether any pending migrations need to be applied against the connected database.

### Deploy Pending Migrations (Production/Staging)
```bash
cd backend
npx prisma migrate deploy
```
Applies pending migrations without resetting data or modifying migration history.

### Create New Migration (Development Only)
```bash
cd backend
npx prisma migrate dev --name describe_your_change
```
Generates a new SQL migration directory and regenerates the Prisma Client.

---

## 3. Strict Production Rules

> [!CAUTION]
> **Never run `prisma db push` in production.** `prisma db push` bypasses the migration lock and can lead to schema drift or silent data loss.
> **Never run `prisma migrate reset` in production.** This drops the database completely.
