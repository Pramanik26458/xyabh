# Frontend Architecture & Subsystems Documentation

This section provides comprehensive documentation for the **PostKaro Frontend Web Application**, built with React 18, Vite 5, Tailwind CSS, Lucide Icons, and Zustand.

---

## 1. Directory Structure

```text
frontend/src/
├── components/
│   ├── common/             # Layout components (Header, Sidebar, Modals, Route Guards)
│   │   ├── AdminRoute.jsx
│   │   ├── Header.jsx
│   │   ├── MediaUploader.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── PublishModal.jsx
│   │   └── Sidebar.jsx
│   └── ui/                 # Reusable atomic UI elements
│       ├── Badge.jsx
│       ├── Button.jsx
│       ├── Card.jsx
│       └── Modal.jsx
├── layouts/
│   └── MainLayout.jsx      # Primary authenticated dashboard wrapper
├── pages/                  # Top-level route views
│   ├── AdminReviewPage.jsx
│   ├── AIAssistantPage.jsx
│   ├── ContentStudioPage.jsx
│   ├── DashboardPage.jsx
│   ├── EmployeeManagementPage.jsx
│   ├── LoginPage.jsx
│   ├── MyContentPage.jsx
│   ├── RegisterPage.jsx
│   ├── TrendDiscoveryPage.jsx
│   └── VerifyEmailPage.jsx
├── routes/
│   └── AppRoutes.jsx       # Central React Router v6 tree with route protection
├── services/               # API clients and HTTP communication
│   ├── aiApi.js
│   ├── apiClient.js
│   ├── authApi.js
│   ├── contentApi.js
│   ├── mediaApi.js
│   ├── notificationApi.js
│   ├── userApi.js
│   └── mockData.js
├── store/                  # Centralized Zustand reactive stores
│   ├── authStore.js
│   ├── chatStore.js
│   ├── contentStore.js
│   ├── notificationStore.js
│   └── themeStore.js
└── utils/                  # Helper functions and platform metadata
    ├── cn.js
    └── platforms.js
```

---

## 2. Documentation Index

The frontend documentation is structured into the following focused guides:

| Document | Description | Target Files |
|---|---|---|
| [Authentication](authentication.md) | Login, OTP verification, company registration, and session initialization | `LoginPage.jsx`, `RegisterPage.jsx`, `VerifyEmailPage.jsx` |
| [Employee Dashboard](employee-dashboard.md) | Command center overview, pipeline metrics, and quick action cards | `DashboardPage.jsx` |
| [Content Studio](content-studio.md) | Multi-platform AI drafting, character counters, and editorial submission | `ContentStudioPage.jsx`, `MediaUploader.jsx` |
| [Trend Discovery](trend-discovery.md) | Live Tavily research, AI idea generation, and industry topic filters | `TrendDiscoveryPage.jsx` |
| [My Content Repository](my-content.md) | Creator content management, status tabs, post preview, and edit flows | `MyContentPage.jsx` |
| [Admin Review Queue](admin-dashboard.md) | Content approval queue, optimistic concurrency, and rejection feedback | `AdminReviewPage.jsx` |
| [Employee Management](employee-management.md) | Admin roster inspection, role promotion, and account status safeguards | `EmployeeManagementPage.jsx` |
| [AI Assistant](ai-assistant.md) | Interactive chat studio, prompt engineering, and conversational AI | `AIAssistantPage.jsx` |
| [Notifications](notifications.md) | Real-time in-app alerts, unread counts, and notification management | `Header.jsx`, `notificationStore.js` |
| [Publishing Interface](publishing-interface.md) | Buffer scheduling modal, channel selection, and social broadcasting | `PublishModal.jsx` |
| [State Management](state-management.md) | Zustand stores for authentication, content, chat, notifications, and theme | `store/*.js` |
| [API Services & Client](api-services.md) | Central Axios client, JWT interception, silent token refresh, and APIs | `services/*.js` |
| [Routing & Route Guards](routing.md) | React Router v6 definitions, public vs protected routes, and role guards | `routes/AppRoutes.jsx`, `components/common/*Route.jsx` |
| [UI Components & Design](ui-components.md) | Reusable atomic cards, buttons, badges, modals, and Tailwind theming | `components/ui/*`, `utils/platforms.js` |
