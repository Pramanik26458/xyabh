# PostKaro Social Media Management Dashboard (Frontend)

The frontend client for the **PostKaro AI Social Media Content Management & Automation Platform** is a Single-Page Application (SPA) built with React 18, Vite, Tailwind CSS, Lucide icons, and Zustand.

---

## 1. Architecture & Technologies

- **Framework**: React 18 (Functional components with hooks)
- **Bundler & Dev Server**: Vite 5
- **Routing**: React Router DOM 6 (Declarative protected and role-guarded routes)
- **State Management**: Zustand 5 (Slice stores for auth, content, notifications, chat, and theme)
- **Styling**: Tailwind CSS 3 with PostCSS and custom dark-mode theme
- **Forms & Validation**: React Hook Form with Zod schemas
- **HTTP Client**: Axios with interceptors for token injection and automated cookie refresh

---

## 2. Directory Structure

```text
frontend/
├── public/                 # Static assets (favicons, manifest)
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── common/         # Layout components (Header, Sidebar, MediaUploader, ProtectedRoute, AdminRoute)
│   │   └── ui/             # Core widgets (Button, Card, Badge, Modal)
│   ├── layouts/            # Main application shell (MainLayout.jsx)
│   ├── pages/              # Route view pages
│   │   ├── LoginPage.jsx               # Corporate login & OTP entry
│   │   ├── RegisterPage.jsx            # Company registration (@postkaro.com)
│   │   ├── VerifyEmailPage.jsx         # Standalone OTP verification
│   │   ├── DashboardPage.jsx           # Activity feed, overview metrics, quick actions
│   │   ├── ContentStudioPage.jsx       # Multi-platform post creator with AI assistant
│   │   ├── AIAssistantPage.jsx         # Conversational content generator
│   │   ├── TrendDiscoveryPage.jsx      # Real-time Tavily search research & topic ideation
│   │   ├── MyContentPage.jsx           # Author drafts, submission status, and revisions
│   │   ├── AdminReviewPage.jsx         # Pending review queue, approvals, rejections, Buffer publishing
│   │   └── EmployeeManagementPage.jsx  # User roles, promotions/demotions, activations
│   ├── routes/             # Route definitions (AppRoutes.jsx)
│   ├── services/           # API integration clients (apiClient.js, authApi.js, contentApi.js, etc.)
│   ├── store/              # Zustand stores (authStore, contentStore, notificationStore, chatStore, themeStore)
│   ├── utils/              # Helper utilities (cn.js for class merging, platforms.js)
│   ├── App.jsx             # Top-level application component
│   ├── index.css           # Tailwind base styles and font declarations
│   └── main.jsx            # DOM root mounting
├── .env                    # Local environment variables (VITE_API_BASE_URL)
├── .env.example            # Environment template
├── index.html              # HTML entry template
├── package.json            # Dependencies and scripts
├── tailwind.config.js      # Theme configuration
└── vite.config.js          # Vite configuration and path aliases
```

---

## 3. Local Development & Setup

### Prerequisites
- Node.js `v18.0.0` or higher
- npm `v9.0.0` or higher

### Installation
```bash
cd frontend
npm install
```

### Environment Configuration
Copy the template file:
```bash
cp .env.example .env
```
Ensure `VITE_API_BASE_URL` points to the running backend:
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

### Running Development Server
```bash
npm run dev
```
The application will launch on `http://localhost:3000` (or `http://localhost:5173` depending on port availability).

### Production Build
```bash
npm run build
```
Compiled static assets are generated in `frontend/dist/`.

### Preview Build
```bash
npm run preview
```

---

## 4. Key Documentation References

For in-depth explanations of frontend subsystems:
- [Frontend Architecture Overview](../docs/frontend/README.md)
- [Authentication & Session Restoration](../docs/frontend/authentication.md)
- [Content Studio & Multi-Platform Editor](../docs/frontend/content-studio.md)
- [Admin Review & Publishing Interface](../docs/frontend/admin-dashboard.md)
- [Zustand State Stores](../docs/frontend/state-management.md)
- [Component Design System](../docs/frontend/ui-components.md)
