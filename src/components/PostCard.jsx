import { useState } from 'react';
import { api } from '../api.js';

// X counts every URL as 23 characters.
const tweetLength = (t) => t.replace(/https?:\/\/\S+/g, 'x'.repeat(23)).length;

export default function PostCard({ platform, post, onEdit, onRegenerate }) {
  const [v, setV] = useState(0);
  const [toast, setToast] = useState('');
  const variant = post.variants?.[Math.min(v, post.variants.length - 1)] || {};
  const isTw = platform === 'twitter';
  const text = isTw ? (variant.tweets || []).join('\n\n') : variant.text || '';

  const update = (next) => onEdit({ ...post, variants: post.variants.map((x, i) => (i === v ? { ...x, ...next } : x)) });
  const flash = (m) => {
    setToast(m);
    setTimeout(() => setToast(''), 3500);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      flash('Copied to clipboard');
    } catch {
      flash('Copy failed: select the text and copy it manually');
    }
  };
  const publish = async () => {
    try {
      const r = await api.publish(platform, isTw ? variant.tweets : text);
      flash(r.message || 'Sent');
    } catch (e) {
      flash(e.message);
    }
  };

  return (
    <div className={`post-card ${platform}`}>
      <div className="post-head">
        <span className={`pl ${isTw ? 'tw' : 'li'}`}>{isTw ? '𝕏' : 'in'}</span>
        <strong>{isTw ? (variant.tweets?.length > 1 ? `Thread · ${variant.tweets.length} tweets` : 'Tweet') : 'LinkedIn post'}</strong>
        {post.variants?.length > 1 && (
          <div className="variant-tabs">
            {post.variants.map((_, i) => (
              <button key={i} className={i === v ? 'on' : ''} onClick={() => setV(i)}>
                V{i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {isTw ? (
        (variant.tweets || []).map((t, i) => {
          const n = tweetLength(t);
          return (
            <div className="tweet" key={i}>
              <textarea value={t} rows={Math.max(3, Math.ceil(t.length / 48))} onChange={(e) => update({ tweets: variant.tweets.map((x, j) => (j === i ? e.target.value : x)) })} />
              <span className={`count ${n > 280 ? 'over' : ''}`}>{n}/280</span>
            </div>
          );
        })
      ) : (
        <>
          <textarea className="li-text" value={text} rows={Math.min(22, Math.max(8, text.split('\n').length + 2))} onChange={(e) => update({ text: e.target.value })} />
          <span className={`count ${text.length > 3000 ? 'over' : ''}`}>{text.length}/3000</span>
        </>
      )}

      <div className="post-actions">
        <button className="ghost small" onClick={copy}>Copy</button>
        <button className="ghost small" onClick={onRegenerate} title="Re-runs this agent for all stories">Regenerate</button>
        <button className="small publish" onClick={publish} title="MCP integration placeholder">
          Publish via MCP <span className="soon">soon</span>
        </button>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
