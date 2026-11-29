import { useState } from 'react';
import { Field, Segmented, Slider } from './Fields.jsx';

export default function ResearchStep({ research, setResearch, onRun, running, error }) {
  const set = (k) => (v) => setResearch((r) => ({ ...r, [k]: v }));
  const [draft, setDraft] = useState('');

  return (
    <div className="panel">
      <header className="panel-head">
        <div>
          <h2>🔎 Research Agent</h2>
          <p>Searches Google News through SerpAPI, then uses the model to pick the most significant and widely covered AI stories.</p>
        </div>
      </header>

      <div className="grid-2">
        <Field label="Number of stories">
          <Slider value={research.count} onChange={set('count')} min={5} max={8} />
        </Field>
        <Field label="Time range">
          <Segmented value={research.timeRange} onChange={set('timeRange')} options={[['h', 'Past hour'], ['d', '24 hours'], ['w', 'Week'], ['m', 'Month']]} />
        </Field>
        <Field label="Region">
          <Segmented value={research.region} onChange={set('region')} options={[['us', 'US'], ['uk', 'UK'], ['in', 'India'], ['ca', 'Canada'], ['au', 'Australia']]} />
        </Field>
        <Field label="Editorial focus" hint="optional">
          <input value={research.focus} onChange={(e) => set('focus')(e.target.value)} placeholder="e.g. prioritise developer tools and agent frameworks" />
        </Field>
      </div>

      <Field label="Search queries" hint="run in parallel, results merged">
        <div className="chips">
          {research.queries.map((q) => (
            <span className="chip" key={q}>
              {q}
              <button aria-label={`Remove ${q}`} onClick={() => set('queries')(research.queries.filter((x) => x !== q))}>
                ×
              </button>
            </span>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = draft.trim();
              if (q && !research.queries.includes(q)) set('queries')([...research.queries, q]);
              setDraft('');
            }}
          >
            <input className="chip-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="+ add query" />
          </form>
        </div>
      </Field>

      {error && <div className="error">⚠️ {error}</div>}

      <div className="actions">
        <button className="primary" onClick={onRun} disabled={running || !research.queries.length}>
          {running ? <><span className="spinner" /> Researching…</> : 'Run research agent'}
        </button>
      </div>
    </div>
  );
}
