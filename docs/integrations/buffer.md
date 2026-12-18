# Buffer GraphQL Social Media Publishing Integration

The platform uses **Buffer's GraphQL API** to publish approved content to social channels without storing individual social network credentials.

---

## 1. Overview & Architecture

- **API Endpoint**: `https://api.buffer.com`
- **Protocol**: GraphQL over HTTPS (via Axios)
- **Service Layer**: `backend/src/modules/publishing/buffer/buffer.client.ts` and `buffer.service.ts`

---

## 2. Environment Configuration

```env
# Required in backend/.env:
BUFFER_ENABLED=true
BUFFER_API_URL=https://api.buffer.com
BUFFER_API_KEY=your_buffer_access_token
BUFFER_ORGANIZATION_ID=your_organization_id
BUFFER_DEFAULT_ORGANIZATION_ID=your_organization_id
BUFFER_INSTAGRAM_CHANNEL_ID=optional_channel_id
BUFFER_FACEBOOK_CHANNEL_ID=optional_channel_id
BUFFER_TIMEOUT_MS=15000
```

---

## 3. GraphQL Operations

### 3.1 Account & Channel Discovery (`GetBufferAccount`)
```graphql
query GetBufferAccount {
  account {
    id
    email
    organizations {
      id
      name
      ownerEmail
      channels {
        id
        name
        displayName
        service
        isDisconnected
        avatar
      }
    }
  }
}
```

### 3.2 Post Creation & Scheduling (`CreatePost`)
```graphql
mutation CreatePost($input: CreatePostInput!) {
  createPost(input: $input) {
    ... on PostActionSuccess {
      post {
        id
        text
        status
        dueAt
      }
    }
    ... on MutationError {
      message
    }
  }
}
```

---

## 4. Platform Coverage & Channel Mapping
The `BufferClient` automatically maps Buffer `service` strings to system `PlatformType` enums:
- `service === "instagram"` -> `PlatformType.INSTAGRAM`
- `service === "facebook"` -> `PlatformType.FACEBOOK`
- `service === "linkedin"` -> `PlatformType.LINKEDIN`
- `service === "youtube"` -> `PlatformType.YOUTUBE`
