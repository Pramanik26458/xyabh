# AI Studio API Reference

Base Path: `/api/v1/ai`

All endpoints require Bearer token authentication and are protected by the `aiGeneralRateLimiter` (30 requests/minute per IP) and a 100KB body limit.

---

## 1. Generate Multi-Platform Content
Generates tailored copy across requested platforms from a topic, optionally integrating Tavily live search.

- **Method**: `POST`
- **Path**: `/api/v1/ai/generate`
- **Request Body**:
```json
{
  "topic": "Migrating Legacy Monoliths to Event-Driven Microservices with Kafka",
  "tone": "technical",
  "platforms": ["LINKEDIN", "INSTAGRAM", "EMAIL_NEWSLETTER"],
  "includeResearch": true
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "platform": "LINKEDIN",
        "caption": "Deconstructing monolithic databases without data inconsistency...",
        "hashtags": "#Microservices #Kafka #SystemDesign",
        "charCount": 850,
        "charLimit": 3000,
        "status": "success"
      },
      {
        "platform": "INSTAGRAM",
        "caption": "Why distributed transactions are hard (and how Saga pattern solves it)...",
        "hashtags": "#SoftwareEngineering #TechStack",
        "charCount": 380,
        "charLimit": 2200,
        "status": "success"
      }
    ],
    "research": {
      "used": true,
      "sources": [
        { "title": "Kafka Architecture Guide", "url": "https://kafka.apache.org" }
      ]
    }
  }
}
```

---

## 2. Rewrite & Improve Content
Enhances formatting, readability, and hook strength for existing copy.

- **Method**: `POST`
- **Path**: `/api/v1/ai/rewrite` (or `/api/v1/ai/improve`)
- **Request Body**:
```json
{
  "content": "Draft copy to be improved...",
  "instruction": "Add a stronger opening hook and format key takeaways as bullet points."
}
```
- **Response (200 OK)**: Returns rewritten text with improved clarity.

---

## 3. Generate Hashtags
Suggests relevant, SEO-ready hashtags for a topic or post body.

- **Method**: `POST`
- **Path**: `/api/v1/ai/hashtags`
- **Request Body**:
```json
{
  "topic": "Kubernetes Pod Autoscaling",
  "platform": "LINKEDIN",
  "count": 5
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "hashtags": ["#Kubernetes", "#DevOps", "#CloudComputing", "#Docker", "#SRE"]
  }
}
```

---

## 4. AI Chat Assistant
Conversational assistant for brainstorms and technical inquiries.

- **Method**: `POST`
- **Path**: `/api/v1/ai/chat`
- **Request Body**:
```json
{
  "message": "Give me 3 technical newsletter topic ideas on API security.",
  "history": [
    { "sender": "user", "text": "Hello" },
    { "sender": "ai", "text": "Hello! What would you like to create today?" }
  ]
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "reply": "Here are 3 compelling API security topics for enterprise newsletters:\n1. Zero-Trust API Gateways with OAuth2 & Mutual TLS\n2. Preventing BOLA/BFLA in Modern REST APIs\n3. Rate Limiting Strategies: Token Bucket vs Leaky Bucket in Redis"
  }
}
```
