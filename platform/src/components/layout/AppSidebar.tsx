import { Link, useLocation } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { useWorkspace, workspace } from '../../workspace';
import { ACCOUNT_NAV, CATEGORY_ICON, WORKSPACE_NAV, type NavPage } from './nav';

function isActive(to: string, pathname: string, search: string) {
  const [path, query] = to.split('?');
  const params = new URLSearchParams(search);
  if (query) {
    const [k, v] = query.split('=');
    return pathname === path && params.get(k) === v;
  }
  if (path === '/') return pathname === '/';
  if (path === '/explore') return pathname === '/explore' && !params.get('category');
  if (path === '/settings') return pathname === '/settings' && !params.get('section');
  if (path === '/paths') return pathname.startsWith('/paths');
  return pathname === path || pathname.startsWith(path + '/');
}

function Item({ page, count, onNavigate }: { page: NavPage; count?: number; onNavigate?: () => void }) {
  const { pathname, search } = useLocation();
  const active = isActive(page.to, pathname, search);
  const Icon = page.icon;
  return (
    <Link to={page.to} className={`nav-item${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined} title={page.label} onClick={onNavigate}>
      <Icon size={16} aria-hidden />
      <span className="nav-text">{page.label}</span>
      {count ? <span className="nav-count">{count}</span> : null}
    </Link>
  );
}

/** The app navigation. Used as the desktop sidebar and inside the mobile drawer. */
export function AppSidebar({ onNavigate, onClose }: { onNavigate?: () => void; onClose?: () => void }) {
  const w = useWorkspace();
  const bookmarks = Object.keys(w.bookmarks).length;
  return (
    <aside className="sidebar" aria-label="Main navigation">
      <div className="sidebar-top">
        <Link to="/" className="brand" onClick={onNavigate} title="Stackwise">
          <span className="brand-mark" aria-hidden>S</span>
          <span className="brand-text">Stackwise</span>
        </Link>
        {onClose ? (
          <button className="icon-btn" onClick={onClose} aria-label="Close navigation"><X size={16} /></button>
        ) : (
          <button
            className="icon-btn collapse-btn"
            onClick={() => workspace.set('sidebarCollapsed', !w.sidebarCollapsed)}
            aria-label={w.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={w.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {w.sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        )}
      </div>
      <nav className="nav-group" aria-label="Workspace">
        <div className="nav-label">Workspace</div>
        {WORKSPACE_NAV.map((p) => <Item key={p.to} page={p} onNavigate={onNavigate} count={p.to === '/bookmarks' ? bookmarks : undefined} />)}
      </nav>
      <nav className="nav-group" aria-label="Learning categories">
        <div className="nav-label">Categories</div>
        {CATEGORIES.map((c) => (
          <Item key={c.slug} page={{ label: c.title, to: `/explore?category=${c.slug}`, icon: CATEGORY_ICON[c.slug] }} onNavigate={onNavigate} />
        ))}
      </nav>
      <nav className="nav-group sidebar-foot" aria-label="Account">
        {ACCOUNT_NAV.map((p) => <Item key={p.to} page={p} onNavigate={onNavigate} />)}
      </nav>
    </aside>
  );
}
