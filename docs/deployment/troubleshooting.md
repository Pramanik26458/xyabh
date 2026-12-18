# Operational Troubleshooting Guide

This guide provides rapid diagnostic steps for common development and operational issues.

---

## 1. Database & Prisma Issues

### Symptom: `Can't reach database server at localhost:5432` (P1001)
- **Cause**: PostgreSQL service is stopped or port 5432 is unreachable.
- **Resolution**:
  - Windows: Start PostgreSQL service via `Services.msc` or `Start-Service postgresql*`.
  - Check whether `DATABASE_URL` in `backend/.env` has correct username, password, and port.

### Symptom: `EPERM: operation not permitted, rename query_engine-windows.dll.node`
- **Cause**: Running Node process or test runner has locked the Prisma query engine DLL on Windows.
- **Resolution**:
  - Terminate background node processes: `taskkill /F /IM node.exe`.
  - Re-run `npx prisma generate`.

---

## 2. Authentication & Token Issues

### Symptom: 401 Unauthorized immediately after page reload
- **Cause**: Refresh token cookie expired, or `withCredentials: true` is missing on the client request.
- **Resolution**:
  - Check that browser permits cookies for localhost / domain.
  - Verify `withCredentials: true` is set in `frontend/src/services/apiClient.js`.

### Symptom: `LAST_ADMIN_PROTECTION` error when changing role
- **Cause**: Attempting to demote or deactivate the last remaining active administrator.
- **Resolution**: Promote another employee to `ADMIN` first before altering the role of the existing administrator.

---

## 3. Buffer & Publishing Issues

### Symptom: `BUFFER_AUTHENTICATION_FAILED` (401)
- **Cause**: Expired or invalid `BUFFER_API_KEY`.
- **Resolution**: Generate a new Access Token in Buffer Developer Portal and update `BUFFER_API_KEY` in `backend/.env`.

### Symptom: `CONTENT_NOT_APPROVED` (400)
- **Cause**: Attempting to publish content in `DRAFT` or `PENDING_REVIEW` status.
- **Resolution**: Content must be approved by an administrator before publishing can be executed.
