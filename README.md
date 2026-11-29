# newsroom-agentic

An agentic content pipeline for **Build Fast with AI**, built with Vite + React and a small Express API server.

```
 Research Agent ──► Human approval (pick 3) ──┬──► LinkedIn Agent ──► [LinkedIn MCP: placeholder]
 (SerpAPI + LLM)                              └──► X/Twitter Agent ─► [X MCP: placeholder]
                                                  (run in parallel)
```

1. **Research agent**: runs several Google News searches through SerpAPI in parallel, merges and dedupes the results, then has the model pick the 5–8 most significant, widely covered AI stories.
2. **Human in the loop**: you review the stories and approve exactly 3.
3. **LinkedIn + X agents**: both run in parallel (`Promise.allSettled`, so one failing doesn't block the other) and draft posts you can edit, copy, regenerate, or "publish". Publishing is a placeholder until the MCP servers are connected.

## Setup

```bash
npm install
cp .env.example .env   # add OPENAI_API_KEY and SERPAPI_API_KEY
npm run dev            # web on http://localhost:5173, API on :8787
```

No keys yet? Turn on **Demo mode** in the sidebar. It walks the whole flow with clearly labelled sample data and makes no API calls.

Production: `npm run build && npm start` (Express serves `dist/`).

## Customisation

**Sidebar (model settings, saved in localStorage):** model ID, reasoning effort, temperature, max output tokens, top-p, presence/frequency penalty, and per-agent model/temperature overrides.
If the model rejects a parameter (reasoning models often reject `temperature`/`top_p`), the server drops it, retries, and tells the UI what it dropped.

**Research:** number of stories (5–8), time range, region, editorial focus, editable search queries.

**LinkedIn:** tone, length, hook style, audience, CTA, one post per story or + a roundup post, emojis, hashtags, variants (1–3), source link, custom instructions.

**X/Twitter:** tone, single tweet or thread (2–10 tweets), CTA, emojis, hashtags, variants, source link, custom instructions. Includes a live 280-char counter (URLs count as 23).

## Project layout

```
server/
  index.js            Express routes (/api/agents/*, /api/publish/:platform, /api/health)
  llm.js              OpenAI chat helper (JSON mode, unsupported-param fallback)
  mcp.js              ← MCP placeholder: wire LinkedIn/X MCP clients here
  agents/research.js  SerpAPI search + story selection
  agents/linkedin.js
  agents/twitter.js
src/
  App.jsx             pipeline state + parallel fan-out
  components/         Sidebar, Stepper, ResearchStep, ReviewStep, CreateStep, PostCard
```

## Adding the MCP integrations later

Only `server/mcp.js` needs to change. The UI already calls `POST /api/publish/:platform` with `{ content }`
(a string for LinkedIn, an array of tweets for X). Set `connected: true` and replace the placeholder body
of `publish()` with a real MCP `callTool`.

## Notes

- API keys stay on the server. SerpAPI can't be called from the browser anyway (no CORS).
- "Popularity" is judged by the model from search results (how many outlets cover a story, how significant it is).
  It is not based on real engagement data like shares or views.
