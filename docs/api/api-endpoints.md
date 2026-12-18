# Document 03: Complete REST API Specification

## 1. Overview & Base Conventions

- **Base URL**: `https://api.mhtechin.com/api/v1` (Production) or `http://localhost:5000/api/v1` (Local Development)
- **Content-Type**: `application/json` (except file uploads which use `multipart/form-data`)
- **Authentication**: Bearer Token in `Authorization` header (`Authorization: Bearer <jwt_access_token>`)
- **Standard Success Response Format**:
  ```json
  {
    "success": true,
    "data": { ... },
    "message": "Human readable confirmation (optional)",
    "meta": { "total": 42, "page": 1, "limit": 10 } // for paginated lists
  }
  ```
- **Standard Error Response Format**:
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Title is required and must be at least 5 characters.",
      "details": [ ... ]
    }
  }
  ```

---

## 2. Authentication & User Management Endpoints

### 2.1 Register New Employee / User
- **HTTP Method**: `POST`
- **URL**: `/auth/register`
- **Purpose**: Creates a new user account (defaults to `EMPLOYEE` role).
- **Auth Required**: No (Public) or Admin-Invited [NEEDS CONFIRMATION: Open registration vs invite-only]
- **Required Role**: None
- **Request Body**: `{ name, email, password, role? }`
- **Frontend Page**: Login / Onboarding Modal

### 2.2 Login User
- **HTTP Method**: `POST`
- **URL**: `/auth/login`
- **Purpose**: Authenticates user credentials and issues JWT access token and refresh cookie.
- **Auth Required**: No (Public)
- **Required Role**: None
- **Request Body**: `{ email, password }`
- **Frontend Page**: Login View / Auth Interceptor

### 2.3 Get Current User Profile
- **HTTP Method**: `GET`
- **URL**: `/auth/me`
- **Purpose**: Retrieves the currently authenticated user's profile details.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Frontend Page**: App Header (avatar, name, role)

### 2.4 Refresh Access Token
- **HTTP Method**: `POST`
- **URL**: `/auth/refresh`
- **Purpose**: Exchanges a valid HTTP-only refresh token cookie for a new short-lived access token.
- **Auth Required**: Yes (Refresh Token Cookie)
- **Required Role**: None
- **Frontend Page**: Axios Response Interceptor

### 2.5 Logout
- **HTTP Method**: `POST`
- **URL**: `/auth/logout`
- **Purpose**: Invalidates the current session and clears the refresh token cookie.
- **Auth Required**: Yes
- **Required Role**: None
- **Frontend Page**: Header User Dropdown

---

## 3. Dashboard & Analytics Endpoints

### 3.1 Get Dashboard Metrics & Analytics
- **HTTP Method**: `GET`
- **URL**: `/dashboard/stats`
- **Purpose**: Returns aggregate statistics for content status counts, platform coverage, and recent activities.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Query Parameters**: None
- **Frontend Page**: Dashboard (`/`)

### 3.2 Get Recent Activity Audit Trail
- **HTTP Method**: `GET`
- **URL**: `/dashboard/activities`
- **Purpose**: Retrieves a chronological feed of recent content actions across the organization.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Query Parameters**: `limit` (default: 10, max: 50)
- **Frontend Page**: Dashboard (`/`)

---

## 4. Media Management Endpoints (Cloudinary)

### 4.1 Upload Media File (Direct Multipart Upload)
- **HTTP Method**: `POST`
- **URL**: `/media/upload`
- **Purpose**: Receives an image or video file via `multipart/form-data`, uploads it directly to Cloudinary, extracts metadata, creates a `MediaAsset` document in MongoDB, and returns the asset object.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Content-Type**: `multipart/form-data`
- **Form Field**: `file` (single binary file, images up to 15MB, videos up to 100MB)
- **Frontend Page**: Content Studio (`MediaUploader.jsx`)

### 4.2 Delete Media Asset
- **HTTP Method**: `DELETE`
- **URL**: `/media/:id`
- **Purpose**: Deletes the media asset from Cloudinary by `public_id` and removes or marks the `MediaAsset` document deleted in MongoDB.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` (owner) or `ADMIN`
- **Frontend Page**: Content Studio (`MediaUploader.jsx` remove button)

