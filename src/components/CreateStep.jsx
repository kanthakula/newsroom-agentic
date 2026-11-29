import { Field, Segmented, Select, Slider, Toggle } from './Fields.jsx';
import PostCard from './PostCard.jsx';

export default function CreateStep({ stories, li, setLi, tw, setTw, enabled, setEnabled, runs, results, setResults, onGenerate, onRunOne, onBack }) {
  const anyRunning = Object.values(runs).some((r) => r.status === 'running');
  const setL = (k) => (v) => setLi((o) => ({ ...o, [k]: v }));
  const setT = (k) => (v) => setTw((o) => ({ ...o, [k]: v }));

  const rows = li.format === 'roundup' ? [{ id: 'roundup', title: 'Roundup post (all 3 stories)' }, ...stories] : stories;

  return (
    <div className="panel">
      <header className="panel-head">
        <div>
          <h2>✍️ Content agents</h2>
          <p>The LinkedIn and X agents run in parallel on your 3 approved stories. Set the options, then generate.</p>
        </div>
      </header>

      <div className="approved">
        {stories.map((s, i) => (
          <span key={s.id} className="chip static">
            {i + 1}. {s.title}
          </span>
        ))}
      </div>

      <div className="grid-2 options">
        <section className={`opt-card linkedin ${enabled.linkedin ? '' : 'off'}`}>
          <div className="opt-head">
            <h3><span className="pl li">in</span> LinkedIn Agent</h3>
            <Toggle checked={enabled.linkedin} onChange={(v) => setEnabled((e) => ({ ...e, linkedin: v }))} label="Enabled" />
          </div>
          <Field label="Tone"><Select value={li.tone} onChange={setL('tone')} options={['professional', 'conversational', 'thought-leader', 'storytelling', 'witty', 'educational']} /></Field>
          <Field label="Length"><Segmented value={li.length} onChange={setL('length')} options={['short', 'medium', 'long']} /></Field>
          <Field label="Hook style"><Select value={li.hook} onChange={setL('hook')} options={['bold statement', 'question', 'surprising fact', 'personal anecdote', 'contrarian take', 'numbered list teaser']} /></Field>
          <Field label="Audience"><input value={li.audience} onChange={(e) => setL('audience')(e.target.value)} /></Field>
          <Field label="Call to action"><Select value={li.cta} onChange={setL('cta')} options={['ask a question', 'invite comments', 'follow for more', 'share with your network', 'visit the link', 'none']} /></Field>
          <Field label="Post format"><Segmented value={li.format} onChange={setL('format')} options={[['per-story', 'One per story'], ['roundup', '+ Roundup']]} /></Field>
          <Field label="Emojis"><Segmented value={li.emojis} onChange={setL('emojis')} options={['none', 'minimal', 'moderate']} /></Field>
          <Field label="Hashtags"><Slider value={li.hashtags} onChange={setL('hashtags')} min={0} max={8} /></Field>
          <div className="grid-2 tight">
            <Field label="Variants"><Slider value={li.variants} onChange={setL('variants')} min={1} max={3} /></Field>
            <Field label="Source link"><Toggle checked={li.includeLink} onChange={setL('includeLink')} label="Include" /></Field>
          </div>
          <Field label="Custom instructions"><textarea rows={2} value={li.customInstructions} onChange={(e) => setL('customInstructions')(e.target.value)} placeholder="e.g. mention our weekly newsletter" /></Field>
        </section>

        <section className={`opt-card twitter ${enabled.twitter ? '' : 'off'}`}>
          <div className="opt-head">
            <h3><span className="pl tw">𝕏</span> X / Twitter Agent</h3>
            <Toggle checked={enabled.twitter} onChange={(v) => setEnabled((e) => ({ ...e, twitter: v }))} label="Enabled" />
          </div>
          <Field label="Tone"><Select value={tw.tone} onChange={setT('tone')} options={['punchy', 'informative', 'witty', 'hype', 'analytical', 'casual']} /></Field>
          <Field label="Format"><Segmented value={tw.format} onChange={setT('format')} options={[['single', 'Single tweet'], ['thread', 'Thread']]} /></Field>
          {tw.format === 'thread' && <Field label="Tweets per thread"><Slider value={tw.threadLength} onChange={setT('threadLength')} min={2} max={10} /></Field>}
          <Field label="Call to action"><Select value={tw.cta} onChange={setT('cta')} options={['none', 'reply with thoughts', 'retweet if useful', 'follow for daily AI news', 'read the article']} /></Field>
          <Field label="Emojis"><Segmented value={tw.emojis} onChange={setT('emojis')} options={['none', 'minimal', 'moderate']} /></Field>
          <Field label="Hashtags"><Slider value={tw.hashtags} onChange={setT('hashtags')} min={0} max={3} /></Field>
          <div className="grid-2 tight">
            <Field label="Variants"><Slider value={tw.variants} onChange={setT('variants')} min={1} max={3} /></Field>
            <Field label="Source link"><Toggle checked={tw.includeLink} onChange={setT('includeLink')} label="Include" /></Field>
          </div>
          <Field label="Custom instructions"><textarea rows={2} value={tw.customInstructions} onChange={(e) => setT('customInstructions')(e.target.value)} placeholder="e.g. end with @buildfastwithai" /></Field>
        </section>
      </div>

      <div className="actions">
        <button className="ghost" onClick={onBack}>← Change stories</button>
        <div className="run-status">
          {['linkedin', 'twitter'].filter((a) => enabled[a]).map((a) => <RunBadge key={a} agent={a} run={runs[a]} />)}
        </div>
        <button className="primary" onClick={onGenerate} disabled={anyRunning || (!enabled.linkedin && !enabled.twitter)}>
          {anyRunning ? <><span className="spinner" /> Agents running…</> : 'Run agents in parallel ⚡'}
        </button>
      </div>

      {(results.linkedin || results.twitter) && (
        <div className="results">
          {rows.map((s) => {
            const liPost = results.linkedin?.posts?.find((p) => p.storyId === s.id);
            const twPost = results.twitter?.posts?.find((p) => p.storyId === s.id);
            if (!liPost && !twPost) return null;
            return (
              <div className="result-row" key={s.id}>
                <h3 className="result-title">{s.title}</h3>
                <div className="grid-2">
                  {liPost && <PostCard platform="linkedin" post={liPost} onEdit={(post) => setResults((r) => patch(r, 'linkedin', post))} onRegenerate={() => onRunOne('linkedin')} />}
                  {twPost && <PostCard platform="twitter" post={twPost} onEdit={(post) => setResults((r) => patch(r, 'twitter', post))} onRegenerate={() => onRunOne('twitter')} />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function patch(results, agent, post) {
  return { ...results, [agent]: { ...results[agent], posts: results[agent].posts.map((p) => (p.storyId === post.storyId ? post : p)) } };
}

function RunBadge({ agent, run = {} }) {
  const label = agent === 'linkedin' ? 'LinkedIn' : 'X';
  const text = { idle: 'idle', running: 'running…', done: `done in ${(run.ms / 1000).toFixed(1)}s`, error: 'failed' }[run.status || 'idle'];
  return (
    <span className={`badge ${run.status || 'idle'}`} title={run.error || ''}>
      {run.status === 'running' && <span className="spinner sm" />} {label}: {text}
    </span>
  );
}
