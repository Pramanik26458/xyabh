# LangChain Integration

The platform utilizes **LangChain Core** (`@langchain/core`) and **LangChain Groq** (`@langchain/groq`) for prompt templating, schema-enforced structured generation, and message history orchestration.

---

## 1. Architecture & Packages

```json
{
  "dependencies": {
    "@langchain/core": "^1.5.0",
    "@langchain/groq": "^1.3.2"
  }
}
```

---

## 2. Key Capabilities Implemented

1. **System & Human Message Abstractions**:
   - `SystemMessage`: Enforces persona ("MHTECHIN Content Specialist"), output format restrictions (strict JSON), and platform guidelines.
   - `HumanMessage`: Injects sanitized user topic and tone preferences.
   - `AIMessage`: Represents conversational turns in multi-turn chat sessions.
2. **Schema-Enforced JSON Output**:
   - The LLM is instructed to emit strict JSON matching `platformContentOutputSchema`.
   - Zod validates the raw output string:
   ```typescript
   const parsed = platformContentOutputSchema.safeParse(jsonPayload);
   if (!parsed.success) {
     throw new AppError('AI model output did not match expected platform schema.', 502, 'AI_SCHEMA_VALIDATION_FAILED');
   }
   ```
3. **Conversational Multi-Turn Chat**:
   - `ai.service.ts` converts message history arrays from the frontend into typed LangChain message objects, preserving conversation context up to 10 turns.
