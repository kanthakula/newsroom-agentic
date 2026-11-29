import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Stepper from './components/Stepper.jsx';
import ResearchStep from './components/ResearchStep.jsx';
import ReviewStep, { REQUIRED } from './components/ReviewStep.jsx';
import CreateStep from './components/CreateStep.jsx';
import { api } from './api.js';
import { usePersistentState } from './usePersistentState.js';
import { DEFAULT_LINKEDIN, DEFAULT_RESEARCH, DEFAULT_SETTINGS, DEFAULT_TWITTER } from './defaults.js';

export default function App() {
  const [settings, setSettings] = usePersistentState('bfwai.settings', DEFAULT_SETTINGS);
  const [research, setResearch] = usePersistentState('bfwai.research', DEFAULT_RESEARCH);
  const [li, setLi] = usePersistentState('bfwai.linkedin', DEFAULT_LINKEDIN);
  const [tw, setTw] = usePersistentState('bfwai.twitter', DEFAULT_TWITTER);
  const [enabled, setEnabled] = useState({ linkedin: true, twitter: true });

  const [health, setHealth] = useState(null);
  const [step, setStep] = useState(0);
  const [stories, setStories] = useState([]);
  const [meta, setMeta] = useState(null);
  const [selected, setSelected] = useState([]);
  const [researchState, setResearchState] = useState({ running: false, error: '' });
  const [runs, setRuns] = useState({});
  const [results, setResults] = useState({});
  const [log, setLog] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const addLog = (agent, msg, kind = 'info') =>
    setLog((l) => [{ t: new Date().toLocaleTimeString(), agent, msg, kind }, ...l].slice(0, 50));

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth({}));
  }, []);

  const approved = stories.filter((s) => selected.includes(s.id)).sort((a, b) => selected.indexOf(a.id) - selected.indexOf(b.id));

  async function runResearch() {
    setResearchState({ running: true, error: '' });
    addLog('research', `Searching ${research.queries.length} queries…`);
    try {
      const r = await api.research(settings, research);
      setStories(r.stories);
      setMeta(r);
      setSelected([]);
      setResults({});
      setRuns({});
      setStep(1);
      addLog('research', `Found ${r.stories.length} stories from ${r.poolSize} results (${r.model})`, 'ok');
    } catch (e) {
      setResearchState({ running: false, error: e.message });
      addLog('research', e.message, 'error');
      return;
    }
    setResearchState({ running: false, error: '' });
  }

  async function runAgent(agent) {
    const fn = agent === 'linkedin' ? () => api.linkedin(settings, approved, li) : () => api.twitter(settings, approved, tw);
    setRuns((r) => ({ ...r, [agent]: { status: 'running' } }));
    addLog(agent, 'Writing posts…');
    const t0 = performance.now();
    try {
      const res = await fn();
      const ms = performance.now() - t0;
      setResults((r) => ({ ...r, [agent]: res }));
      setRuns((r) => ({ ...r, [agent]: { status: 'done', ms } }));
      addLog(agent, `Done in ${(ms / 1000).toFixed(1)}s${res.dropped?.length ? ` (left out unsupported: ${res.dropped.join(', ')})` : ''}`, 'ok');
    } catch (e) {
      setRuns((r) => ({ ...r, [agent]: { status: 'error', error: e.message } }));
      addLog(agent, e.message, 'error');
    }
  }

  // Fan-out: both agents start at the same time; one failing doesn't block the other.
  const generate = () => Promise.allSettled(['linkedin', 'twitter'].filter((a) => enabled[a]).map(runAgent));

  const maxStep = stories.length ? (approved.length === REQUIRED ? 2 : 1) : 0;

  return (
    <div className={`app ${sidebarOpen ? 'sidebar-open' : ''}`}>
      <Sidebar settings={settings} setSettings={setSettings} health={health} />
      <div className="scrim" onClick={() => setSidebarOpen(false)} />

      <main>
        <div className="topbar">
          <button className="ghost small menu" onClick={() => setSidebarOpen((v) => !v)}>☰ Settings</button>
          <Stepper step={step} maxStep={maxStep} onJump={setStep} />
        </div>

        {settings.demoMode && <div className="warn banner">Demo mode is on: the agents return sample placeholder content and make no API calls.</div>}

        {step === 0 && <ResearchStep research={research} setResearch={setResearch} onRun={runResearch} running={researchState.running} error={researchState.error} />}
        {step === 1 && <ReviewStep stories={stories} meta={meta} selected={selected} setSelected={setSelected} onApprove={() => setStep(2)} onBack={() => setStep(0)} />}
        {step === 2 && (
          <CreateStep
            stories={approved}
            li={li}
            setLi={setLi}
            tw={tw}
            setTw={setTw}
            enabled={enabled}
            setEnabled={setEnabled}
            runs={runs}
            results={results}
            setResults={setResults}
            onGenerate={generate}
            onRunOne={runAgent}
            onBack={() => setStep(1)}
          />
        )}

        {log.length > 0 && (
          <details className="log">
            <summary>Agent activity ({log.length})</summary>
            <ul>
              {log.map((l, i) => (
                <li key={i} className={l.kind}>
                  <time>{l.t}</time>
                  <span className="agent-tag">{l.agent}</span>
                  {l.msg}
                </li>
              ))}
            </ul>
          </details>
        )}
      </main>
    </div>
  );
}
