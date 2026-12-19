# Document 04: API Request & Response JSON Examples

This document specifies concrete JSON schemas, request payloads, success responses, and error structures for all endpoints identified in Document 03.

---

## 1. Authentication Endpoints

### 1.1 `POST /api/v1/auth/login`

#### Request:
```json
{
  "email": "alex.vance@postkaro.com",
  "password": "SecureEnterprisePassword123!"
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_6741dfa92841",
      "name": "Alex Vance",
      "email": "alex.vance@postkaro.com",
      "role": "EMPLOYEE",
      "jobTitle": "Staff Solutions Architect",
      "avatar": "https://res.cloudinary.com/postkaro/image/upload/v1700000000/avatars/alex-vance.jpg"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfNjc0MWRmYTkyODQxIiwicm9sZSI6IkVNUExPWUVFIiwiZXhwIjoxNzA0MDY3MjAwfQ.sample_signature"
  },
  "message": "Login successful"
}
```
*Note: The server must also set an HTTP-only, secure, `SameSite=Strict` cookie containing the `refreshToken`.*

#### Error Response (`401 Unauthorized`):
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "The email or password provided is incorrect."
  }
}
```

---

## 2. Dashboard Analytics

### 2.1 `GET /api/v1/dashboard/stats`

#### Request:
```http
GET /api/v1/dashboard/stats HTTP/1.1
Authorization: Bearer <accessToken>
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "counts": {
      "total": 48,
      "draft": 14,
      "pendingReview": 6,
      "approved": 12,
      "published": 16
    },
    "platformCoverage": [
      { "id": "linkedin", "name": "LinkedIn", "count": 32, "percentage": 67 },
      { "id": "instagram", "name": "Instagram", "count": 21, "percentage": 44 },
      { "id": "facebook", "name": "Facebook", "count": 18, "percentage": 38 },
      { "id": "youtube", "name": "YouTube", "count": 11, "percentage": 23 },
      { "id": "email_newsletter", "name": "Email Newsletter", "count": 15, "percentage": 31 },
      { "id": "website_newsletter", "name": "Website Newsletter", "count": 19, "percentage": 40 }
    ],
    "recentActivities": [
      {
        "id": "act_9812",
        "actor": {
          "id": "usr_6741dfa92841",
          "name": "Alex Vance",
          "role": "Staff Solutions Architect"
        },
        "action": "submitted for review",
        "targetTitle": "Architecting Scalable Microservices with Node.js & Kubernetes",
        "targetId": "cnt_101",
        "timestamp": "2026-11-23T14:15:00Z",
        "type": "info"
      },
      {
        "id": "act_9811",
        "actor": {
          "id": "usr_admin_cto",
          "name": "Chief Technology Officer",
          "role": "ADMIN"
        },
        "action": "approved",
        "targetTitle": "Zero-Trust Security Framework in Cloud Native Infrastructure",
        "targetId": "cnt_103",
        "timestamp": "2026-11-23T11:00:00Z",
        "type": "success"
      }
    ]
  }
}
```

---

## 3. Media Upload (Cloudinary)

### 3.1 `POST /api/v1/media/upload`

#### Request:
```http
POST /api/v1/media/upload HTTP/1.1
Authorization: Bearer <accessToken>
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW

------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="file"; filename="k8s-architecture-diagram.png"
Content-Type: image/png

