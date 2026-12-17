import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** Light shell highlighting: first word of each line as the command, flags muted, quoted strings coloured. */
function highlight(line: string) {
  const parts = line.split(/(\s+|"[^"]*"|'[^']*')/).filter((p) => p !== '');
  let seenCmd = false;
  return parts.map((p, i) => {
    if (/^\s+$/.test(p)) return p;
    if (/^["']/.test(p)) return <span key={i} className="tok-str">{p}</span>;
    if (!seenCmd && !p.startsWith('#')) {
      seenCmd = true;
      return <span key={i} className="tok-cmd">{p}</span>;
    }
    if (p.startsWith('-')) return <span key={i} className="tok-flag">{p}</span>;
    return p;
  });
}

export function CodeBlock({ code, lang = 'shell' }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard may be blocked */
    }
  };
  return (
    <div className="codeblock">
      <div className="codeblock-head">
        <span>{lang}</span>
        <button className="icon-btn" onClick={copy} aria-label={copied ? 'Copied' : 'Copy code'} title={copied ? 'Copied' : 'Copy'}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </div>
      <pre>
        <code style={{ background: 'none', border: 0, padding: 0 }}>
          {code.split('\n').map((l, i) => (
            <span key={i}>{lang === 'shell' ? highlight(l) : l}{'\n'}</span>
          ))}
        </code>
      </pre>
    </div>
  );
}

/** Renders `backtick` spans in lesson text as inline code. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/);
  return <>{parts.map((p, i) => (p.startsWith('`') && p.endsWith('`') && p.length > 2 ? <code key={i}>{p.slice(1, -1)}</code> : p))}</>;
}