---

## 5. Content Management (CRUD & Workflow) Endpoints

### 5.1 List Content Items (Paginated & Filtered)
- **HTTP Method**: `GET`
- **URL**: `/content`
- **Purpose**: Retrieves a filtered, paginated list of content campaigns based on status, platform, and search query.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Query Parameters**:
  - `status`: Optional filter (`draft`, `pending_review`, `approved`, `rejected`, `published`)
  - `platform`: Optional filter (`linkedin`, `instagram`, `facebook`, `youtube`, `email_newsletter`, `website_newsletter`)
  - `search`: Keyword query matching `title`, `platformData.*.caption`, or hashtags
  - `page`: Integer (default: 1)
  - `limit`: Integer (default: 10)
  - `sortBy`: String (`createdAt`, `updatedAt`, `title` - default: `createdAt`)
  - `order`: `asc` or `desc` (default: `desc`)
- **Frontend Page**: My Content (`/my-content`)

### 5.2 Get Content Item by ID
- **HTTP Method**: `GET`
- **URL**: `/content/:id`
- **Purpose**: Retrieves full details of a specific content campaign, including media array and channel-specific copy.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` (owner or public) or `ADMIN`
- **Frontend Page**: Content Preview Modal, Content Studio (when loading an existing draft)

### 5.3 Create New Content (Draft or Direct Submit)
- **HTTP Method**: `POST`
- **URL**: `/content`
- **Purpose**: Creates a new campaign record. If `status === 'pending_review'`, it is submitted to the review queue immediately; if `status === 'draft'`, it remains a draft.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Request Body**:
  - `title`: String (required)
  - `status`: `'draft'` or `'pending_review'`
  - `platforms`: Array of strings (required, at least 1)
  - `media`: Array of media objects `[{ id, name, type, size, url, cloudinaryPublicId }]`
  - `platformData`: Object mapping platform IDs to their content objects
- **Frontend Page**: Content Studio (`/studio`) Save Draft & Submit for Review

### 5.4 Update Content Item
- **HTTP Method**: `PUT`
- **URL**: `/content/:id`
- **Purpose**: Updates an existing content item. Only items with `status === 'draft'` or `status === 'rejected'` can be updated by employees.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` (owner) or `ADMIN`
- **Request Body**: Same schema as Create.
- **Frontend Page**: Content Studio (`/studio`)

### 5.5 Submit Content Item for Review
- **HTTP Method**: `POST`
- **URL**: `/content/:id/submit`
- **Purpose**: Explicitly transitions an existing `draft` or `rejected` content item to `pending_review`.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` (owner) or `ADMIN`
- **Frontend Page**: Content Studio (`/studio`), My Content (`/my-content`)

### 5.6 Delete Content Item
- **HTTP Method**: `DELETE`
- **URL**: `/content/:id`
- **Purpose**: Deletes a content item from the repository.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` (owner) or `ADMIN`
- **Frontend Page**: My Content (`/my-content`)

---

## 6. Admin Governance & Approval Endpoints

### 6.1 Get Pending Review Queue
- **HTTP Method**: `GET`
- **URL**: `/admin/review-queue`
- **Purpose**: Returns all items currently awaiting administrative review (`status === 'pending_review'`).
- **Auth Required**: Yes
- **Required Role**: `ADMIN`
- **Frontend Page**: Admin Review (`/admin-review`)

### 6.2 Approve Content Item
- **HTTP Method**: `POST`
- **URL**: `/content/:id/approve`
- **Purpose**: Transitions status from `pending_review` to `approved`. Records `reviewedBy` and `approvedAt`.
- **Auth Required**: Yes
- **Required Role**: `ADMIN` strictly
- **Request Body**: None (or optional admin note)
- **Frontend Page**: Admin Review (`/admin-review`)