(binary image data)
------WebKitFormBoundary7MA4YWxkTrZu0gW--
```

#### Success Response (`201 Created`):
```json
{
  "success": true,
  "data": {
    "id": "med_8391024",
    "name": "k8s-architecture-diagram.png",
    "type": "image",
    "size": "1.4 MB",
    "bytes": 1468006,
    "url": "https://res.cloudinary.com/postkaro/image/upload/v1732389100/content/k8s-architecture-diagram.png",
    "secureUrl": "https://res.cloudinary.com/postkaro/image/upload/v1732389100/content/k8s-architecture-diagram.png",
    "cloudinaryPublicId": "content/k8s-architecture-diagram_xyz123",
    "format": "png",
    "width": 1920,
    "height": 1080
  },
  "message": "Media asset uploaded successfully"
}
```

#### Error Response (`400 Bad Request` - Oversized File):
```json
{
  "success": false,
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "Image files must not exceed 15MB. Video files must not exceed 100MB."
  }
}
```

---

## 4. Content Operations

### 4.1 `POST /api/v1/content` (Create Draft or Submit for Review)

#### Request Payload:
```json
{
  "title": "Architecting Scalable Microservices with Node.js & Kubernetes",
  "status": "pending_review",
  "platforms": ["linkedin", "youtube", "website_newsletter"],
  "media": [
    {
      "id": "med_8391024",
      "name": "k8s-architecture-diagram.png",
      "type": "image",
      "size": "1.4 MB",
      "url": "https://res.cloudinary.com/postkaro/image/upload/v1732389100/content/k8s-architecture-diagram.png",
      "cloudinaryPublicId": "content/k8s-architecture-diagram_xyz123"
    }
  ],
  "platformData": {
    "linkedin": {
      "caption": "Scaling distributed enterprise workloads requires deep insight into container orchestration and resilient service meshes. At PostKaro, our engineering team migrated high-throughput ingestion pipelines to Kubernetes, achieving 42% cost reduction and 99.99% service availability.",
      "hashtags": "#PostKaro #Kubernetes #Microservices #CloudEngineering #DevOps",
      "description": "",
      "subject": ""
    },
    "youtube": {
      "caption": "Building Resilient Kubernetes Ingestion Pipelines [Walkthrough]",
      "description": "0:00 - Introduction\n02:15 - Architecture Overview\n06:40 - Cluster Autoscaling\n12:10 - Production Benchmark Results",
      "hashtags": "#PostKaro #Kubernetes #TechWalkthrough",
      "subject": ""
    },
    "website_newsletter": {
      "subject": "Deep Dive: Microservices Architecture Patterns for Enterprise Systems",
      "description": "Modern enterprise systems demand architectures capable of scaling on demand while isolating fault domains. In this comprehensive technical breakdown, we examine service discovery, circuit breaking, and event-driven communication protocols implemented for Tier-1 clients.",
      "caption": "",
      "hashtags": "#CloudNative #PostKaro #SoftwareEngineering"
    }
  }
}
```

#### Success Response (`201 Created`):
```json
{
  "success": true,
  "data": {
    "id": "cnt_101",
    "title": "Architecting Scalable Microservices with Node.js & Kubernetes",
    "status": "pending_review",
    "author": {
      "id": "usr_6741dfa92841",
      "name": "Alex Vance",
      "role": "Staff Solutions Architect",
      "avatar": "https://res.cloudinary.com/postkaro/image/upload/v1700000000/avatars/alex-vance.jpg"
    },
    "platforms": ["linkedin", "youtube", "website_newsletter"],
    "media": [
      {
        "id": "med_8391024",
        "name": "k8s-architecture-diagram.png",
        "type": "image",
        "size": "1.4 MB",
        "url": "https://res.cloudinary.com/postkaro/image/upload/v1732389100/content/k8s-architecture-diagram.png"
      }
    ],
    "platformData": { ... },
    "createdAt": "2026-11-23T14:15:00.000Z",
    "updatedAt": "2026-11-23T14:15:00.000Z"
  },
  "message": "Content successfully submitted for admin review"
}
```

#### Error Response (`422 Unprocessable Entity` - Character Limit Exceeded):
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Platform content validation failed",
    "details": [
      {
        "field": "platformData.instagram.caption",
        "message": "Instagram caption exceeds 2,200 character limit (current: 2,410 characters)."
      }
    ]
  }
}
```

---

## 5. Admin Governance Operations

### 5.1 `POST /api/v1/content/:id/approve`

#### Request:
```http
POST /api/v1/content/cnt_101/approve HTTP/1.1
Authorization: Bearer <adminAccessToken>
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "id": "cnt_101",
    "title": "Architecting Scalable Microservices with Node.js & Kubernetes",
    "status": "approved",
    "approvedAt": "2026-11-23T14:45:00.000Z",
    "reviewedBy": {
      "id": "usr_admin_cto",
      "name": "Chief Technology Officer"
    },
    "rejectionReason": null
  },
  "message": "Content successfully approved for publication"
}
```

### 5.2 `POST /api/v1/content/:id/reject`

