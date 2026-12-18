# Authentication API Reference

Base Path: `/api/v1/auth`

---

## 1. Register Employee Account
Registers a new employee with a `@mhtechin.com` company email address.

- **Method**: `POST`
- **Path**: `/api/v1/auth/register`
- **Authentication**: None (Public)
- **Request Body**:
```json
{
  "name": "Alex Vance",
  "email": "alex.vance@mhtechin.com",
  "password": "MHTECHIN_Secret123!"
}
```
- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Account registered successfully! Please sign in with your company credentials.",
  "data": {
    "email": "alex.vance@mhtechin.com",
    "user": {
      "id": "usr-uuid-1234",
      "name": "Alex Vance",
      "email": "alex.vance@mhtechin.com",
      "role": "EMPLOYEE"
    }
  }
}
```

---

## 2. Login (Step 1 - Credentials & OTP Dispatch)
Validates email and password, generates a 6-digit verification OTP, and dispatches it to the employee's corporate email.

- **Method**: `POST`
- **Path**: `/api/v1/auth/login`
- **Authentication**: None (Public)
- **Request Body**:
```json
{
  "email": "alex.vance@mhtechin.com",
  "password": "MHTECHIN_Secret123!"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Verification OTP sent to alex.vance@mhtechin.com. Code valid for 10 minutes.",
  "data": {
    "requiresOtp": true,
    "email": "alex.vance@mhtechin.com"
  }
}
```

---

## 3. Verify Login OTP (Step 2 - Token Issuance)
Verifies the 6-digit OTP code and issues an access token and HttpOnly refresh cookie.

- **Method**: `POST`
- **Path**: `/api/v1/auth/verify-otp` (or `/verify-email`)
- **Authentication**: None (Public)
- **Request Body**:
```json
{
  "email": "alex.vance@mhtechin.com",
  "otp": "482910"
}
```
- **Response (200 OK)**:
- **Set-Cookie**: `mhtechin_refresh_token=<token>; Path=/; HttpOnly; SameSite=Lax`
```json
{
  "success": true,
  "message": "Authentication successful.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr-uuid-1234",
      "name": "Alex Vance",
      "email": "alex.vance@mhtechin.com",
      "role": "EMPLOYEE",
      "jobTitle": "Staff Solutions Architect"
    }
  }
}
```

---

## 4. Refresh Access Token
Rotates the refresh token and issues a new access token using the HttpOnly cookie.

- **Method**: `POST`
- **Path**: `/api/v1/auth/refresh`
- **Authentication**: Requires `mhtechin_refresh_token` cookie
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 5. Logout
Revokes the refresh token in PostgreSQL and clears the browser cookie.

- **Method**: `POST`
- **Path**: `/api/v1/auth/logout`
- **Authentication**: Authenticated
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

---

## 6. Get Current User Profile
- **Method**: `GET`
- **Path**: `/api/v1/auth/me`
- **Authentication**: Bearer Token
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr-uuid-1234",
      "name": "Alex Vance",
      "email": "alex.vance@mhtechin.com",
      "role": "EMPLOYEE",
      "jobTitle": "Staff Solutions Architect",
      "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb"
    }
  }
}
```
