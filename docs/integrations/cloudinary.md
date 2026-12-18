# Cloudinary Media Storage & CDN Integration

The platform integrates **Cloudinary** for image and video asset uploads, transformations, and global CDN delivery.

---

## 1. Overview & Architecture

- **SDK**: `cloudinary` v2 Node.js SDK
- **Upload Strategy**: In-memory Multer buffer streaming (`upload_stream`)
- **Service Layer**: `backend/src/config/cloudinary.ts` and `backend/src/modules/media/media.service.ts`

---

## 2. Environment Configuration

```env
# Required in backend/.env:
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 3. Upload & Streaming Pipeline

```typescript
export const uploadBufferToCloudinary = (
  buffer: Buffer,
  options: { folder?: string; resource_type?: 'image' | 'video' | 'auto' } = {}
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || 'mhtechin_cms/content',
        resource_type: options.resource_type || 'auto',
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error('Cloudinary upload returned empty response'));
        resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};
```

### Stored Metadata
Once uploaded, the asset's `cloudinaryPublicId`, `secureUrl`, format, dimensions, and byte size are persisted in `media_assets` in PostgreSQL.
