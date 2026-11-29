import { useState } from 'react';
import { Field, Select, Slider, Toggle } from './Fields.jsx';
import { DEFAULT_SETTINGS, MODEL_PRESETS } from '../defaults.js';

export default function Sidebar({ settings, setSettings, health }) {
  const set = (k) => (v) => setSettings((s) => ({ ...s, [k]: v }));
  const setOverride = (agent, k) => (v) =>
    setSettings((s) => ({ ...s, overrides: { ...s.overrides, [agent]: { ...s.overrides?.[agent], [k]: v || undefined } } }));
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="logo">⚡</span>
        <div>
          <strong>Build Fast with AI</strong>
          <small>Agentic Newsroom</small>
        </div>
      </div>

      <section className="status">
        <h3>Connections</h3>
        <ul>
          <Status ok={health?.openai} label="OpenAI API" />
          <Status ok={health?.serpapi} label="SerpAPI" />
          <Status ok={health?.mcp?.linkedin?.connected} label="LinkedIn MCP" pending="placeholder" />
          <Status ok={health?.mcp?.twitter?.connected} label="X/Twitter MCP" pending="placeholder" />
        </ul>
        <Toggle checked={settings.demoMode} onChange={set('demoMode')} label="Demo mode (sample data, no API calls)" />
      </section>

      <section>
        <h3>Model settings</h3>
        <Field label="Model" hint="used by all agents">
          <input list="model-presets" value={settings.model} onChange={(e) => set('model')(e.target.value)} spellCheck={false} />
          <datalist id="model-presets">
            {MODEL_PRESETS.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </Field>

        <Field label="Reasoning effort">
          <Select value={settings.reasoningEffort} onChange={set('reasoningEffort')} options={[['off', 'Off (don’t send)'], 'minimal', 'low', 'medium', 'high']} />
        </Field>

        <Field label="Temperature" hint="creativity">
          <Toggle checked={settings.sendTemperature} onChange={set('sendTemperature')} label="Send" />
          <Slider value={settings.temperature} onChange={set('temperature')} min={0} max={2} step={0.1} disabled={!settings.sendTemperature} />
        </Field>

        <Field label="Max output tokens">
          <Slider value={settings.maxTokens} onChange={set('maxTokens')} min={500} max={16000} step={500} />
        </Field>

        <button className="link-btn" onClick={() => setShowAdvanced((v) => !v)}>
          {showAdvanced ? '▾' : '▸'} Advanced
        </button>
        {showAdvanced && (
          <div className="advanced">
            <Field label="Top P">
              <Toggle checked={settings.sendTopP} onChange={set('sendTopP')} label="Send" />
              <Slider value={settings.topP} onChange={set('topP')} min={0} max={1} step={0.05} disabled={!settings.sendTopP} />
            </Field>
            <Field label="Presence penalty">
              <Slider value={settings.presencePenalty} onChange={set('presencePenalty')} min={-2} max={2} step={0.1} />
            </Field>
            <Field label="Frequency penalty">
              <Slider value={settings.frequencyPenalty} onChange={set('frequencyPenalty')} min={-2} max={2} step={0.1} />
            </Field>

            <h4>Per-agent overrides</h4>
            {['research', 'linkedin', 'twitter'].map((a) => (
              <div key={a} className="override">
                <span className="agent-tag">{a}</span>
                <input placeholder={`model (default: ${settings.model})`} value={settings.overrides?.[a]?.model || ''} onChange={(e) => setOverride(a, 'model')(e.target.value)} />
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="2"
                  placeholder="temp"
                  value={settings.overrides?.[a]?.temperature ?? ''}
                  onChange={(e) => setOverride(a, 'temperature')(e.target.value === '' ? undefined : Number(e.target.value))}
                />
              </div>
            ))}
          </div>
        )}
        <p className="note">
          Unsupported parameters are dropped automatically if the model rejects them. Check the exact model ID in your OpenAI account.
        </p>
        <button className="ghost small" onClick={() => setSettings({ ...DEFAULT_SETTINGS, demoMode: settings.demoMode })}>
          Reset to defaults
        </button>
      </section>
    </aside>
  );
}

function Status({ ok, label, pending }) {
  return (
    <li>
      <span className={`dot ${ok ? 'ok' : pending ? 'pending' : 'bad'}`} />
      {label}
      <em>{ok ? 'ready' : pending || 'missing key'}</em>
    </li>
  );
}
