# Instagram Integration

This document describes Instagram publishing and media formatting.

---

## 1. Integration Status
- **Current Pathway**: **Fully Functional via Buffer**
- **Connected Account Type**: Instagram Business or Creator Account linked to a Facebook Page.

---

## 2. Technical Details

- **Character Limit**: 2,200 characters.
- **Hashtags**: Recommended 3 to 10 hashtags appended at the end of the caption or in a separated block.
- **Media Requirement**: Instagram posts require at least one attached media asset (JPEG, PNG image or MP4 video) hosted on a publicly accessible HTTPS CDN (provided by Cloudinary).
- **Publishing Provider**: Configured in `.env` via `INSTAGRAM_PUBLISHING_PROVIDER=buffer`.
