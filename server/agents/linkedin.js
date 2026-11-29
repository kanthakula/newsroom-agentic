import { chat } from '../llm.js';

export async function runLinkedIn({ settings, stories, options = {} }) {
  const o = {
    tone: 'professional', length: 'medium', hook: 'bold statement', emojis: 'minimal',
    hashtags: 3, cta: 'ask a question', audience: 'founders and developers', format: 'one post per story',
    variants: 1, includeLink: true, customInstructions: '', ...options,
  };
  const lengthGuide = { short: '400-700 characters', medium: '900-1300 characters', long: '1500-2200 characters' }[o.length] || o.length;

  const { data, model, dropped } = await chat({
    settings,
    system: `You are the LinkedIn Agent for "Build Fast with AI". Write high-performing LinkedIn posts.
Rules: start with a scroll-stopping first line (hook style: ${o.hook}); use short paragraphs and line breaks;
tone: ${o.tone}; audience: ${o.audience}; length: ${lengthGuide}; emoji usage: ${o.emojis};
end with a call to action that does this: ${o.cta}; include exactly ${o.hashtags} relevant hashtags at the end (0 = none).
${o.includeLink ? 'Mention the source link at the end of the post.' : 'Do not include links.'}
Stick to facts in the story; never invent statistics or quotes.
${o.format === 'roundup' ? 'Write ONE roundup post covering all stories together.' : 'Write a separate post for each story.'}
Give ${o.variants} variant(s) per post.
Extra instructions: ${o.customInstructions || '(none)'}
Return JSON: {"posts":[{"storyId":"s1 or 'roundup'","variants":[{"text":"full post text including hashtags"}]}]}`,
    user: `Stories:\n${JSON.stringify(stories, null, 2)}`,
  });
  return { posts: data.posts || [], model, dropped };
}
