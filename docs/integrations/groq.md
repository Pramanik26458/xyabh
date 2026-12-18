# Groq Cloud LLM Integration

The platform leverages **Groq Cloud** for high-throughput, low-latency Large Language Model inference.

---

## 1. Overview & Architecture

- **SDK**: `@langchain/groq` (`ChatGroq`)
- **Configured Model**: `GROQ_MODEL` (Defaults to `openai/gpt-oss-120b` or Llama 3 70B/8B)
- **Service Layer**: `backend/src/modules/ai/ai.service.ts`

---

## 2. Environment Configuration

```env
# Required in backend/.env:
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b
AI_MAX_TOKENS=2048
AI_TEMPERATURE=0.7
AI_TIMEOUT_MS=30000
```

---

## 3. Implementation Details

Groq is invoked through LangChain messages:
```typescript
const model = new ChatGroq({
  apiKey: env.GROQ_API_KEY,
  model: env.GROQ_MODEL,
  temperature: env.AI_TEMPERATURE,
  maxTokens: env.AI_MAX_TOKENS,
});

const response = await model.invoke([
  new SystemMessage(systemInstruction),
  new HumanMessage(sanitizedUserPrompt),
]);
```

### Fallback & Error Handling
- **Real Failures**: In production, if Groq encounters quota exhaustion (429) or upstream outage, the service throws an explicit HTTP 502 `AI_PROVIDER_ERROR` (never returning silent placeholder text).
- **Offline / Development**: When `GROQ_API_KEY` is omitted, the service returns formatted deterministic mock content marked with `isFallback: true` and `provider: 'offline_fallback'`.
