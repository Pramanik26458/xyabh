# LinkedIn Integration

This document describes the architecture and current implementation state of LinkedIn publishing.

---

## 1. Integration Status
- **Current Pathway**: **Supported via Buffer** (when a LinkedIn company page or profile is connected to the organization's Buffer account).
- **Direct OAuth2 Pathway**: **Scaffolded in Configuration**. Direct OAuth credentials exist in `.env.example`, but primary production publishing routes through Buffer.

---

## 2. Configuration Parameters

```env
# Direct LinkedIn configuration (Optional):
LINKEDIN_ENABLED=false
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
LINKEDIN_REDIRECT_URI=http://localhost:5000/api/v1/auth/linkedin/callback
LINKEDIN_ORGANIZATION_ID=your_linkedin_organization_id
LINKEDIN_API_VERSION=202304
LINKEDIN_POST_AS=organization
```

---

## 3. Content Specifications

- **Character Limit**: 3,000 characters.
- **Formatting**: Supports line breaks, bullet characters, bold unicode, and up to 5 strategic hashtags.
- **Media**: Single image (PNG/JPEG) or video (MP4) attachments via Cloudinary CDN URLs.
