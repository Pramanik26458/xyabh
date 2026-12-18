# Application Data Flow

This document outlines the primary data lifecycles, state transitions, and integration sequences across the MHTECHIN platform.

---

## 1. Authentication & Two-Step OTP Verification Flow

```mermaid
sequenceDiagram
    autonumber
    actor Employee as Employee / Admin
    participant UI as React Client (LoginPage)
    participant AuthAPI as Auth Controller (/api/v1/auth)
    participant AuthService as Auth Service
    participant EmailService as Email / SMTP Service
    participant DB as PostgreSQL (Prisma)

    Employee->>UI: Enter Email & Password
    UI->>AuthAPI: POST /api/v1/auth/login { email, password }
    AuthAPI->>AuthService: login(credentials)
    AuthService->>DB: Query User & verify bcrypt password
    alt Password Invalid or Account Deactivated
        AuthService-->>UI: 401 INVALID_CREDENTIALS or 403 ACCOUNT_DEACTIVATED
    else Credentials Valid
        AuthService->>AuthService: Generate 6-digit OTP & Hash
        AuthService->>DB: Save hashed OTP in email_verification_tokens
        AuthService->>EmailService: sendVerificationOtp(email, otp)
        EmailService-->>Employee: Delivery of 6-digit verification code
        AuthService-->>UI: 200 OK { requiresOtp: true, email }
    end

    Employee->>UI: Enter 6-digit OTP
    UI->>AuthAPI: POST /api/v1/auth/verify-otp { email, otp }
    AuthAPI->>AuthService: verifyLoginOtp(email, otp)
    AuthService->>DB: Verify OTP hash, expiry & attempts (< 5)
    AuthService->>AuthService: Generate Access Token (15m) & Refresh Token (7d)
    AuthService->>DB: Persist hashed Refresh Token
    AuthService-->>UI: 200 OK { accessToken, user } + Set-Cookie: mhtechin_refresh_token
    UI->>UI: Store access token, update useAuthStore
```

---

## 2. AI Content Studio Generation Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Content Creator
    participant Studio as ContentStudioPage
    participant AIAPI as AI Controller (/api/v1/ai)
    participant AIService as AI Service
    participant Tavily as Tavily Web Search API
    participant Groq as Groq Cloud (LLM API)

    User->>Studio: Input Topic, Tone, & Select Target Platforms
    Studio->>AIAPI: POST /api/v1/ai/generate { topic, tone, platforms, includeResearch }
    AIAPI->>AIService: generateContent(payload)
    AIService->>AIService: sanitizePromptInput(topic)

    opt Live Research Enabled
        AIService->>Tavily: POST /search { query: topic }
        Tavily-->>AIService: Return verified sources, URLs, & snippets
    end

    AIService->>Groq: ChatGroq Invoke (Multi-Platform Generation Prompt)
    Groq-->>AIService: Structured JSON response
    AIService->>AIService: Validate with platformContentOutputSchema (Zod)
    
    alt Groq Failure or Timeout
        AIService-->>Studio: 502 AI_PROVIDER_ERROR (or offline fallback in dev mode)
    else Generation Successful
        AIService-->>Studio: 200 OK { items: [...platformContents], research }
    end
    Studio->>Studio: Populate per-platform tabs with generated copy & hashtags
```

---

## 3. Editorial Review & Approval Lifecycle

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Author creates content item
    DRAFT --> DRAFT: Author edits title, copy, or attaches media
    DRAFT --> PENDING_REVIEW: Author calls POST /content/:id/submit
    
    state PENDING_REVIEW {
        [*] --> Queue: In Admin Review Queue
        Queue --> UnderReview: Admin inspects platform copy
    }

    PENDING_REVIEW --> APPROVED: Admin calls POST /content/:id/approve
    PENDING_REVIEW --> REJECTED: Admin calls POST /content/:id/reject with reason

    REJECTED --> DRAFT: Author revises rejected draft
    APPROVED --> SCHEDULED: Publishing scheduled via Buffer
    APPROVED --> PUBLISHED: Immediate publishing completed
    SCHEDULED --> PUBLISHED: Scheduled time reached & published
    
    PUBLISHED --> [*]
```

---

## 4. Multi-Platform Buffer Publishing Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrator
    participant UI as PublishModal (AdminReviewPage)
    participant PubAPI as Publishing Controller (/api/v1/buffer)
    participant PubService as Buffer Publishing Service
    participant DB as PostgreSQL
    participant Buffer as Buffer GraphQL API

    Admin->>UI: Select Channels & Publish Mode ("shareNow" / "customScheduled")
    UI->>PubAPI: POST /api/v1/buffer/publish { contentItemId, mode, scheduledFor }
    PubAPI->>PubService: publishApprovedContent(params)
    PubService->>DB: Verify contentItem is APPROVED and not deleted
    PubService->>Buffer: verifyConnection() -> Fetch verified channel IDs
    
    loop For each target platform
        PubService->>Buffer: mutation CreatePost($input: CreatePostInput)
        Buffer-->>PubService: PostActionSuccess { post: { id, status, dueAt } }
        PubService->>DB: Create PublishingJob record & update PlatformContent status
    end

    PubService-->>UI: 200 OK { results: [...perPlatformPublishResults] }
    UI->>UI: Refresh review queue and update item publish badges
```
