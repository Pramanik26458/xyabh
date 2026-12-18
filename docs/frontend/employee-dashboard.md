# Employee Dashboard

The Employee Dashboard (`frontend/src/pages/DashboardPage.jsx`) serves as the central command center for content creators and employees upon logging into the MHTECHIN platform.

---

## 1. Overview & Business Purpose

The dashboard presents an overview of the content pipeline, status metrics, actionable notifications, and quick links to content creation and research workflows.

```
┌─────────────────────────────────────────────────────────────┐
│ Header: User Profile | Notifications Bell | Theme Toggle    │
├─────────────────────────────────────────────────────────────┤
│ Welcome Banner: Current Employee Name & Role                │
├─────────────────────────────────────────────────────────────┤
│ Metric Cards:                                               │
│ [Total Drafts] [Pending Review] [Approved] [Published]      │
├──────────────────────────────┬──────────────────────────────┤
│ Recent Content Activity      │ Quick Creation Actions       │
│ - Draft list with badges     │ - New Content Studio Post    │
│ - Submission timestamps      │ - Ask AI Assistant           │
│ - Rejection alerts & reasons │ - Trend Discovery Search     │
└──────────────────────────────┴──────────────────────────────┘
```

---

## 2. Key Components & Implementation

- **Source File**: `frontend/src/pages/DashboardPage.jsx`
- **Layout Wrapper**: `frontend/src/layouts/MainLayout.jsx`
- **State Store**: `useContentStore` (`frontend/src/store/contentStore.js`)
- **API Endpoint**: `GET /api/v1/content` (filtered for the authenticated user)

### Metric Computations
The dashboard aggregates counts dynamically from `items` in `useContentStore`:
- `draftCount`: `items.filter(i => i.status === 'DRAFT').length`
- `pendingCount`: `items.filter(i => i.status === 'PENDING_REVIEW').length`
- `approvedCount`: `items.filter(i => i.status === 'APPROVED').length`
- `publishedCount`: `items.filter(i => i.status === 'PUBLISHED').length`

---

## 3. User Interactions & Quick Actions

1. **Create New Post**: Directs user to `/studio`.
2. **Open AI Assistant**: Directs user to `/ai-assistant` with pre-populated suggested prompts.
3. **Explore Trends**: Directs user to `/trends` for real-time web research.
4. **Inspect Rejected Draft**: Clicking on an item with status `REJECTED` navigates directly into the Content Studio with editorial review feedback highlighted.
