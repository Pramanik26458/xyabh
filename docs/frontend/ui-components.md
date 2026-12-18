# UI Components & Design System

The MHTECHIN platform utilizes a clean, modern, enterprise design system built on **Tailwind CSS**, **Lucide React** icons, and custom modular UI components.

---

## 1. Design Tokens & Styling

- **Typography**: Inter (`sans-serif`) imported via Google Fonts in `index.html`.
- **Palette**:
  - Primary / Brand: `#0066cc` (Blue-600) with hover `#0052a3` (Blue-700)
  - Surface Light: Slate-50 / White
  - Surface Dark: Navy-950 (`#0a0f1d`) / Navy-900 (`#111827`)
  - Accent / Status:
    - Green (Approved / Published): Emerald-500
    - Yellow (Pending Review): Amber-500
    - Red (Rejected / Error): Rose-500
    - Slate (Draft): Slate-500
- **Dark Mode**: Configured via Tailwind class strategy (`darkMode: 'class'`).

---

## 2. Reusable UI Components (`frontend/src/components/ui/`)

### 2.1 `Button.jsx`
Supports multiple visual variants and loading states:
- **Variants**: `primary`, `secondary`, `outline`, `danger`, `ghost`.
- **Sizes**: `sm`, `md`, `lg`.
- **Props**: `isLoading`, `icon`, `disabled`, `onClick`.

### 2.2 `Card.jsx`
Base container component supporting header, content, and footer slots:
- Consistent border radii (`rounded-xl`), shadows, and dark-mode border colors (`border-slate-200 dark:border-navy-800`).

### 2.3 `Badge.jsx`
Status pill indicator for content lifecycle and roles:
- `DRAFT`: Gray / Slate
- `PENDING_REVIEW`: Amber / Yellow
- `APPROVED`: Emerald / Green
- `REJECTED`: Rose / Red
- `PUBLISHED`: Blue / Indigo

### 2.4 `Modal.jsx`
Accessible overlay dialog with keyboard navigation (`Escape` dismissal), background backdrop blur, and scroll lock.
Used by:
- `PublishModal.jsx` (Buffer channel selection and scheduling)
- Rejection feedback modal in `AdminReviewPage.jsx`

---

## 3. Common Layout Components (`frontend/src/components/common/`)

- **`Header.jsx`**: Global top bar with search trigger, notification bell dropdown, theme mode toggle button, and user avatar menu.
- **`Sidebar.jsx`**: Responsive navigation bar with active route highlighting, role-aware navigation links (hides Admin Review and Employee Management for employees), and collapsible mobile drawer.
- **`MediaUploader.jsx`**: Drag-and-drop file upload zone supporting image previews, video formats, file-size validation, and progress indicators.
