# AI Assistant Interface

The AI Assistant (`frontend/src/pages/AIAssistantPage.jsx`) provides an interactive chat interface for brainstorming content ideas, drafting post copy, and conducting technical research.

---

## 1. Overview & Capabilities

- **Source File**: `frontend/src/pages/AIAssistantPage.jsx`
- **State Store**: `useChatStore` (`frontend/src/store/chatStore.js`)
- **API Service**: `aiApi.chat` (`POST /api/v1/ai/chat`)

---

## 2. Interface Elements

### 2.1 Chat Conversation Stream
- **Sender Avatars**: Distinct visual treatment for user prompts and assistant responses.
- **Markdown Rendering**: Formatted code blocks, bullet points, and bold text.
- **Action Buttons**: Direct "Copy to Clipboard" and "Send to Content Studio" shortcuts.

### 2.2 Suggested Prompts
A list of pre-configured corporate prompt pills enables one-click inquiries:
- *"Write an engaging LinkedIn post about our new Autonomous AI Agents service"*
- *"Generate a technical newsletter summary on Kubernetes cost optimization"*
- *"Suggest 5 viral tech hashtags for cloud architecture & DevOps"*
- *"Create an Instagram caption highlighting MHTECHIN's engineering culture"*
- *"Draft a YouTube video description for an enterprise API security tutorial"*

---

## 3. Scope Guardrails & Action Refusal
When users prompt the assistant for out-of-scope tasks or privileged administrative actions, the UI displays domain-specific refusal cards:
- **Administrative actions refusal**: Informs the user that user management, approval decisions, and publishing must be performed through the dedicated dashboard pages.
- **Draft privacy protection**: Informs the user that the assistant cannot read or modify other employees' private drafts.
