# Publishing Interface

The Publishing Interface (`frontend/src/components/common/PublishModal.jsx`) enables administrators to schedule and publish approved content to social channels via Buffer.

---

## 1. Overview & Key Files

- **Modal Component**: `frontend/src/components/common/PublishModal.jsx`
- **Parent View**: `frontend/src/pages/AdminReviewPage.jsx`
- **API Endpoint**: `POST /api/v1/buffer/publish`

---

## 2. Publishing Workflow & Options

### 2.1 Channel Discovery & Verification
When the Publish Modal opens:
- Calls `GET /api/v1/buffer/verify` to confirm active Buffer connectivity.
- Lists all connected channels (e.g., MHTECHIN Instagram Business Account, Facebook Page).
- Displays channel avatar, platform badge, and connection health status.

### 2.2 Mode Selection
1. **Share Now (`shareNow`)**:
   - Immediately dispatches the post to the connected social platforms.
2. **Custom Scheduled (`customScheduled`)**:
   - Displays a date-time picker.
   - Enforces scheduling at least 15 minutes into the future.
   - Buffer handles timed delivery to social media networks.

### 2.3 Media URL Inclusion
Media attached in the Content Studio and uploaded to Cloudinary CDN are automatically resolved to public `secureUrl` endpoints and attached to the Buffer post payload.
