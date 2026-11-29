// SAMPLE DATA ONLY: used when "Demo mode" is on so the UI can be tried without API keys.
// These are made-up placeholder stories, not real news.
export const DEMO_STORIES = [
  ['Sample: Frontier lab ships a new reasoning model', 'Models'],
  ['Sample: Open-weights coding model tops a community leaderboard', 'Open source'],
  ['Sample: Agent framework adds native MCP tool support', 'Agents'],
  ['Sample: AI infra startup raises a large Series B', 'Funding'],
  ['Sample: New regulation guidance for AI in the workplace', 'Policy'],
  ['Sample: Research paper shows cheaper long-context inference', 'Research'],
  ['Sample: Big tech adds AI copilots to office suite', 'Product'],
  ['Sample: Survey on how developers use AI coding tools', 'Developers'],
].map(([title, category], i) => ({
  id: `s${i + 1}`,
  title,
  category,
  summary: 'This is placeholder text for demo mode. Turn demo mode off and add your API keys to fetch real stories via SerpAPI.',
  whyItMatters: 'Placeholder: explains why builders should care.',
  source: 'Demo Source',
  link: 'https://example.com/',
  date: 'demo',
  coverageCount: 8 - i,
  popularityReason: 'Demo data',
}));

export function demoLinkedIn(stories, o) {
  const items = o.format === 'roundup' ? [{ id: 'roundup', title: 'This week in AI' }] : stories;
  return {
    model: 'demo',
    posts: items.map((s) => ({
      storyId: s.id,
      variants: Array.from({ length: o.variants }, (_, v) => ({
        text: `${o.emojis !== 'none' ? '🚀 ' : ''}[Demo · ${o.tone} · variant ${v + 1}] ${s.title}\n\nThis is a placeholder LinkedIn post generated in demo mode.\n\nWhat do you think?\n\n${Array.from({ length: o.hashtags }, (_, i) => ['#AI', '#BuildFastWithAI', '#GenAI', '#Agents', '#LLM'][i % 5]).join(' ')}`,
      })),
    })),
  };
}

export function demoTwitter(stories, o) {
  return {
    model: 'demo',
    posts: stories.map((s) => ({
      storyId: s.id,
      variants: Array.from({ length: o.variants }, (_, v) => ({
        tweets:
          o.format === 'thread'
            ? Array.from({ length: o.threadLength }, (_, i) => `${i + 1}/ [Demo v${v + 1}] ${i === 0 ? s.title : 'Placeholder thread tweet.'}`)
            : [`[Demo v${v + 1}] ${s.title} ${o.hashtags ? '#AI' : ''}`],
      })),
    })),
  };
}
