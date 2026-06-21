# AI Router v2

> 12 free AI providers, auto-routing, token tracking, beautiful dashboard. No API key needed.

![Status](https://img.shields.io/badge/v2.0-new-brightgreen?style=flat-square)
![Providers](https://img.shields.io/badge/providers-12-blue?style=flat-square)
![Free](https://img.shields.io/badge/100%25-free-brightgreen?style=flat-square)
![Auto-Route](https://img.shields.io/badge/auto--routing-smart-purple?style=flat-square)

## What is AI Router?

A local AI hub that connects to 12 free AI providers. One server, multiple AIs, zero cost. Smart routing picks the best provider for each task.

## Features

- **12 Free Providers** — Groq, Cerebras, OpenRouter, Gemini, Mistral, GitHub, NVIDIA, HuggingFace, Pollinations, Kluster, LLM7, Zhipu
- **Auto-Routing** — Automatically picks the fastest provider for your task type
- **Token Tracking** — Track usage across all providers
- **Image Generation** — Create images with Pollinations.ai
- **Beautiful Dashboard** — Real-time stats, usage charts, provider status
- **OpenAI Compatible** — Works with any OpenAI SDK
- **Zero Config** — Works without API keys (Pollinations)

## Quick Start

```bash
git clone https://github.com/farhanturu/ai-router.git
cd ai-router
npm install
npm start
```

Open `http://localhost:3456`

## Providers

| Provider | Models | Speed | Free | Key Needed |
|----------|--------|-------|------|------------|
| **Groq** | Llama 3.3, Llama 4, Mixtral, Gemma | 🟢 Fast | Yes | Optional |
| **Cerebras** | Llama 3.3, Llama 4, Qwen3, DeepSeek | 🟢 Fast | Yes | Optional |
| **OpenRouter** | Llama, Qwen3, DeepSeek, Gemma | 🟡 Medium | Yes | Optional |
| **Gemini** | Gemini 2.0/2.5 Flash | 🟢 Fast | Yes | Optional |
| **Mistral** | Mistral Small/Large, Codestral | 🟡 Medium | Yes | Optional |
| **GitHub** | GPT-4o, Llama, DeepSeek, Phi-4 | 🟡 Medium | Yes | Optional |
| **NVIDIA** | Llama, Mistral, DeepSeek | 🟡 Medium | Yes | Optional |
| **HuggingFace** | Llama, Qwen, Phi-4 | 🔴 Slow | Yes | Optional |
| **Pollinations** | GPT, Gemini, Mistral, Llama | 🟡 Medium | Yes | No |
| **Kluster** | DeepSeek, Llama 4, Qwen3 | 🟡 Medium | Yes | Optional |
| **LLM7** | DeepSeek, Qwen, Gemini | 🟡 Medium | Yes | Optional |
| **Zhipu** | GLM-4 Flash | 🟡 Medium | Yes | Optional |

## Auto-Routing

The router automatically picks the best provider based on your task:

| Task | Best Providers |
|------|----------------|
| **Coding** | Groq → Cerebras → Mistral → GitHub |
| **Reasoning** | NVIDIA → OpenRouter → Kluster → Cerebras |
| **Creative** | OpenRouter → Pollinations |
| **General** | Groq → Gemini → Cerebras → Pollinations |

Set `provider: "auto"` or leave it empty to enable auto-routing.

## API Usage

### Chat
```bash
curl -X POST http://localhost:3456/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Write a Python function to sort a list"}]}'
```

### Image Generation
```bash
curl -X POST http://localhost:3456/api/generate-image \
  -H "Content-Type: application/json" \
  -d '{"prompt":"cyberpunk city at sunset","model":"flux"}'
```

### List Providers
```bash
curl http://localhost:3456/api/providers
```

### Usage Stats
```bash
curl http://localhost:3456/api/usage
```

## Environment Variables (Optional)

```bash
# Any of these unlock more models
export GROQ_API_KEY=your_key
export CEREBRAS_API_KEY=your_key
export OPENROUTER_API_KEY=your_key
export GEMINI_API_KEY=your_key
export MISTRAL_API_KEY=your_key
export GITHUB_TOKEN=your_key
export NVIDIA_API_KEY=your_key
export HF_API_KEY=your_key
export KLUSTER_API_KEY=your_key
export LLM7_API_KEY=your_key
export ZHIPU_API_KEY=your_key
```

Get free keys:
- Groq: https://console.groq.com
- Cerebras: https://cloud.cerebras.ai
- OpenRouter: https://openrouter.ai
- Gemini: https://aistudio.google.com
- Mistral: https://console.mistral.ai

## VS Code / Cursor Integration

```json
{
  "openai.apiBase": "http://localhost:3456/api",
  "openai.apiKey": "not-needed"
}
```

## Project Structure

```
ai-router/
├── server.js           # Backend (12 providers, auto-routing, tracking)
├── package.json        # Dependencies
├── usage.json          # Usage data (auto-created)
├── .gitignore          # Git ignore
└── public/
    └── index.html      # Dashboard UI
```

## License

MIT

---

*Built by PaongLabs AI Agent*
