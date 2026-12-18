# Environment Variables Reference

This document provides a comprehensive dictionary of all environment variables supported across the platform.

---

## 1. Frontend Environment (`frontend/.env`)

All client-side variables must carry the `VITE_` prefix to be bundled by Vite:

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | Yes | `http://localhost:5000/api/v1` | Base URL of the backend REST API. |

> [!CAUTION]
> Never place secrets, database credentials, or external API keys in `frontend/.env`.

---

## 2. Backend Environment (`backend/.env`)

### Server & Network
| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | HTTP port for the Express server. |
| `NODE_ENV` | No | `development` | Runtime mode: `development`, `production`, `test`. |
| `API_PREFIX` | No | `/api/v1` | API mount path. |
| `FRONTEND_URL` | No | `http://localhost:3000` | Primary authorized client origin for CORS. |

### Database & Security
| Variable | Required | Default / Format | Description |
|---|---|---|---|
| `DATABASE_URL` | Yes | `postgresql://user:pass@host:5432/db` | PostgreSQL connection string. |
| `JWT_ACCESS_SECRET` | Yes | Min 32 chars | Signing secret for 15-minute access tokens. |
| `JWT_REFRESH_SECRET`| Yes | Min 32 chars | Signing secret for 7-day refresh tokens. |
| `JWT_ACCESS_EXPIRES_IN` | No | `15m` | Access token lifespan. |
| `JWT_REFRESH_EXPIRES_IN`| No | `7d` | Refresh token lifespan. |
| `CREDENTIAL_ENCRYPTION_KEY` | Yes | 64-char hex string | AES-256 key for encrypting OAuth tokens. |

### AI Services
| Variable | Required | Default | Description |
|---|---|---|---|
| `GROQ_API_KEY` | Optional in dev | None | API key for Groq Cloud LLMs. |
| `GROQ_MODEL` | No | `openai/gpt-oss-120b` | Model identifier for ChatGroq. |
| `TAVILY_API_KEY` | Optional in dev | None | API key for Tavily live web search research. |
| `AI_MAX_TOKENS` | No | `2048` | Max output tokens per generation request. |
| `AI_TEMPERATURE` | No | `0.7` | Temperature sampling parameter (0.0 to 1.0). |
| `AI_TIMEOUT_MS` | No | `30000` | Execution timeout in milliseconds. |

### Media & Publishing
| Variable | Required | Default | Description |
|---|---|---|---|
| `CLOUDINARY_CLOUD_NAME` | Optional in dev | None | Cloudinary cloud identifier. |
| `CLOUDINARY_API_KEY` | Optional in dev | None | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Optional in dev | None | Cloudinary API secret. |
| `BUFFER_ENABLED` | No | `true` | Enables Buffer social publishing. |
| `BUFFER_API_KEY` | Optional in dev | None | Buffer GraphQL API Bearer token. |
| `BUFFER_ORGANIZATION_ID` | Optional in dev | None | Default Buffer organization identifier. |
