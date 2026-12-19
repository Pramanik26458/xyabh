# My Content Repository & Lifecycle Manager

The My Content interface (`frontend/src/pages/MyContentPage.jsx`) serves as the personal content repository and editorial tracker for creators and employees within the PostKaro platform.

---

## 1. Overview & Business Purpose

`MyContentPage.jsx` allows authors to inspect, organize, search, edit, preview, and track the status of all social media posts and newsletters they have created.

```
┌────────────────────────────────────────────────────────────────────────┐
│ Header: Search Bar | Platform Filter Dropdown | "Create Post" Button   │
├────────────────────────────────────────────────────────────────────────┤
│ Status Tabs:                                                           │
│ [All Content] [Drafts] [Pending Review] [Approved] [Rejected] [Published] │
├────────────────────────────────────────────────────────────────────────┤
│ Content Card Grid / Table:                                             │
│ - Post Title / Master Topic                                            │
│ - Target Platform Badges (LinkedIn, Instagram, Facebook, etc.)         │
│ - Lifecycle Status Badge (DRAFT, PENDING_REVIEW, APPROVED, REJECTED)   │
│ - Last Updated Timestamp & Version                                     │
│ - Action Menu: Preview (Eye) | Edit (Pencil) | Delete (Trash)          │
│ - Feedback Callout (Displayed on REJECTED posts)                       │
│ - "Publish Now" Button (Enabled on APPROVED posts)                     │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Component Implementation & Source

- **File Path**: `frontend/src/pages/MyContentPage.jsx`
- **Route**: `/my-content` (Guarded by `ProtectedRoute.jsx`)
- **Key Subcomponents**:
  - `PublishModal.jsx` (`frontend/src/components/common/PublishModal.jsx`): Triggered when an approved post is ready for social deployment.
  - `Modal.jsx` (`frontend/src/components/ui/Modal.jsx`): Used for full post copy preview across all target channels.
  - `Badge.jsx` (`frontend/src/components/ui/Badge.jsx`): Renders platform badges and lifecycle statuses.
- **State Store**: `useContentStore` (`frontend/src/store/contentStore.js`)
- **Authentication**: `useAuthStore` (`frontend/src/store/authStore.js`)

---

## 3. Core Features & Capabilities

### 3.1 Status Filtering & Tabbed Navigation
The page offers tabbed navigation filtering records in memory from the cached `items` state:
- `All Content`: Shows all posts regardless of state.
- `Drafts`: Posts in `DRAFT` state that can be freely updated.
- `Pending Review`: Posts locked in `PENDING_REVIEW` awaiting editorial decision.
- `Approved`: Posts cleared by an administrator (`APPROVED`), unlocking the Buffer publishing trigger.
- `Rejected`: Posts flagged with editorial revisions (`REJECTED`).
- `Published`: Posts successfully broadcasted to live social channels via Buffer (`PUBLISHED`).

### 3.2 Post Preview Modal
Clicking the Preview action opens a modal rendering:
- Topic name and content version.
- Platform tabs with the exact generated copy for LinkedIn, Instagram, Facebook, YouTube, or Email.
- Attached media preview (Cloudinary images or videos).
- Character count for each platform tab.

### 3.3 Edit & Resubmission Flow
- For `DRAFT` and `REJECTED` posts: Clicking Edit populates `setEditingItem(item)` in `contentStore` and redirects the user to `/studio`.
- For `REJECTED` posts: The rejection reason and reviewer feedback are clearly presented at the top of the card so the creator knows exactly what to revise before resubmitting.

### 3.4 Safe Deletion Safeguards
Posts can only be deleted if they are in `DRAFT` or `REJECTED` status. When deletion is confirmed, the frontend invokes `deleteContent(id)`, sending `DELETE /api/v1/content/:id` to PostgreSQL.
