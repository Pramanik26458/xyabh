# Media Management Module

The Media Management Module handles asset uploads, validation, Cloudinary CDN delivery, and media association with multi-platform content posts.

---

## 1. Module Overview
- **Name**: `media`
- **Location**: `backend/src/modules/media/`
- **Status**: **Fully Implemented**
- **Business Purpose**: Allows content creators to attach high-resolution graphics and video demonstrations to multi-platform social posts.

---

## 2. Architecture & File Structure

```text
backend/src/modules/media/
├── media.controller.ts    # Multer file intake and asset retrieval endpoints
├── media.routes.ts        # Route registrations with single-file upload middleware
├── media.schema.ts        # MIME type and file-size constraints
└── media.service.ts       # Cloudinary streaming, format conversion, and DB persistence
```

---

## 3. Upload & Format Specifications

- **Allowed Image Formats**: JPEG, PNG, WebP, GIF (Max size: **15MB**)
- **Allowed Video Formats**: MP4, MOV, WebM (Max size: **100MB**)
- **Storage Provider**: Cloudinary CDN (Folder: `mhtechin_cms/content`)
- **Metadata Captured**: Original filename, MIME type, format, byte size, width, height, duration (for video), and public secure URL.

---

## 4. Endpoints & API Reference

| Method | Path | Role | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/media/upload` | Authenticated | Uploads media file to Cloudinary and saves metadata. |
| `GET` | `/api/v1/media` | Authenticated | Lists uploaded media assets for the current user. |
| `GET` | `/api/v1/media/:id` | Authenticated | Retrieves asset details by ID. |
| `DELETE` | `/api/v1/media/:id` | Author / `ADMIN` | Deletes asset from Cloudinary CDN and PostgreSQL. |
