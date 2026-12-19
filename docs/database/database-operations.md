# Database Operations & Maintenance

This document provides operational instructions for database administration, maintenance, backups, and performance tuning.

---

## 1. Environment & Connection Configuration

The PostgreSQL connection string is managed via `DATABASE_URL` in `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/postkaro_cms?schema=public"
```

### Connection Pool Configuration
Prisma manages connection pooling automatically based on database thread availability:
```env
# Optional pool tuning:
DATABASE_URL="postgresql://user:pass@host:5432/postkaro_cms?schema=public&connection_limit=20&pool_timeout=10"
```

---

## 2. Backup & Restore Procedures

### Database Dump (Backup)
```bash
pg_dump -U postgres -h localhost -p 5432 -d postkaro_cms -F c -b -v -f postkaro_backup_$(date +%Y%m%d_%H%M%S).dump
```

### Database Restore
```bash
# 1. Terminate existing connections
psql -U postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'postkaro_cms' AND pid <> pg_backend_pid();"

# 2. Restore from archive
pg_restore -U postgres -h localhost -p 5432 -d postkaro_cms -v -c postkaro_backup_YYYYMMDD_HHMMSS.dump
```

---

## 3. Prisma Studio GUI
To inspect or debug data locally via a web interface:
```bash
cd backend
npm run prisma:studio
```
Launches Prisma Studio on `http://localhost:5555`.

---

## 4. One-Time Admin Seeding
To provision the default root administrator account:
```bash
cd backend
npm run admin:bootstrap
```
Creates `admin@postkaro.com` with role `ADMIN` if no active administrator currently exists.
