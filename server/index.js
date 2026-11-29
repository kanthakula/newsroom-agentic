import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runResearch } from './agents/research.js';
import { runLinkedIn } from './agents/linkedin.js';
import { runTwitter } from './agents/twitter.js';
import { publish, MCP_SERVERS } from './mcp.js';
import { DEFAULT_MODEL } from './llm.js';

const app = express();
app.use(express.json({ limit: '1mb' }));

const handle = (fn) => async (req, res) => {
  const started = Date.now();
  try {
    res.json({ ...(await fn(req.body || {}, req)), ms: Date.now() - started });
  } catch (err) {
    console.error(`[${req.path}]`, err?.message);
    res.status(err?.status && err.status < 600 ? err.status : 500).json({ error: err?.message || 'Unknown error' });
  }
};

app.get('/api/health', (_req, res) =>
  res.json({
    openai: Boolean(process.env.OPENAI_API_KEY),
    serpapi: Boolean(process.env.SERPAPI_API_KEY),
    defaultModel: DEFAULT_MODEL(),
    mcp: MCP_SERVERS,
  })
);

app.post('/api/agents/research', handle((b) => runResearch(b)));
app.post('/api/agents/linkedin', handle((b) => runLinkedIn(b)));
app.post('/api/agents/twitter', handle((b) => runTwitter(b)));
app.post('/api/publish/:platform', handle((b, req) => publish(req.params.platform, b.content)));

if (process.env.NODE_ENV === 'production') {
  const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = Number(process.env.PORT) || 8787;
app.listen(port, () => console.log(`API server on http://localhost:${port}`));
