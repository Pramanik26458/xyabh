# Frontend Authentication & Session Management

The frontend authentication system enforces corporate email domain restriction (`@mhtechin.com`), two-step OTP verification, and automated token refresh.

---

## 1. Key Source Files

- Pages:
  - `frontend/src/pages/LoginPage.jsx`
  - `frontend/src/pages/RegisterPage.jsx`
  - `frontend/src/pages/VerifyEmailPage.jsx`
- Store:
  - `frontend/src/store/authStore.js`
- API Services:
  - `frontend/src/services/authApi.js`
  - `frontend/src/services/apiClient.js`
- Route Guards:
  - `frontend/src/components/common/ProtectedRoute.jsx`
  - `frontend/src/components/common/AdminRoute.jsx`

---

## 2. Authentication Workflow

### Step 1: Corporate Credentials Verification
The user enters their company email and password in `LoginPage.jsx`.
- **Validation**: Enforces `@mhtechin.com` domain check before submission.
- **Request**: Calls `authApi.login(email, password)`.
- **Response**: The server responds with `{ requiresOtp: true, email }`. The UI dynamically transitions to the 6-digit OTP verification state.

### Step 2: 6-Digit OTP Verification
The user inputs the 6-digit code received in their email inbox.
- **Request**: Calls `authApi.verifyLoginOtp(email, otp)`.
- **Success**: The server responds with `{ accessToken, user }` and sets the `mhtechin_refresh_token` HttpOnly cookie.
- **Token Storage**:
  - `localStorage.setItem('mhtechin_access_token', accessToken)`
  - `useAuthStore.getState().setUser(user)`
  - Redirects to `/` (or requested protected route).

---

## 3. Session Restoration & Silent Refresh

Upon application initialization or browser reload (`initializeAuth` in `authStore.js`):
1. The store checks for `mhtechin_access_token` in `localStorage`.
2. If found, it invokes `GET /api/v1/auth/me`.
3. If the access token has expired (HTTP 401), the Axios response interceptor in `apiClient.js` catches the error:
   - Queues concurrent failing requests.
   - Dispatches a single `POST /api/v1/auth/refresh` request with `withCredentials: true`.
   - The browser automatically transmits the `mhtechin_refresh_token` cookie.
   - The server rotates the tokens and issues a new access token.
   - The interceptor stores the new access token, updates headers, and retries the queued requests.
4. If the refresh token is expired or revoked:
   - Tokens are cleared from `localStorage`.
   - The user is redirected to `/login`.

---

## 4. Route Guards

- **`ProtectedRoute`**: Verifies `isAuthenticated === true`. While `isLoading` is true, renders an animated spinner. If unauthenticated, redirects to `/login`.
- **`AdminRoute`**: Verifies `isAuthenticated === true` and `user.role === 'ADMIN'`. If role is `EMPLOYEE`, redirects to `/` with an unauthorized alert.
