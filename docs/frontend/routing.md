# Frontend Routing & Route Guards

The routing layer is implemented using **React Router DOM 6.28** in `frontend/src/routes/AppRoutes.jsx`.

---

## 1. Route Map

```
/ (Root)
├── Public Routes (Unauthenticated)
│   ├── /login                     # LoginPage.jsx
│   ├── /register                  # RegisterPage.jsx
│   └── /verify-email              # VerifyEmailPage.jsx
│
└── Protected Routes (Wrapped in ProtectedRoute & MainLayout)
    ├── /                          # DashboardPage.jsx
    ├── /studio                    # ContentStudioPage.jsx
    ├── /ai-assistant              # AIAssistantPage.jsx
    ├── /trends                    # TrendDiscoveryPage.jsx
    ├── /my-content                # MyContentPage.jsx
    │
    └── Admin-Only Routes (Wrapped in AdminRoute)
        ├── /admin-review          # AdminReviewPage.jsx
        └── /admin/employees       # EmployeeManagementPage.jsx
```

---

## 2. Route Guard Implementation

### 2.1 `ProtectedRoute.jsx`
Ensures only authenticated users can access the dashboard shell:
```jsx
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
```

### 2.2 `AdminRoute.jsx`
Guards administrative review and employee management views:
```jsx
export const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  return children;
};
```

### 2.3 Catch-All Wildcard Route
Any unmapped URL redirects to `/`:
```jsx
<Route path="*" element={<Navigate to="/" replace />} />
```