#### Request:
```json
{
  "rejectionReason": "The post needs quantitative benchmarks comparing throughput before and after the Kubernetes migration. Also, add the #CloudArchitecture tag on LinkedIn."
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "id": "cnt_101",
    "title": "Architecting Scalable Microservices with Node.js & Kubernetes",
    "status": "rejected",
    "rejectedAt": "2026-11-23T14:45:00.000Z",
    "reviewedBy": {
      "id": "usr_admin_cto",
      "name": "Chief Technology Officer"
    },
    "rejectionReason": "The post needs quantitative benchmarks comparing throughput before and after the Kubernetes migration. Also, add the #CloudArchitecture tag on LinkedIn."
  },
  "message": "Content rejected and returned to author with feedback"
}
```

#### Error Response (`400 Bad Request` - Missing Rejection Reason):
```json
{
  "success": false,
  "error": {
    "code": "REJECTION_REASON_REQUIRED",
    "message": "A rejection reason of at least 10 characters must be provided to guide the author."
  }
}
```

---

## 6. AI Microservice Operations

### 6.1 `POST /api/v1/ai/generate-caption`

#### Request:
```json
{
  "title": "Autonomous AI Agents in Enterprise Systems",
  "platform": "linkedin",
  "tone": "thought_leader",
  "keywords": "guardrails, tool-calling, sandboxing"
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "caption": "Most organizations treat autonomous AI agents as an experimental novelty. That is a costly misconception.\n\nWhen we analyze production-grade agent swarms at PostKaro, one trait stands out: strict boundary controls before tool execution.\n\nKey pillars of enterprise agentic deployment:\n1. Sandboxed runtime execution\n2. Real-time telemetry on output drift\n3. Enforced human-in-the-loop validation checkpoints\n\nHow is your organization approaching production AI safety? Share your thoughts below.",
    "suggestedHashtags": "#PostKaro #EnterpriseAI #AgenticAI #CloudEngineering #SoftwareArchitecture"
  }
}
```

### 6.2 `POST /api/v1/ai/chat`

#### Request:
```json
{
  "message": "Draft a LinkedIn post announcing our new zero-trust infrastructure audit service.",
  "history": []
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "reply": "Here is an enterprise-grade LinkedIn post tailored for PostKaro:\n\n🛡️ **Announcing the PostKaro Zero-Trust Cloud Audit**\n\nPerimeter security is obsolete. Modern enterprises operate across hybrid clouds where every microservice interaction requires verifiable identity.\n\nOur engineering team is launching the **PostKaro Zero-Trust Cloud Audit**:\n• Comprehensive mTLS and service mesh verification\n• Least-privilege RBAC automated enforcement\n• Post-quantum cryptographic cipher suite readiness\n\nIs your infrastructure fortified against lateral movement?\n\n#PostKaro #Cybersecurity #ZeroTrust #CloudSecurity #EnterpriseTech",
    "suggestedAction": "send_to_studio",
    "generatedContent": {
      "title": "PostKaro Zero-Trust Cloud Infrastructure Audit",
      "platforms": ["linkedin", "website_newsletter"],
      "content": "🛡️ Announcing the PostKaro Zero-Trust Cloud Audit\n\nPerimeter security is obsolete..."
    }
  }
}
```

---

## 7. Trend Discovery Operations

### 7.1 `GET /api/v1/trends`

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": [
    {
      "id": "tr_101",
      "topic": "Agentic Workflows in Enterprise SaaS",
      "industry": "Artificial Intelligence",
      "growth": "+148%",
      "relevance": "High Priority",
      "relevanceScore": 96,
      "summary": "Enterprises are transitioning from simple prompt chat widgets to autonomous agent swarms executing multi-step ERP and CRM workflows with human verification gates.",
      "source": "Gartner Tech Trends 2026",
      "sourceUrl": "https://www.gartner.com",
      "keyTags": ["AgenticAI", "WorkflowAutomation", "LLMOrchestration", "Enterprise"],
      "suggestedIdeas": [
        "How PostKaro implements human-in-the-loop guardrails for agentic systems",
        "The death of manual data entry: Autonomous CRM sync architecture",
        "Benchmark study: Agentic vs Traditional API integrations in Fintech"
      ]
    }
  ]
}
```
