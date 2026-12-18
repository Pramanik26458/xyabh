# Production Go-Live Checklist

Complete this 25-point audit before launching the MHTECHIN platform to production.

---

## 1. Security & Credentials
- [ ] 1. High-entropy `JWT_ACCESS_SECRET` generated (min 32 random characters).
- [ ] 2. Distinct `JWT_REFRESH_SECRET` generated (min 32 random characters).
- [ ] 3. 64-character hexadecimal `CREDENTIAL_ENCRYPTION_KEY` configured.
- [ ] 4. All `.env` files confirmed excluded from Git via `git check-ignore`.
- [ ] 5. Default bootstrap admin password changed from default.
- [ ] 6. Production SMTP credentials verified and tested for OTP dispatch.

---

## 2. Network & CORS
- [ ] 7. `FRONTEND_URL` configured strictly to production domain (no `localhost`).
- [ ] 8. HTTPS enabled on both frontend and backend domains.
- [ ] 9. Wildcard CORS origins verified disabled.
- [ ] 10. Reverse proxy forwards client IP headers (`trust proxy` enabled).

---

## 3. Database & Persistence
- [ ] 11. Managed PostgreSQL instance configured with automated daily snapshots.
- [ ] 12. `npx prisma migrate deploy` executed with zero pending migrations.
- [ ] 13. At least two active administrators created to prevent single-admin lockout.
- [ ] 14. Connection pool size tuned to match max database concurrent connections.

---

## 4. External Services
- [ ] 15. Groq Cloud production API key provisioned and rate limits verified.
- [ ] 16. Tavily Search API key provisioned and tested.
- [ ] 17. Cloudinary production bucket provisioned and upload presets verified.
- [ ] 18. Buffer production organization and channels connected and verified via `/api/v1/buffer/verify`.

---

## 5. Monitoring & Operational Readiness
- [ ] 19. Health check endpoint `/healthz` wired to uptime monitor.
- [ ] 20. Structured JSON logs routed to centralized log aggregator (Datadog/Loki).
- [ ] 21. CPU, memory, and disk usage alerting configured.
- [ ] 22. Frontend static assets configured with caching headers (`Cache-Control: 1y`).
- [ ] 23. Nginx / CDN configured to route all unknown paths to `index.html`.
- [ ] 24. Emergency rollback strategy documented.
- [ ] 25. Database recovery procedure tested from dump file.
