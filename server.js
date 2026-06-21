const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3456;

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const PROVIDERS = {
  groq: {
    name: 'Groq',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768', 'gemma2-9b-it'],
    getKey: () => process.env.GROQ_API_KEY,
    free: true
  },
  openrouter: {
    name: 'OpenRouter',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    models: ['meta-llama/llama-3.3-70b-instruct:free', 'qwen/qwen3-235b-a22b:free', 'deepseek/deepseek-chat-v3-0324:free', 'google/gemma-3-27b-it:free'],
    getKey: () => process.env.OPENROUTER_API_KEY,
    free: true
  },
  huggingface: {
    name: 'HuggingFace',
    url: 'https://api-inference.huggingface.co/models/',
    models: ['meta-llama/Llama-3.3-70B-Instruct', 'Qwen/Qwen3-235B-A22B', 'microsoft/Phi-4'],
    getKey: () => process.env.HF_API_KEY,
    free: true
  },
  pollinations: {
    name: 'Pollinations',
    url: 'https://text.pollinations.ai/',
    models: ['openai'],
    getKey: () => null,
    free: true
  }
};

const chatHistory = new Map();

function getProvider(name) {
  return PROVIDERS[name] || PROVIDERS.groq;
}

async function callGroq(messages, model, apiKey) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  const res = await fetch(PROVIDERS.groq.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: 2048 }),
    signal: controller.signal
  });
  clearTimeout(timeout);
  if (!res.ok) throw new Error(`Groq error: ${res.status}`);
  const data = await res.json();
  return data.choices[0].message.content;
}

async function callOpenRouter(messages, model, apiKey) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  const res = await fetch(PROVIDERS.openrouter.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://github.com/ai-router',
      'X-Title': 'ai-router'
    },
    body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: 2048 }),
    signal: controller.signal
  });
  clearTimeout(timeout);
  if (!res.ok) throw new Error(`OpenRouter error: ${res.status}`);
  const data = await res.json();
  return data.choices[0].message.content;
}

async function callPollinations(messages) {
  const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai&json=true`, {
      signal: controller.signal
    });
    clearTimeout(timeout);
    const data = await res.json();
    return data.choices?.[0]?.message?.content || data.response || JSON.stringify(data);
  } catch (e) {
    clearTimeout(timeout);
    throw e;
  }
}

async function callHuggingFace(messages, model, apiKey) {
  const prompt = messages.map(m => `<|${m.role}|>\n${m.content}`).join('\n') + '<|assistant|>\n';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  const res = await fetch(`${PROVIDERS.huggingface.url}${model}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {})
    },
    body: JSON.stringify({ inputs: prompt, parameters: { max_new_tokens: 1024, temperature: 0.7 } }),
    signal: controller.signal
  });
  clearTimeout(timeout);
  if (!res.ok) throw new Error(`HuggingFace error: ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data[0].generated_text : data.generated_text || JSON.stringify(data);
}

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, provider = 'groq', model, sessionId = 'default' } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array required' });
    }
    const hist = chatHistory.get(sessionId) || [];
    const allMessages = [...hist, ...messages];
    chatHistory.set(sessionId, allMessages.slice(-20));
    const p = getProvider(provider);
    const apiKey = p.getKey();
    let reply;
    if (provider === 'groq' && apiKey) {
      reply = await callGroq(allMessages, model || p.models[0], apiKey);
    } else if (provider === 'openrouter' && apiKey) {
      reply = await callOpenRouter(allMessages, model || p.models[0], apiKey);
    } else if (provider === 'huggingface') {
      reply = await callHuggingFace(allMessages, model || p.models[0], apiKey);
    } else if (provider === 'pollinations' || !apiKey) {
      reply = await callPollinations(allMessages);
    } else {
      reply = await callPollinations(allMessages);
    }
    chatHistory.get(sessionId).push({ role: 'assistant', content: reply });
    res.json({ reply, provider: p.name, model: model || p.models[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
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
    const mime = imgRes.headers.get('content-type') || 'image/jpeg';
    res.json({ image: `data:${mime};base64,${base64}`, url, model });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/providers', (req, res) => {
  const list = Object.entries(PROVIDERS).map(([key, p]) => ({
    id: key,
    name: p.name,
    models: p.models,
    free: p.free,
    configured: !!p.getKey()
  }));
  res.json(list);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', providers: Object.keys(PROVIDERS).length });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n  ╔══════════════════════════════════════════╗`);
  console.log(`  ║  AI Router v1.0                         ║`);
  console.log(`  ║  http://localhost:${PORT}                  ║`);
  console.log(`  ╚══════════════════════════════════════════╝\n`);
  console.log(`  Free providers: Groq, OpenRouter, HuggingFace, Pollinations`);
  console.log(`  Optional: Set GROQ_API_KEY or OPENROUTER_API_KEY for more models\n`);
});
