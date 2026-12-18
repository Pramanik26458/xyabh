# Local Developer Setup & Onboarding Guide

This guide walks a new engineer through setting up and running the MHTECHIN platform from scratch.

---

## 1. Prerequisites

- **Node.js**: `v18.0.0` or higher (verified on Node 20 & 22)
- **npm**: `v9.0.0` or higher
- **PostgreSQL**: `v14+` running on `localhost:5432`

---

## 2. Step-by-Step Installation

### Step 1: Clone Repository
```bash
git clone <repository_url>
cd MHTECHIN
```

### Step 2: Configure & Start Backend
```bash
cd backend

# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit DATABASE_URL in .env to match your local PostgreSQL credentials

# 3. Apply Prisma migrations
npx prisma migrate deploy

# 4. Generate Prisma client
npx prisma generate

# 5. Provision Default Admin
npm run admin:bootstrap

# 6. Start backend development server
npm run dev
```
*Backend will be running on `http://localhost:5000`. Health check: `http://localhost:5000/api/v1/health`.*

### Step 3: Configure & Start Frontend
In a second terminal:
```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Verify VITE_API_BASE_URL=http://localhost:5000/api/v1

# 3. Start Vite dev server
npm run dev
```
*Frontend will launch on `http://localhost:3000` (or `http://localhost:5173`).*

---

## 3. Logging into the Dashboard

1. Open your browser at `http://localhost:3000`.
2. Login with the provisioned administrator credentials:
   - Email: `admin@mhtechin.com`
   - Password: `MHTECHIN_Admin_2026!Secure`
3. Enter the 6-digit OTP code printed in your backend terminal console.
4. You will be authenticated as `ADMIN` with access to the Content Studio and Admin Review Queue.
