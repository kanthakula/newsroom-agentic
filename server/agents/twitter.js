import { chat } from '../llm.js';

export async function runTwitter({ settings, stories, options = {} }) {
  const o = {
    tone: 'punchy', format: 'single', threadLength: 4, emojis: 'minimal', hashtags: 1,
    cta: 'none', variants: 1, includeLink: true, customInstructions: '', ...options,
  };
  const formatRule =
    o.format === 'thread'
      ? `Write a thread of ${o.threadLength} tweets per story. Tweet 1 is the hook; number tweets like "1/".`
      : 'Write one single tweet per story.';

  const { data, model, dropped } = await chat({
    settings,
    system: `You are the X/Twitter Agent for "Build Fast with AI".
${formatRule}
HARD LIMIT: every tweet must be 280 characters or fewer (count carefully; a URL counts as 23 characters).
Tone: ${o.tone}; emoji usage: ${o.emojis}; hashtags per tweet: ${o.hashtags}; CTA: ${o.cta}.
${o.includeLink ? 'Include the source link in the final tweet.' : 'Do not include links.'}
Stick to facts in the story; never invent statistics or quotes.
Give ${o.variants} variant(s) per story.
Extra instructions: ${o.customInstructions || '(none)'}
Return JSON: {"posts":[{"storyId":"s1","variants":[{"tweets":["tweet 1","tweet 2"]}]}]}`,
    user: `Stories:\n${JSON.stringify(stories, null, 2)}`,
  });
  return { posts: data.posts || [], model, dropped };
}
