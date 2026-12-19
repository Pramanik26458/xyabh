# Media Management API Reference

Base Path: `/api/v1/media`

---

## 1. Upload Media Asset
Streams an image or video file directly to Cloudinary CDN and records metadata in PostgreSQL.

- **Method**: `POST`
- **Path**: `/api/v1/media/upload`
- **Content-Type**: `multipart/form-data`
- **Authorization**: Authenticated
- **Form Field**: `file` (Binary file)
- **Constraints**:
  - Images: JPEG, PNG, WebP, GIF (Max: 15MB)
  - Videos: MP4, MOV, WebM (Max: 100MB)
- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Media uploaded successfully to Cloudinary CDN.",
  "data": {
    "id": "med-1",
    "originalFilename": "architecture_diagram.png",
    "mediaType": "IMAGE",
    "mimeType": "image/png",
    "url": "http://res.cloudinary.com/...",
    "secureUrl": "https://res.cloudinary.com/postkaro/image/upload/v1/postkaro_cms/content/abc123.png",
    "cloudinaryPublicId": "postkaro_cms/content/abc123",
    "bytes": 245120,
    "sizeFormatted": "239.4 KB",
    "width": 1920,
    "height": 1080
  }
}
```

---

## 2. List Media Assets
Lists media assets uploaded by the current user.

- **Method**: `GET`
- **Path**: `/api/v1/media`
- **Authorization**: Authenticated
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "med-1",
        "originalFilename": "architecture_diagram.png",
        "mediaType": "IMAGE",
        "secureUrl": "https://res.cloudinary.com/...",
        "sizeFormatted": "239.4 KB",
        "createdAt": "2026-11-25T11:00:00.000Z"
      }
    ]
  }
}
```

---

## 3. Delete Media Asset
Removes the asset from Cloudinary CDN and deletes the database record.

- **Method**: `DELETE`
- **Path**: `/api/v1/media/:id`
- **Authorization**: Author or `ADMIN`
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Media asset deleted successfully."
}
```
