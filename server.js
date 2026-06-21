const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3456;

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const USAGE_FILE = path.join(__dirname, 'usage.json');
let usage = { totalTokens: 0, totalRequests: 0, byProvider: {}, byModel: {}, history: [] };

function loadUsage() {
  try { if (fs.existsSync(USAGE_FILE)) usage = JSON.parse(fs.readFileSync(USAGE_FILE, 'utf8')); } catch {}
}
function saveUsage() {
  try { fs.writeFileSync(USAGE_FILE, JSON.stringify(usage, null, 2)); } catch {}
}
loadUsage();

function trackUsage(provider, model, tokens, time) {
  usage.totalTokens += tokens;
  usage.totalRequests++;
  if (!usage.byProvider[provider]) usage.byProvider[provider] = { requests: 0, tokens: 0 };
  usage.byProvider[provider].requests++;
  usage.byProvider[provider].tokens += tokens;
  const modelKey = `${provider}/${model}`;
  if (!usage.byModel[modelKey]) usage.byModel[modelKey] = { requests: 0, tokens: 0 };
  usage.byModel[modelKey].requests++;
  usage.byModel[modelKey].tokens += tokens;
  usage.history.unshift({ time: Date.now(), provider, model, tokens, latency: time });
  if (usage.history.length > 100) usage.history = usage.history.slice(0, 100);
  saveUsage();
}

const PROVIDERS = {
  groq: {
    name: 'Groq', url: 'https://api.groq.com/openai/v1/chat/completions',
    models: ['llama-3.3-70b-versatile', 'llama-4-scout-17b-16e-instruct', 'llama-4-maverick-17b-128e-instruct', 'mixtral-8x7b-32768', 'gemma2-9b-it', 'deepseek-r1-distill-llama-70b'],
    getKey: () => process.env.GROQ_API_KEY, free: true, speed: 'fast',
    bestFor: ['general', 'coding', 'reasoning']
  },
  cerebras: {
    name: 'Cerebras', url: 'https://api.cerebras.ai/v1/chat/completions',
    models: ['llama-3.3-70b', 'llama-4-scout-17b-16e', 'qwen-2.5-32b', 'deepseek-r1-0528'],
    getKey: () => process.env.CEREBRAS_API_KEY, free: true, speed: 'fast',
    bestFor: ['general', 'coding']
  },
  openrouter: {
    name: 'OpenRouter', url: 'https://openrouter.ai/api/v1/chat/completions',
    models: ['meta-llama/llama-3.3-70b-instruct:free', 'qwen/qwen3-235b-a22b:free', 'deepseek/deepseek-r1:free', 'google/gemma-3-27b-it:free', 'microsoft/phi-4-reasoning:free'],
    getKey: () => process.env.OPENROUTER_API_KEY, free: true, speed: 'medium',
    bestFor: ['general', 'coding', 'reasoning', 'creative']
  },
  gemini: {
    name: 'Google Gemini', url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    models: ['gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-1.5-flash'],
    getKey: () => process.env.GEMINI_API_KEY, free: true, speed: 'fast',
    bestFor: ['general', 'multimodal', 'coding']
  },
  mistral: {
    name: 'Mistral AI', url: 'https://api.mistral.ai/v1/chat/completions',
    models: ['mistral-small-latest', 'mistral-large-latest', 'codestral-latest', 'open-mistral-nemo'],
    getKey: () => process.env.MISTRAL_API_KEY, free: true, speed: 'medium',
    bestFor: ['coding', 'general']
  },
  github: {
    name: 'GitHub Models', url: 'https://models.inference.ai.azure.com/chat/completions',
    models: ['gpt-4o', 'gpt-4o-mini', 'Llama-3.3-70B-Instruct', 'DeepSeek-R1', 'Phi-4'],
    getKey: () => process.env.GITHUB_TOKEN, free: true, speed: 'medium',
    bestFor: ['general', 'coding']
  },
  nvidia: {
    name: 'NVIDIA NIM', url: 'https://integrate.api.nvidia.com/v1/chat/completions',
    models: ['meta/llama-3.3-70b-instruct', 'mistralai/mistral-large-2-instruct', 'deepseek-ai/deepseek-r1'],
    getKey: () => process.env.NVIDIA_API_KEY, free: true, speed: 'medium',
    bestFor: ['reasoning', 'general']
  },
  huggingface: {
    name: 'HuggingFace', url: 'https://api-inference.huggingface.co/models/',
    models: ['meta-llama/Llama-3.3-70B-Instruct', 'Qwen/Qwen3-235B-A22B', 'microsoft/Phi-4'],
    getKey: () => process.env.HF_API_KEY, free: true, speed: 'slow',
    bestFor: ['general']
  },
  pollinations: {
    name: 'Pollinations', url: 'https://text.pollinations.ai/',
    models: ['openai', 'openai-large', 'gemini', 'mistral', 'llama'],
    getKey: () => null, free: true, speed: 'medium',
    bestFor: ['general', 'creative', 'multimodal']
  },
  kluster: {
    name: 'Kluster AI', url: 'https://api.kluster.ai/v1/chat/completions',
    models: ['deepseek-ai/DeepSeek-R1', 'meta-llama/Llama-4-Maverick-17B-128E-Instruct', 'Qwen/Qwen3-235B-A22B'],
    getKey: () => process.env.KLUSTER_API_KEY, free: true, speed: 'medium',
    bestFor: ['reasoning', 'general']
  },
  llm7: {
    name: 'LLM7.io', url: 'https://api.llm7.io/v1/chat/completions',
    models: ['DeepSeek-R1', 'Qwen2.5-Coder-32B-Instruct', 'Gemini-Flash-Lite'],
    getKey: () => process.env.LLM7_API_KEY, free: true, speed: 'medium',
    bestFor: ['coding', 'general']
  },
  zhipu: {
    name: 'Zhipu AI', url: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    models: ['glm-4-flash', 'glm-4.7-flash', 'glm-4.5-flash'],
    getKey: () => process.env.ZHIPU_API_KEY, free: true, speed: 'medium',
    bestFor: ['general', 'multimodal']
  }
};

