# Entity-Relationship Diagrams (ERD)

This document visualizes the relational schema of the MHTECHIN platform.

---

## 1. Comprehensive Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ EmailVerificationToken : "receives"
    User ||--o{ RefreshToken : "holds"
    User ||--o{ PasswordResetToken : "requests"
    User ||--o{ ContentItem : "authors"
    User ||--o{ ContentItem : "reviews"
    User ||--o{ MediaAsset : "uploads"
    User ||--o{ SocialAccount : "connects"
    User ||--o{ ActivityLog : "performs"
    User ||--o{ Notification : "receives"
    User ||--o{ ContentReview : "submits"
    User ||--o{ ContentReview : "conducts"

    ContentItem ||--|{ PlatformContent : "contains"
    ContentItem ||--o{ ContentMedia : "associates"
    MediaAsset ||--o{ ContentMedia : "attached_to"
    ContentItem ||--o{ PublishingJob : "triggers"
    ContentItem ||--o{ ContentReview : "tracks"
    SocialAccount ||--o{ PublishingJob : "publishes_through"

    User {
        string id PK
        string email UK
        string name
        string passwordHash
        Role role
        string jobTitle
        boolean isActive
        datetime emailVerifiedAt
    }

    EmailVerificationToken {
        string id PK
        string userId FK
        string otpHash
        datetime expiresAt
        int attempts
    }

    RefreshToken {
        string id PK
        string userId FK
        string tokenHash UK
        datetime expiresAt
        datetime revokedAt
    }

    ContentItem {
        string id PK
        string title
        string brief
        ContentStatus status
        int contentVersion
        string authorId FK
        string reviewerId FK
        string rejectionReason
        datetime submittedAt
        datetime approvedAt
        datetime publishedAt
        datetime deletedAt
    }

    PlatformContent {
        string id PK
        string contentItemId FK
        PlatformType platform
        string caption
        string description
        string subject
        string hashtags
        int charLimit
        PublishStatus publishStatus
    }

    MediaAsset {
        string id PK
        string originalFilename
        MediaType mediaType
        string secureUrl
        string cloudinaryPublicId UK
        int bytes
        int width
        int height
    }

    ContentMedia {
        string id PK
        string contentItemId FK
        string mediaAssetId FK
        int orderIndex
    }

    PublishingJob {
        string id PK
        string contentItemId FK
        string socialAccountId FK
        PlatformType platform
        PublishStatus status
        datetime scheduledFor
        datetime publishedAt
        string externalPostId
        string externalPostUrl
    }

    ContentReview {
        string id PK
        string contentItemId FK
        string submittedById FK
        string reviewerId FK
        ReviewAction action
        string reason
        int contentVersion
        json snapshot
    }

    Notification {
        string id PK
        string userId FK
        string title
        string message
        string type
        boolean isRead
    }
```
