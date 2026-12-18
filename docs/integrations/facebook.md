# Facebook Integration

This document details Facebook Page publishing.

---

## 1. Integration Status
- **Current Pathway**: **Fully Functional via Buffer**
- **Connected Account Type**: Facebook Company / Business Page managed through Meta Business Suite.

---

## 2. Technical Details

- **Character Limit**: 5,000 characters.
- **Media**: Single or multiple image attachments, video demonstrations, and open-graph link previews.
- **Publishing Provider**: Configured in `.env` via `FACEBOOK_PUBLISHING_PROVIDER=buffer`.
- **Permissions Required**: `pages_manage_posts`, `pages_read_engagement` granted to the Buffer Facebook app during account connection.
