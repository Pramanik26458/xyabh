# Backend Production Deployment

This guide explains how to compile, containerize, and run the Express TypeScript backend API in production.

---

## 1. Production Compilation

Compile TypeScript to CommonJS:
```bash
cd backend
npm run build
```
The compiler outputs compiled JavaScript into `backend/dist/src/` with source maps.

---

## 2. Running with PM2 Process Manager

PM2 provides automatic restarts, clustering, and log rotation:

```bash
cd backend

# Install PM2 globally
npm install -g pm2

# Start clustered application
pm2 start dist/src/server.js --name "mhtechin-backend" -i max --env production

# Save process list
pm2 save
```

---

## 3. Dockerfile for Backend

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

EXPOSE 5000
CMD ["node", "dist/src/server.js"]
```

---

## 4. Health Checks & Monitoring
- Health probe: `GET /healthz` (returns `{ status: "UP", service: "..." }`)
- Liveness/Readiness probes should target `/healthz` on port 5000.
