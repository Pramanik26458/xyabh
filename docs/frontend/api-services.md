# Frontend API Services & Client Architecture

The frontend communicates with the backend REST API via a modular, centralized service layer situated in `frontend/src/services/`.

---

## 1. Central Axios Instance (`apiClient.js`)

All network requests flow through `frontend/src/services/apiClient.js`, which provides automatic base URL resolution, credentials attachment, and seamless refresh-token cycling.

### 1.1 Base URL Resolution
```javascript
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Transmits HttpOnly refresh token cookie
  headers: {
    'Content-Type': 'application/json',
  },
});
```

### 1.2 Request Interceptor (JWT Injection)
Before every outgoing request, the interceptor checks `useAuthStore.getState().accessToken`. If present, it attaches the bearer token:
```javascript
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### 1.3 Response Interceptor (Silent 401 Refresh Cycling)
When an access token expires, the backend responds with HTTP 401:
1. The interceptor intercepts the 401 error.
2. Checks if `originalRequest._retry` is already set to prevent infinite refresh loops.
3. If not already retried, sets `_retry = true` and invokes `POST /auth/refresh-token`.
4. Updates `useAuthStore` with the new access token.
5. Re-executes the queued failed request with the new authorization header.
6. If the refresh token has expired or is invalid, logs the user out and clears auth state.

---

## 2. Domain API Services Breakdown

| Service Module | File Path | Target Endpoints | Primary Operations |
|---|---|---|---|
| **Auth API** | `services/authApi.js` | `/auth/*` | Login, OTP dispatch, OTP verification, register, logout, token refresh, email verification |
| **Content API** | `services/contentApi.js` | `/content/*` | CRUD operations on content, submit for review, list pending queue, approve, reject |
| **AI API** | `services/aiApi.js` | `/ai/*` | Content generation, multi-platform adaptation, copy rewriting, hashtag suggestion, Tavily research |
| **Media API** | `services/mediaApi.js` | `/media/*` | Multipart form file uploads to Cloudinary CDN, deletion |
| **User API** | `services/userApi.js` | `/users/*` | Employee listing, role promotion/demotion, account activation/deactivation |
| **Notification API** | `services/notificationApi.js` | `/notifications/*` | Fetch user alerts, mark as read, mark all read, delete notifications |

---

## 3. Mock Data Fallback (`mockData.js`)

`frontend/src/services/mockData.js` provides development benchmarks, seed trend categories, fallback mock notifications, and default prompt templates used when local mock servers or offline development modes are engaged.