### 6.3 Reject Content Item with Feedback
- **HTTP Method**: `POST`
- **URL**: `/content/:id/reject`
- **Purpose**: Transitions status from `pending_review` to `rejected`. Saves mandatory `rejectionReason`, `reviewedBy`, and `rejectedAt`.
- **Auth Required**: Yes
- **Required Role**: `ADMIN` strictly
- **Request Body**: `{ rejectionReason: string }` (minimum 10 characters)
- **Frontend Page**: Admin Review (`/admin-review` rejection modal)

### 6.4 Publish Content Item
- **HTTP Method**: `POST`
- **URL**: `/content/:id/publish`
- **Purpose**: Transitions status from `approved` to `published`. Records `publishedAt` and initializes `metrics`.
- **Auth Required**: Yes
- **Required Role**: `ADMIN` [NEEDS CONFIRMATION: Can employees publish their own approved posts, or is publishing restricted to Admins?]
- **Frontend Page**: My Content (`/my-content`) "Publish Now" button

---

## 7. AI Content Operations Endpoints (Node.js -> FastAPI Proxy)

All AI endpoints are exposed through Express at `/api/v1/ai/...` and forwarded internally to the FastAPI microservice.

### 7.1 Generate Platform Caption
- **HTTP Method**: `POST`
- **URL**: `/ai/generate-caption`
- **Purpose**: Generates platform-aware copy for a specific channel based on campaign title, tone, and keywords.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Request Body**: `{ title: string, platform: string, tone?: string, keywords?: string }`
- **Frontend Page**: Content Studio ("AI Generate" button)

### 7.2 Rewrite Caption
- **HTTP Method**: `POST`
- **URL**: `/ai/rewrite-caption`
- **Purpose**: Refines and rewrites an existing caption for clarity, conciseness, or a specific instruction.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Request Body**: `{ caption: string, instruction?: string }`
- **Frontend Page**: Content Studio ("Rewrite" button)

### 7.3 Improve Caption
- **HTTP Method**: `POST`
- **URL**: `/ai/improve-caption`
- **Purpose**: Injects enterprise hooks, structured bullet points, and high-converting CTAs into existing copy.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Request Body**: `{ caption: string }`
- **Frontend Page**: Content Studio ("Improve" button)

### 7.4 Generate Hashtags
- **HTTP Method**: `POST`
- **URL**: `/ai/generate-hashtags`
- **Purpose**: Generates 5-8 channel-specific technical hashtags.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Request Body**: `{ title: string, platform: string }`
- **Frontend Page**: Content Studio ("Generate Hashtags" button)

### 7.5 AI Content Assistant Chat
- **HTTP Method**: `POST`
- **URL**: `/ai/chat`
- **Purpose**: Conversational multi-turn assistant with prompt suggestions and structured content extraction.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Request Body**: `{ message: string, history: Array<{ sender: 'user' | 'ai', text: string }> }`
- **Frontend Page**: AI Content Assistant (`/ai-assistant`)

---

## 8. Trend Discovery Endpoints

### 8.1 Get Curated Trends
- **HTTP Method**: `GET`
- **URL**: `/trends`
- **Purpose**: Returns active tech trends with growth metrics, summaries, source links, and suggested campaign ideas.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Query Parameters**: `industry`, `relevance`, `search`
- **Frontend Page**: Trend Discovery (`/trends`)

### 8.2 Trigger Real-Time Trend Research (On-Demand AI + Tavily)
- **HTTP Method**: `POST`
- **URL**: `/trends/research`
- **Purpose**: Triggers a Tavily web search and Groq LLM synthesis to identify emerging enterprise software trends.
- **Auth Required**: Yes
- **Required Role**: `EMPLOYEE` or `ADMIN`
- **Request Body**: `{ query: string, industry?: string }`
- **Frontend Page**: Trend Discovery (`/trends`)
