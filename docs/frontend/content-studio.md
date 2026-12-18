# Content Studio & Multi-Platform Editor

The Content Studio (`frontend/src/pages/ContentStudioPage.jsx`) is the primary authoring environment for drafting, formatting, and generating multi-platform social content.

---

## 1. Overview & Capabilities

The Content Studio enables creators to craft a single master topic and generate tailored, platform-compliant copy for:
- **LinkedIn** (Professional insights, technical depth, formatting)
- **Instagram** (Visual hooks, lifestyle/engineering culture, hashtag sets)
- **Facebook** (Community discussion, company updates, link previews)
- **YouTube** (Video titles, descriptions, timestamp outlines)
- **Email Newsletter** (Long-form technical digests, clear subject lines)
- **Website Newsletter** (SEO-structured company blog articles)

---

## 2. Key Components & Implementation

- **Source File**: `frontend/src/pages/ContentStudioPage.jsx`
- **Media Component**: `frontend/src/components/common/MediaUploader.jsx`
- **State Store**: `useContentStore` (`frontend/src/store/contentStore.js`)
- **API Services**:
  - `aiApi.js`: Calls `/api/v1/ai/generate`, `/rewrite`, `/improve`, `/hashtags`.
  - `contentApi.js`: Calls `/api/v1/content` (create, update, submit).
  - `mediaApi.js`: Streams media files to `/api/v1/media/upload`.

---

## 3. Core Features

### 3.1 AI Generation Toolbar
- **Topic Input**: Captures the subject or theme of the post.
- **Tone Selector**: Supports `Professional`, `Casual`, `Technical`, `Promotional`, `Thought Leadership`.
- **Include Research Checkbox**: Queries Tavily for verified real-time sources before calling Groq.
- **Quick AI Actions**:
  - `Improve Copy`: Enhances formatting, readability, and hook strength.
  - `Generate Hashtags`: Suggests relevant tags based on the active platform content.
  - `Rewrite Copy`: Rephrases content with targeted instructions (e.g., "Make more concise").

### 3.2 Platform Tabs & Character Limits
Each platform maintains its own editor tab with live character count validation:
| Platform | Character Limit | Focus |
|---|---|---|
| LinkedIn | 3,000 | Thought leadership & engineering practices |
| Instagram | 2,200 | Engaging hook, line breaks, hashtag block |
| Facebook | 5,000 | Community engagement & links |
| YouTube | 5,000 | Video synopsis & reference links |
| Email Newsletter | 10,000 | Comprehensive article with subject line |
| Website Newsletter | 10,000 | In-depth technical guide |

### 3.3 Media Attachment
Using `MediaUploader.jsx`, authors can attach images (JPEG, PNG, WebP) or videos (MP4, MOV). Assets are validated client-side and uploaded directly to Cloudinary CDN via the backend media route.

### 3.4 Draft Saving & Editorial Submission
- **Save Draft**: Saves state to PostgreSQL via `POST /api/v1/content` or `PATCH /api/v1/content/:id`. Status remains `DRAFT`.
- **Submit for Review**: Invokes `POST /api/v1/content/:id/submit`. Transitions status to `PENDING_REVIEW`, notifies admins, and locks the draft from employee edits during the review window.
