# Frontend State Management (Zustand Stores)

The frontend uses **Zustand 5.0** for lightweight, scalable, boilerplate-free state management.

---

## 1. Store Architecture Overview

```text
frontend/src/store/
├── authStore.js          # User identity, token lifecycle, and session restoration
├── contentStore.js       # Content drafts, review lists, editing state, and filters
├── notificationStore.js  # Unread notifications, badge counter, and mark-as-read
├── chatStore.js          # Conversational AI messages and prompt suggestions
└── themeStore.js         # Light/dark mode persistence
```

---

## 2. Store Specifications

### 2.1 `useAuthStore` (`authStore.js`)
- **State**:
  - `user`: Authenticated user object `{ id, name, email, role, jobTitle, avatarUrl }`.
  - `isAuthenticated`: Boolean flag.
  - `isLoading`: True during initial session restoration.
  - `error`: Error string from failed authentication.
- **Actions**:
  - `initializeAuth()`: Reads `localStorage` for token, verifies via `/auth/me`, handles silent refresh.
  - `setUser(user)`: Updates current profile.
  - `login(email, password)`: Dispatches login request.
  - `logout()`: Clears tokens, resets user state, and notifies backend.

### 2.2 `useContentStore` (`contentStore.js`)
- **State**:
  - `items`: Array of ContentItem objects.
  - `currentEditingItem`: Active draft loaded into Content Studio.
  - `meta`: Pagination metadata `{ total, page, limit, totalPages }`.
  - `isLoading`: Boolean loading indicator.
- **Actions**:
  - `fetchItems(params)`: Queries `/api/v1/content` with optional platform or status filters.
  - `setEditingItem(item)`: Loads a draft for editing.
  - `clearEditingItem()`: Resets editor state to blank template.
  - `saveDraft(payload)`: Creates or updates draft.
  - `submitForReview(id)`: Transitions draft to `PENDING_REVIEW`.

### 2.3 `useNotificationStore` (`notificationStore.js`)
- **State**:
  - `notifications`: List of Notification records.
  - `unreadCount`: Integer count of unread notifications.
- **Actions**:
  - `fetchNotifications(options)`: Fetches list and count in parallel.
  - `markAsRead(id)`: Optimistically marks notification as read.
  - `markAllAsRead()`: Marks all notifications as read.
  - `clearAll()`: Clears dismissed notifications.

### 2.4 `useChatStore` (`chatStore.js`)
- **State**:
  - `messages`: Array of chat turns `{ id, sender: 'user' | 'ai', text, timestamp }`.
  - `suggestedPrompts`: Array of corporate prompt suggestions.
  - `isLoading`: True while AI response is generating.
- **Actions**:
  - `sendMessage(prompt)`: Dispatches prompt to `/api/v1/ai/chat` and appends response.
  - `clearChat()`: Resets conversation to initial welcome greeting.

### 2.5 `useThemeStore` (`themeStore.js`)
- **State**:
  - `theme`: `'light'` | `'dark'` (read from `localStorage` or `prefers-color-scheme`).
- **Actions**:
  - `toggleTheme()`: Toggles theme, toggles `dark` class on `document.documentElement`, and saves to `localStorage`.
