# Social Media Publishing API Reference (Buffer)

Base Path: `/api/v1/buffer` (also mounted on `/api/v1/publishing/buffer`)

All publishing endpoints require Bearer token authentication and `Role.ADMIN` authorization.

---

## 1. Verify Buffer Connection & Health
Tests credentials against the Buffer GraphQL API, returns current organization details, and reports connected channels.

- **Method**: `GET`
- **Path**: `/api/v1/buffer/verify`
- **Authorization**: `ADMIN` only
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Buffer connection verified successfully.",
  "data": {
    "connected": true,
    "authenticated": true,
    "organization": {
      "id": "org-67890",
      "name": "PostKaro Media",
      "ownerEmail": "social@postkaro.com"
    },
    "channels": [
      {
        "channelId": "chn-instagram-01",
        "name": "PostKaro Engineering",
        "displayName": "postkaro_engineering",
        "service": "instagram",
        "targetPlatform": "INSTAGRAM",
        "isConnected": true
      },
      {
        "channelId": "chn-facebook-02",
        "name": "PostKaro Official Page",
        "displayName": "PostKaro Technologies",
        "service": "facebook",
        "targetPlatform": "FACEBOOK",
        "isConnected": true
      }
    ],
    "platformCoverage": {
      "connectedPlatforms": ["INSTAGRAM", "FACEBOOK"],
      "missingPlatforms": ["LINKEDIN", "YOUTUBE"],
      "totalExpectedPlatforms": 4,
      "coveragePercentage": "50%"
    },
    "verifiedAt": "2026-11-25T11:30:00.000Z"
  }
}
```

---

## 2. List Connected Channels
Retrieves the active channels for the organization.

- **Method**: `GET`
- **Path**: `/api/v1/buffer/channels`
- **Authorization**: `ADMIN` only
- **Response (200 OK)**: Returns list of connected channel objects with service names and IDs.

---

## 3. Publish Approved Content
Dispatches approved content to connected Buffer channels.

- **Method**: `POST`
- **Path**: `/api/v1/buffer/publish`
- **Authorization**: `ADMIN` only
- **Request Body**:
```json
{
  "contentItemId": "cnt-101",
  "mode": "shareNow",
  "selectedPlatforms": ["INSTAGRAM", "FACEBOOK"]
}
```
*For scheduled releases, set `"mode": "customScheduled"` and include `"scheduledFor": "2026-11-26T14:00:00.000Z"`.*

- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Content successfully submitted to Buffer publishing queue.",
  "data": {
    "contentItemId": "cnt-101",
    "totalPlatformsTargeted": 2,
    "successCount": 2,
    "failureCount": 0,
    "results": [
      {
        "platform": "INSTAGRAM",
        "channelId": "chn-instagram-01",
        "success": true,
        "externalPostId": "buf-post-987",
        "status": "QUEUED"
      },
      {
        "platform": "FACEBOOK",
        "channelId": "chn-facebook-02",
        "success": true,
        "externalPostId": "buf-post-988",
        "status": "QUEUED"
      }
    ]
  }
}
```
