import { useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ThemeSelect } from '../components/common/ThemeToggle';
import { LEVELS } from '../data/types';
import { progress, useProgress } from '../progress';
import { useWorkspace, workspace } from '../workspace';

function Row({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="setting-row">
      <div className="setting-text">
        {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span className="setting-label">{label}</span>}
        {hint && <span className="muted small">{hint}</span>}
      </div>
      <div className="setting-control">{children}</div>
    </div>
  );
}

function Switch({ id, checked, onChange }: { id: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button id={id} role="switch" aria-checked={checked} className="switch" onClick={() => onChange(!checked)}>
      <span className="switch-thumb" />
    </button>
  );
}

export function SettingsPage() {
  const w = useWorkspace();
  const p = useProgress();
  const [params] = useSearchParams();
  const [confirm, setConfirm] = useState(false);
  const [name, setName] = useState(w.name);
  const section = params.get('section');

  useEffect(() => {
    if (section) document.getElementById(section)?.scrollIntoView({ block: 'start' });
  }, [section]);

  return (
    <div className="page settings-page">
      <div className="page-head">
        <h1>Settings</h1>
        <p className="lead">Preferences are saved in this browser.</p>
      </div>

      <section id="profile" className="settings-section">
        <h2>Profile</h2>
        <div className="card card-plain settings-card">
          <Row label="Display name" hint="Used to greet you on the dashboard." htmlFor="name">
            <input id="name" className="input" style={{ width: 220 }} value={name} maxLength={40} placeholder="Your name"
              onChange={(e) => setName(e.target.value)} onBlur={() => workspace.set('name', name.trim())}
              onKeyDown={(e) => e.key === 'Enter' && workspace.set('name', name.trim())} />
          </Row>
        </div>
      </section>

      <section id="appearance" className="settings-section">
        <h2>Appearance</h2>
        <div className="card card-plain settings-card">
          <Row label="Theme" hint="System follows your device setting."><ThemeSelect /></Row>
          <Row label="Reduce motion" hint="Turn off animations. Your device setting is always respected." htmlFor="motion">
            <Switch id="motion" checked={w.reduceMotion} onChange={(v) => workspace.set('reduceMotion', v)} />
          </Row>
          <Row label="Compact sidebar" hint="Show only icons in the sidebar on wide screens." htmlFor="compact">
            <Switch id="compact" checked={w.sidebarCollapsed} onChange={(v) => workspace.set('sidebarCollapsed', v)} />
          </Row>
        </div>
      </section>

      <section id="learning" className="settings-section">
        <h2>Learning</h2>
        <div className="card card-plain settings-card">
          <Row label="Starting level" hint={LEVELS.find((l) => l.id === p.level)!.blurb}>
            <div className="segmented" role="group" aria-label="Starting level">
              {LEVELS.map((l) => <button key={l.id} aria-pressed={p.level === l.id} onClick={() => progress.setLevel(l.id)}>{l.label}</button>)}
            </div>
          </Row>
          <Row label="Show XP and ranks" hint="Show experience points on My progress." htmlFor="xp">
            <Switch id="xp" checked={w.showXp} onChange={(v) => workspace.set('showXp', v)} />
          </Row>
        </div>
      </section>

      <section id="data" className="settings-section">
        <h2>Data</h2>
        <div className="card card-plain settings-card">
          <Row label="Recent activity" hint={`${w.recent.length} topics in your history.`}>
            <button className="btn btn-secondary btn-flat" onClick={() => workspace.clearHistory()} disabled={w.recent.length === 0}>Clear history</button>
          </Row>
          <Row label="Reset all progress" hint="Clears lessons, quizzes, labs, games and XP. Bookmarks stay.">
            {confirm ? (
              <div className="filter-row">
                <button className="btn btn-secondary btn-flat" onClick={() => setConfirm(false)}>Cancel</button>
                <button className="btn btn-danger btn-flat" onClick={() => { progress.reset(); setConfirm(false); }}>Yes, reset progress</button>
              </div>
            ) : (
              <button className="btn btn-danger btn-flat" onClick={() => setConfirm(true)}>Reset progress…</button>
            )}
          </Row>
        </div>
      </section>
    </div>
  );
}
