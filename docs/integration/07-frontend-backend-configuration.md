# 07 — Frontend & Backend Configuration

**Project:** MHTECHIN AI Social Media Content Management & Automation Platform  
**Date:** November 2026  

---

## 1. Backend Environment Variables (`backend/.env`)

| Variable | Description | Example / Current Value |
|---|---|---|
| `PORT` | HTTP Server Port | `5000` |
| `NODE_ENV` | Runtime Environment | `development` |
| `DATABASE_URL` | PostgreSQL 18 Connection String | `postgresql://postgres:postgres@localhost:5432/mhtechin_cms?schema=public` |
| `JWT_ACCESS_SECRET` | Secret for HMAC SHA-256 Access Tokens | `mhtechin_jwt_access_secret_2026_production_grade_super_secure_key` |
| `JWT_REFRESH_SECRET` | Secret for HMAC SHA-256 Refresh Tokens | `mhtechin_jwt_refresh_secret_2026_production_grade_super_secure_key` |
| `JWT_ACCESS_EXPIRES_IN` | Access token lifespan | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifespan | `7d` |
| `GROQ_API_KEY` | Groq LLM Inference API Key | `gsk_...` |
| `GROQ_MODEL` | Groq Model Identifier | `llama-3.3-70b-versatile` |
| `TAVILY_API_KEY` | Tavily Web Search API Key | `tvly-...` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Account Cloud Name | Configured |
| `CLOUDINARY_API_KEY` | Cloudinary API Key | Configured |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret | Configured |
| `BUFFER_API_URL` | Buffer GraphQL API Base URL | `https://api.buffer.com` |
| `BUFFER_API_KEY` | Buffer API Personal Access Token | Configured |
| `BUFFER_DEFAULT_ORGANIZATION_ID` | Default Buffer Organization ID | `6b053ad2d04f860354b47e0b` |

---

## 2. Frontend Configuration (`.env`)

| Variable | Description | Example / Current Value |
|---|---|---|
| `VITE_API_URL` | Base URL for Backend REST API | `http://localhost:5000/api/v1` |
| `VITE_APP_NAME` | Application Branding | `MHTECHIN CMS` |

---

## 3. Starting the Full Stack Locally

### Terminal 1: Backend Server
```bash
cd backend
npm install
npx prisma generate
npm run dev
# Server listening on http://localhost:5000
```

### Terminal 2: Frontend Client
```bash
# In project root (Frontend)
npm install
npm run dev
# Vite dev server running on http://localhost:5173
```
