import OpenAI from 'openai';

let client;
function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    const e = new Error('OPENAI_API_KEY is not set. Add it to .env (see .env.example).');
    e.status = 400;
    throw e;
  }
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

export const DEFAULT_MODEL = () => process.env.OPENAI_MODEL || 'gpt-6.1-sol';

/**
 * Chat completion helper shared by all agents.
 * Different OpenAI model families accept different sampling params (e.g. reasoning
 * models reject `temperature`/`top_p`). If the API rejects a param, we drop it and
 * retry, and report what was dropped so the UI can show it.
 */
export async function chat({ settings = {}, system, user, json = true }) {
  const body = {
    model: settings.model || DEFAULT_MODEL(),
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  };
  if (settings.temperature != null) body.temperature = Number(settings.temperature);
  if (settings.topP != null) body.top_p = Number(settings.topP);
  if (settings.maxTokens) body.max_completion_tokens = Number(settings.maxTokens);
  if (settings.reasoningEffort && settings.reasoningEffort !== 'off') body.reasoning_effort = settings.reasoningEffort;
  if (settings.presencePenalty) body.presence_penalty = Number(settings.presencePenalty);
  if (settings.frequencyPenalty) body.frequency_penalty = Number(settings.frequencyPenalty);
  if (json) body.response_format = { type: 'json_object' };

  const dropped = [];
  const optional = ['temperature', 'top_p', 'reasoning_effort', 'presence_penalty', 'frequency_penalty', 'response_format'];

  for (let attempt = 0; attempt < optional.length + 1; attempt++) {
    try {
      const res = await getClient().chat.completions.create(body);
      const text = res.choices?.[0]?.message?.content ?? '';
      return { text, data: json ? parseJson(text) : null, model: res.model, usage: res.usage, dropped };
    } catch (err) {
      const param = err?.param || optional.find((p) => String(err?.message || '').includes(p));
      if (err?.status === 400 && param && param in body && optional.includes(param)) {
        delete body[param];
        dropped.push(param);
        continue;
      }
      throw err;
    }
  }
  throw new Error('Model call failed after removing unsupported parameters.');
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]);
    throw new Error('Model did not return valid JSON.');
  }
}
