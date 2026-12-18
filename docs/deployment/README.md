# Deployment & DevOps Documentation

This directory details local developer setup, production compilation, containerization, environment variable management, and troubleshooting procedures.

---

## Documents Directory

| Document | Key Topics |
|---|---|
| [Local Development Guide](local-development.md) | Step-by-step developer onboarding from repository clone to running full-stack instances. |
| [Environment Variables Reference](environment-variables.md) | Exhaustive reference of all 45+ configuration keys, defaults, and secrets handling. |
| [Frontend Deployment](frontend-deployment.md) | Production build with Vite, static hosting (Nginx, Vercel, S3/CloudFront), and SPA rewrites. |
| [Backend Deployment](backend-deployment.md) | Node.js process management (PM2, Docker, Kubernetes), port binding, and health checks. |
| [Database Deployment](database-deployment.md) | PostgreSQL managed instances (AWS RDS, Supabase, Neon), connection limits, and migration runs. |
| [Production Checklist](production-checklist.md) | 25-point go-live audit covering security, CORS, secrets, backups, and monitoring. |
| [Troubleshooting Guide](troubleshooting.md) | Common errors, solutions for database drops, port collisions, and token expiry. |