const chatHistory = new Map();

function getProvider(name) { return PROVIDERS[name] || PROVIDERS.pollinations; }

function autoRoute(messages, preferredTask) {
  const text = messages.map(m => m.content).join(' ').toLowerCase();
  let task = preferredTask || 'general';
  if (!preferredTask) {
    if (text.match(/code|function|bug|fix|refactor|implement|api|sql|debug/)) task = 'coding';
    else if (text.match(/reason|think|explain|analyze|compare|evaluate/)) task = 'reasoning';
    else if (text.match(/write|story|poem|creative|imagine|brainstorm/)) task = 'creative';
    else if (text.match(/image|draw|picture|photo|illustration/)) task = 'multimodal';
  }
  const candidates = Object.entries(PROVIDERS)
    .filter(([k, p]) => p.bestFor.includes(task) && (p.getKey() || k === 'pollinations'))
    .sort((a, b) => {
      const speedOrder = { fast: 0, medium: 1, slow: 2 };
      return speedOrder[a[1].speed] - speedOrder[b[1].speed];
    });
  return candidates.length > 0 ? candidates[0][0] : 'pollinations';
}

async function callOpenAI(provider, messages, model) {
  const p = getProvider(provider);
  const apiKey = p.getKey();
  if (!apiKey && provider !== 'pollinations') throw new Error(`${p.name} requires API key`);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  const res = await fetch(p.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {}),
      ...(provider === 'openrouter' ? { 'HTTP-Referer': 'https://github.com/ai-router', 'X-Title': 'ai-router' } : {})
    },
    body: JSON.stringify({ model: model || p.models[0], messages, temperature: 0.7, max_tokens: 2048 }),
    signal: controller.signal
  });
  clearTimeout(timeout);
  if (!res.ok) { const e = await res.text(); throw new Error(`${p.name} error ${res.status}: ${e.slice(0, 200)}`); }
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  const tokens = (data.usage?.total_tokens) || (content?.split(/\s+/).length || 0);
  return { content, tokens, model: model || p.models[0] };
}

async function callPollinations(messages, model) {
  const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=${model || 'openai'}&json=true`, { signal: controller.signal });
  clearTimeout(timeout);
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || data.response || JSON.stringify(data);
  const tokens = content.split(/\s+/).length;
  return { content, tokens, model: model || 'openai' };
}

app.post('/api/chat', async (req, res) => {
  const start = Date.now();
  try {
    const { messages, provider, model, task, sessionId = 'default' } = req.body;
    if (!messages || !Array.isArray(messages)) return res.status(400).json({ error: 'messages array required' });
    const hist = chatHistory.get(sessionId) || [];
    const allMessages = [...hist, ...messages].slice(-20);
    chatHistory.set(sessionId, allMessages);
    const selectedProvider = provider || autoRoute(messages, task);
    let result;
    if (selectedProvider === 'pollinations') {
      result = await callPollinations(allMessages, model);
    } else {
      result = await callOpenAI(selectedProvider, allMessages, model);
    }
    trackUsage(selectedProvider, result.model, result.tokens, Date.now() - start);
    chatHistory.get(sessionId).push({ role: 'assistant', content: result.content });
    res.json({ reply: result.content, provider: getProvider(selectedProvider).name, model: result.model, tokens: result.tokens, latency: Date.now() - start });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, model = 'flux', width = 1024, height = 1024 } = req.body;
    if (!prompt) return res.status(400).json({ error: 'prompt required' });
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?model=${model}&width=${width}&height=${height}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    const imgRes = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!imgRes.ok) throw new Error('Image generation failed');
    const buffer = await imgRes.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    trackUsage('pollinations', 'image-gen', 0, Date.now());
    res.json({ image: `data:${imgRes.headers.get('content-type')};base64,${base64}`, url, model });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/providers', (req, res) => {
  res.json(Object.entries(PROVIDERS).map(([id, p]) => ({
    id, name: p.name, models: p.models, free: p.free, speed: p.speed,
    configured: !!p.getKey() || id === 'pollinations', bestFor: p.bestFor
  })));
});

app.get('/api/usage', (req, res) => res.json(usage));

app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '2.0.0', providers: Object.keys(PROVIDERS).length }));

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => {
  console.log(`\n  ╔══════════════════════════════════════════════╗`);
  console.log(`  ║  AI Router v2.0                             ║`);
  console.log(`  ║  http://localhost:${PORT}                      ║`);
  console.log(`  ╚══════════════════════════════════════════════╝\n`);
  console.log(`  12 providers: Groq, Cerebras, OpenRouter, Gemini, Mistral,`);
  console.log(`  GitHub, NVIDIA, HuggingFace, Pollinations, Kluster, LLM7, Zhipu`);
  console.log(`  Auto-routing, token tracking, no API key needed\n`);
});
