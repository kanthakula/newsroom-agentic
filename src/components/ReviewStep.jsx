export const REQUIRED = 3;

export default function ReviewStep({ stories, meta, selected, setSelected, onApprove, onBack }) {
  const toggle = (id) =>
    setSelected((sel) => (sel.includes(id) ? sel.filter((x) => x !== id) : sel.length < REQUIRED ? [...sel, id] : sel));

  return (
    <div className="panel">
      <header className="panel-head">
        <div>
          <h2>🧑‍⚖️ Human approval</h2>
          <p>
            Pick exactly {REQUIRED} stories to send to the writing agents. {meta?.poolSize ? `Picked from ${meta.poolSize} search results.` : ''}
          </p>
        </div>
        <span className={`counter ${selected.length === REQUIRED ? 'ok' : ''}`}>
          {selected.length}/{REQUIRED} selected
        </span>
      </header>

      {meta?.demo && <div className="warn">Demo mode: these are made-up sample stories, not real news.</div>}
      {meta?.searchErrors?.length > 0 && <div className="warn">Some searches failed: {meta.searchErrors.join('; ')}</div>}
      {meta?.dropped?.length > 0 && <div className="warn">The model rejected these settings, so they were left out: {meta.dropped.join(', ')}</div>}

      <div className="stories">
        {stories.map((s) => {
          const on = selected.includes(s.id);
          const full = !on && selected.length >= REQUIRED;
          return (
            <article key={s.id} className={`story ${on ? 'selected' : ''} ${full ? 'dim' : ''}`} onClick={() => toggle(s.id)}>
              <div className="story-top">
                <span className="check">{on ? selected.indexOf(s.id) + 1 : ''}</span>
                {s.category && <span className="tag">{s.category}</span>}
                {s.coverageCount > 1 && <span className="tag muted">{s.coverageCount} outlets</span>}
              </div>
              <h3>{s.title}</h3>
              <p>{s.summary}</p>
              {s.whyItMatters && (
                <p className="why">
                  <strong>Why it matters:</strong> {s.whyItMatters}
                </p>
              )}
              <footer>
                <span>
                  {s.source}
                  {s.date ? ` · ${s.date}` : ''}
                </span>
                {s.link && (
                  <a href={s.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                    Source ↗
                  </a>
                )}
              </footer>
            </article>
          );
        })}
      </div>

      <div className="actions">
        <button className="ghost" onClick={onBack}>
          ← Re-run research
        </button>
        <button className="primary" disabled={selected.length !== REQUIRED} onClick={onApprove}>
          Approve {REQUIRED} stories →
        </button>
      </div>
    </div>
  );
}
