export const DEFAULT_SETTINGS = {
  model: 'gpt-6.1-sol',
  temperature: 0.7,
  sendTemperature: true,
  topP: 1,
  sendTopP: false,
  maxTokens: 4000,
  reasoningEffort: 'medium',
  presencePenalty: 0,
  frequencyPenalty: 0,
  overrides: { research: {}, linkedin: {}, twitter: {} },
  demoMode: false,
};

export const DEFAULT_RESEARCH = {
  count: 6,
  timeRange: 'd', // h | d | w | m
  region: 'us',
  focus: '',
  queries: [
    'artificial intelligence',
    'OpenAI OR Anthropic OR Google DeepMind',
    'AI agents',
    'generative AI startup funding',
    'large language model release',
  ],
};

export const DEFAULT_LINKEDIN = {
  tone: 'professional',
  length: 'medium',
  hook: 'bold statement',
  emojis: 'minimal',
  hashtags: 3,
  cta: 'ask a question',
  audience: 'founders and developers',
  format: 'per-story',
  variants: 1,
  includeLink: true,
  customInstructions: '',
};

export const DEFAULT_TWITTER = {
  tone: 'punchy',
  format: 'single',
  threadLength: 4,
  emojis: 'minimal',
  hashtags: 1,
  cta: 'none',
  variants: 1,
  includeLink: true,
  customInstructions: '',
};

export const MODEL_PRESETS = ['gpt-6.1-sol', 'gpt-5.1', 'gpt-5', 'gpt-5-mini', 'gpt-4.1', 'gpt-4o'];
