# Database Deployment & Cloud PostgreSQL Management

This guide details running PostgreSQL in staging and production environments (e.g. AWS RDS, Supabase, Neon, self-hosted).

---

## 1. Managed PostgreSQL Requirements

- **Version**: PostgreSQL 14, 15, or 16.
- **Extensions**: `uuid-ossp` or native `gen_random_uuid()`.
- **SSL Connection**: Enforce `sslmode=require` in production `DATABASE_URL`:
  ```env
  DATABASE_URL="postgresql://user:pass@db.example.com:5432/mhtechin_cms?schema=public&sslmode=require"
  ```

---

## 2. Running Migrations in CI/CD Pipeline

In automated deployment pipelines (GitHub Actions, GitLab CI, ArgoCD):
```bash
# Apply pending migrations safely
npx prisma migrate deploy
```
*Note: `prisma migrate deploy` never prompts for input and fails immediately if schema drift or unapplied migration conflicts exist.*

---

## 3. Connection Pooling (PgBouncer)

When deploying behind serverless or auto-scaling container environments:
- Connect Prisma via PgBouncer in transaction mode.
- Use `directUrl` in `prisma/schema.prisma` for migrations to bypass pooler transaction locks if necessary.
