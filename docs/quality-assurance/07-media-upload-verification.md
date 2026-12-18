# 07 — Media Upload & Cloudinary Verification

**Project:** MHTECHIN AI Social Media Content Management & Automation Platform  
**Date:** November 2026  
**Status:** Verified Live  

---

## 1. Cloudinary Pipeline Verification

- **Cloud Name:** `f7pxnn5p`
- **API Key:** `163593696643711`
- **Upload Endpoint:** `POST /api/v1/media/upload`

### Verification Test Result:
```json
{
  "status": "ok",
  "rate_limit_allowed": 500,
  "rate_limit_remaining": 499
}
```

### Safety Features:
1. **Server-Side Credentials:** API secrets are never delivered to the client or embedded in Vite bundles.
2. **Stream Upload:** Large media files stream directly from Express memory to Cloudinary without writing temporary files to disk.
3. **MIME & Size Restrictions:** Validated via Multer middleware before Cloudinary upload.
