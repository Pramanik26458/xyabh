# Analytics & Performance Tracking Module (Planned)

The Analytics & Reporting Module is a planned capability on the product roadmap to track engagement metrics, post reach, audience growth, and content performance across platforms.

---

## 1. Module Overview
- **Name**: `analytics`
- **Status**: **Planned / In Roadmap**
- **Implementation Reality**:
  - The core content lifecycle (creation, review, approval, and Buffer publishing) is fully implemented.
  - Social media engagement metrics (likes, shares, comments, click-through rates, impression counts) are scheduled for Phase 5 development following production social account connections.

---

## 2. Planned Functional Capabilities

1. **Per-Post Engagement Aggregation**:
   - Polling Buffer analytics and native platform APIs (LinkedIn Analytics API, Meta Graph API for Instagram/Facebook, YouTube Data API v3).
   - Metrics to capture: Impressions, reach, engagement rate, shares, comments, link clicks.
2. **Author Performance Leaderboards**:
   - Tracking top-performing posts by employee.
   - Identifying highest-converting topics and optimal publishing hours.
3. **AI Content Effectiveness Scoring**:
   - Correlating AI prompt tones and hashtags with resulting social reach.
   - Recommending optimal post lengths based on historic post performance.

---

## 3. Proposed Database Schema Additions

```prisma
model PostAnalytics {
  id              String        @id @default(uuid())
  publishingJobId String        @unique
  platform        PlatformType
  impressions     Int           @default(0)
  reach           Int           @default(0)
  likes           Int           @default(0)
  comments        Int           @default(0)
  shares          Int           @default(0)
  clicks          Int           @default(0)
  engagementRate  Float         @default(0.0)
  lastSyncedAt    DateTime      @default(now())

  publishingJob PublishingJob @relation(fields: [publishingJobId], references: [id], onDelete: Cascade)

  @@index([platform])
  @@map("post_analytics")
}
```

---

## 4. Current Workarounds
In the interim, administrators can view post delivery confirmations and external post URLs directly in the Admin Review interface and monitor engagement natively through Buffer's dashboard.
