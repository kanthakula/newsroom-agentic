const STEPS = [
  ['Research', 'Research agent finds 5–8 stories'],
  ['Approve', 'You pick 3 stories'],
  ['Create', 'LinkedIn + X agents run in parallel'],
];

export default function Stepper({ step, onJump, maxStep }) {
  return (
    <ol className="stepper">
      {STEPS.map(([t, d], i) => (
        <li key={t} className={i === step ? 'active' : i < step ? 'done' : ''}>
          <button disabled={i > maxStep} onClick={() => onJump(i)}>
            <span className="num">{i < step ? '✓' : i + 1}</span>
            <span>
              <strong>{t}</strong>
              <small>{d}</small>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
