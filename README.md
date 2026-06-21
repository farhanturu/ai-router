# AI Router

> Local AI hub — free providers, no API key needed. Chat, generate images, route to the best AI.

![Status](https://img.shields.io/badge/status-active-brightgreen?style=flat-square)
![Providers](https://img.shields.io/badge/providers-4-blue?style=flat-square)
![Free](https://img.shields.io/badge/100%25-free-brightgreen?style=flat-square)

## Live Demo

**https://farhanturu.github.io/ai-router/**

## What is AI Router?

A local AI server that routes your requests to the best free AI providers. One server, multiple AIs, zero cost.

## Features

- **Chat** — Talk to multiple AI models
- **Image Generation** — Create images with Pollinations.ai
- **Smart Routing** — Automatically picks the best provider
- **Session Memory** — Remembers conversation context
- **OpenAI Compatible** — Works with any OpenAI SDK
- **Web UI** — Beautiful chat interface
- **Zero Config** — Works without API keys

## Providers

| Provider | Models | Free | API Key |
|----------|--------|------|---------|
| **Groq** | Llama 3.3 70B, Mixtral, Gemma | Yes | Optional |
| **OpenRouter** | Llama, Qwen, DeepSeek, Gemma | Yes | Optional |
| **HuggingFace** | Llama, Qwen, Phi-4 | Yes | Optional |
| **Pollinations** | GPT, Flux (images) | Yes | Not needed |

## Quick Start

```bash
git clone https://github.com/farhanturu/ai-router.git
cd ai-router
npm install
npm start
```

Open `http://localhost:3456`

## With API Keys (More Models)

```bash
# Groq (free, fast)
export GROQ_API_KEY=your_key_here

# OpenRouter (free, many models)
export OPENROUTER_API_KEY=your_key_here

npm start
```

Get free keys:
- Groq: https://console.groq.com
- OpenRouter: https://openrouter.ai

## API Usage

### Chat
```bash
curl -X POST http://localhost:3456/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'
```

### Image Generation
```bash
curl -X POST http://localhost:3456/api/generate-image \
  -H "Content-Type: application/json" \
  -d '{"prompt":"a sunset over mountains"}'
```

### List Providers
```bash
curl http://localhost:3456/api/providers
```

## OpenAI Compatible

Use with any OpenAI SDK:

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:3456/api",
    api_key="not-needed"
)

response = client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    messages=[{"role": "user", "content": "Hello"}]
)
```

## Integrations

### VS Code / Cursor
Add to settings.json:
```json
{
  "openai.apiBase": "http://localhost:3456/api",
  "openai.apiKey": "not-needed"
}
```

### OpenCode CLI
```bash
export OPENAI_BASE_URL=http://localhost:3456/api
export OPENAI_API_KEY=not-needed
```

## Project Structure

```
ai-router/
├── server.js           # Backend server
├── package.json        # Dependencies
└── public/
    └── index.html      # Web UI
```

## License

MIT

---

*Built by PaongLabs AI Agent*
