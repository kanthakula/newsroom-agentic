import { chat } from '../llm.js';

const DEFAULT_QUERIES = [
  'artificial intelligence',
  'OpenAI OR Anthropic OR Google DeepMind',
  'AI agents',
  'generative AI startup funding',
  'large language model release',
];

async function serpNews(q, { timeRange, region }) {
  const params = new URLSearchParams({
    engine: 'google',
    tbm: 'nws',
    q,
    num: '20',
    hl: 'en',
    gl: region || 'us',
    api_key: process.env.SERPAPI_API_KEY,
  });
  if (timeRange) params.set('tbs', `qdr:${timeRange}`); // h, d, w, m
  const res = await fetch(`https://serpapi.com/search.json?${params}`);
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw new Error(`SerpAPI: ${body.error || res.statusText}`);
  return (body.news_results || []).map((r) => ({
    title: r.title,
    link: r.link,
    source: typeof r.source === 'string' ? r.source : r.source?.name,
    date: r.date,
    snippet: r.snippet,
    thumbnail: r.thumbnail,
    query: q,
  }));
}

/** Research agent: SerpAPI news search → LLM picks the most significant 5–8 stories. */
export async function runResearch({ settings, research = {} }) {
  if (!process.env.SERPAPI_API_KEY) {
    const e = new Error('SERPAPI_API_KEY is not set. Add it to .env (see .env.example).');
    e.status = 400;
    throw e;
  }
  const count = Math.min(8, Math.max(5, Number(research.count) || 6));
  const queries = research.queries?.length ? research.queries : DEFAULT_QUERIES;

  const settled = await Promise.allSettled(queries.map((q) => serpNews(q, research)));
  const errors = settled.filter((s) => s.status === 'rejected').map((s) => s.reason.message);
  const seen = new Set();
  const pool = settled
    .flatMap((s) => (s.status === 'fulfilled' ? s.value : []))
    .filter((r) => r.link && !seen.has(r.link) && seen.add(r.link));

  if (!pool.length) throw new Error(`No search results. ${errors.join('; ')}`);

  const { data, model, dropped } = await chat({
    settings,
    system: `You are the Research Agent for "Build Fast with AI", a brand that helps builders ship with AI.
From a pool of news search results, pick the ${count} most important and widely-covered AI stories.
Prefer: stories covered by multiple outlets, major model/product launches, funding, research breakthroughs,
policy changes, and anything practical for builders. Avoid duplicates (merge coverage of the same event).
Only use facts present in the provided results. Do not invent numbers or quotes.
Return JSON: {"stories":[{"id":"s1","title":"","summary":"2-3 sentences","whyItMatters":"1 sentence for builders","category":"","source":"","link":"","date":"","coverageCount":1,"popularityReason":""}]}`,
    user: `Focus/notes from editor: ${research.focus || '(none)'}\n\nSearch results (JSON):\n${JSON.stringify(
      pool.slice(0, 60).map(({ thumbnail, ...r }) => r)
    )}`,
  });

  const stories = (data.stories || []).slice(0, count).map((s, i) => {
    const match = pool.find((p) => p.link === s.link);
    return { ...s, id: s.id || `s${i + 1}`, thumbnail: match?.thumbnail };
  });
  return { stories, poolSize: pool.length, searchErrors: errors, model, dropped };
}
