# 06 — Buffer & Social Publishing Integration

**Project:** PostKaro AI Social Media Content Management & Automation Platform  
**Date:** November 2026  
**Status:** Implemented & Verified  

---

## 1. Buffer Account & Channel Verification

The backend connects directly to Buffer's public GraphQL API (`https://api.buffer.com`) using server-side credentials:

- **Organization ID:** `6b053ad2d04f860354b47e0b`
- **Connected Channels:**
  1. **Facebook Page:** "MACE TECH IN" (`channelId: 6b053de68541f09ecb85e706`)
  2. **Instagram Profile:** "_m_a_ce_" (`channelId: 6b053baf8541f09ecb85d57a`)
- **Unconnected Platforms:**
  - **LinkedIn:** Not connected in Buffer account. The platform UI truthfully marks LinkedIn as "Not Configured" rather than faking publishing.
  - **YouTube:** Buffer does not support YouTube videos through standard channels; requires direct Google OAuth integration.

---

## 2. Publishing Workflow & GraphQL Mutation

When an admin publishes an approved post:

1. Admin clicks **"Publish via Buffer"** on an approved post.
2. `<PublishModal />` opens, queries `/api/v1/publishing/buffer/channels`, and renders connected channels.
3. Admin selects target channels (Facebook, Instagram) and specifies mode (`shareNow` or `customScheduled`).
4. Admin submits, triggering `POST /api/v1/publishing/buffer/publish`.
5. Backend verifies the item is in `APPROVED` status.
6. Backend maps platforms to their respective Buffer `channelId`.
7. Backend executes the Buffer `createPost` GraphQL mutation:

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

8. If media is attached, public URLs are passed as `{ assets: [{ image: { url } }] }`.
9. The backend creates/updates records in `publishing_jobs` with status `PUBLISHED` or `FAILED`.
10. `PlatformContent.publishStatus` is updated to `PUBLISHED`.
11. An immutable audit record is logged in `activity_logs`.
12. The frontend displays the live publication results.
