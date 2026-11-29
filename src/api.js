import { DEMO_STORIES, demoLinkedIn, demoTwitter } from './demo.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function post(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

/** Merge global model settings with an agent's per-agent override. */
export function agentSettings(settings, agent) {
  const o = settings.overrides?.[agent] || {};
  return {
    model: o.model || settings.model,
    temperature: o.temperature ?? (settings.sendTemperature ? settings.temperature : undefined),
    topP: settings.sendTopP ? settings.topP : undefined,
    maxTokens: settings.maxTokens,
    reasoningEffort: settings.reasoningEffort,
    presencePenalty: settings.presencePenalty,
    frequencyPenalty: settings.frequencyPenalty,
  };
}

export const api = {
  health: () => fetch('/api/health').then((r) => r.json()),

  research: async (settings, research) => {
    if (settings.demoMode) {
      await sleep(1200);
      return { stories: DEMO_STORIES.slice(0, research.count), poolSize: 42, model: 'demo', demo: true };
    }
    return post('/api/agents/research', { settings: agentSettings(settings, 'research'), research });
  },

  linkedin: async (settings, stories, options) => {
    if (settings.demoMode) {
      await sleep(1500);
      return demoLinkedIn(stories, options);
    }
    return post('/api/agents/linkedin', { settings: agentSettings(settings, 'linkedin'), stories, options });
  },

  twitter: async (settings, stories, options) => {
    if (settings.demoMode) {
      await sleep(1100);
      return demoTwitter(stories, options);
    }
    return post('/api/agents/twitter', { settings: agentSettings(settings, 'twitter'), stories, options });
  },

  publish: (platform, content) => post(`/api/publish/${platform}`, { content }),
};
